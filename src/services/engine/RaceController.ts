import { msToSeconds } from '@/shared/utils/format';
import type { CarEngineStatus, RaceResult } from '@/shared/types';
import { drive, EngineBrokenError, toggleEngine } from './engineApi';

type StatusListener = (id: number, status: CarEngineStatus) => void;

interface CarNodes {
  car: HTMLElement;
  track: HTMLElement;
}

/* True when a request was cancelled on purpose (stop / reset / leaving the page). */
function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * Runs the cars: it is the only place that talks to the engine API and moves
 * the cars on screen. It is a plain class (no React) so it is easy to test.
 *
 * What happens when a single car races:
 *   1. ask the server to start the engine -> it replies with velocity + distance
 *   2. the time to cross the track is distance / velocity, so animate for that long
 *   3. ask the server to "drive"; it either succeeds or returns 500 (engine broke)
 *   4. on success the car finishes; on 500 we freeze it where it is
 *
 * For every car it keeps three things by id:
 *   - nodes:       the DOM elements to animate (the car image and its track)
 *   - animations:  the running Web Animation, so we can pause or rewind it
 *   - controllers: an AbortController, so we can cancel an in-flight request
 * Reporting status back to React goes through the onStatus callback.
 */
export class RaceController {
  private readonly nodes = new Map<number, CarNodes>();

  private readonly animations = new Map<number, Animation>();

  private readonly controllers = new Map<number, AbortController>();

  private readonly onStatus: StatusListener;

  constructor(onStatus: StatusListener) {
    this.onStatus = onStatus;
  }

  /* A car tells the controller which DOM elements belong to it. */
  register(id: number, car: HTMLElement, track: HTMLElement): void {
    this.nodes.set(id, { car, track });
  }

  /* A car leaving the screen: stop its animation and cancel any request. */
  unregister(id: number): void {
    this.cancelAnimation(id);
    this.abortRequest(id);
    this.nodes.delete(id);
  }

  /* Starts one car and resolves when it crosses the finish line. */
  async startCar(id: number): Promise<RaceResult> {
    const signal = this.startNewRequest(id);
    this.onStatus(id, 'starting');
    const { velocity, distance } = await toggleEngine(id, 'started', signal);
    const durationMs = distance / velocity;
    this.runAnimation(id, durationMs);
    this.onStatus(id, 'driving');
    return this.driveToFinish(id, signal, durationMs);
  }

  /* Stops one car: asks the server to stop, then rewinds it to the start line. */
  async stopCar(id: number): Promise<void> {
    const signal = this.startNewRequest(id);
    this.onStatus(id, 'stopping');
    try {
      await toggleEngine(id, 'stopped', signal);
    } catch {
      // The car must still reset even if the stop request fails or is aborted.
    }
    this.cancelAnimation(id);
    this.controllers.delete(id);
    this.onStatus(id, 'idle');
  }

  /* Starts every car and resolves with the first to finish (null if all break). */
  async startRace(ids: number[]): Promise<RaceResult | null> {
    const races = ids.map((id) => this.startCar(id));
    // Promise.any reads the winner; the losers may still reject, so catch them
    // here to keep their rejections from showing up as console errors.
    races.forEach((race) => {
      race.catch(() => undefined);
    });
    try {
      return await Promise.any(races);
    } catch {
      return null; // Promise.any throws only when every car broke down.
    }
  }

  /* Returns every car to the start line. */
  async resetRace(ids: number[]): Promise<void> {
    await Promise.all(ids.map((id) => this.stopCar(id)));
  }

  /* Cancels everything without calling the server. Used when the view unmounts,
   * so nothing keeps running or logs an error after the page is gone. */
  disposeAll(): void {
    this.animations.forEach((animation) => animation.cancel());
    this.animations.clear();
    this.controllers.forEach((controller) => controller.abort());
    this.controllers.clear();
  }

  /* Waits for the "drive" request, then for the animation to reach the end. */
  private async driveToFinish(
    id: number,
    signal: AbortSignal,
    durationMs: number,
  ): Promise<RaceResult> {
    try {
      await drive(id, signal);
      await this.animations.get(id)?.finished;
      this.onStatus(id, 'finished');
      return { id, time: msToSeconds(durationMs) };
    } catch (error) {
      this.handleDriveError(id, error);
      throw error;
    }
  }

  private handleDriveError(id: number, error: unknown): void {
    if (isAbortError(error)) {
      return; // stop/reset already put this car back; nothing to do.
    }
    if (error instanceof EngineBrokenError) {
      this.animations.get(id)?.pause(); // 500: freeze the car where it broke down.
      this.onStatus(id, 'broken');
      return;
    }
    this.cancelAnimation(id); // any other error: quietly send the car home.
    this.onStatus(id, 'idle');
  }

  /* Slides the car from the start to the end of its track over `durationMs`. */
  private runAnimation(id: number, durationMs: number): void {
    const nodes = this.nodes.get(id);
    if (!nodes) {
      return;
    }
    this.cancelAnimation(id);
    const distancePx = Math.max(0, nodes.track.clientWidth - nodes.car.offsetWidth);
    const animation = nodes.car.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${distancePx}px)` }],
      { duration: durationMs, easing: 'linear', fill: 'forwards' },
    );
    this.animations.set(id, animation);
  }

  private cancelAnimation(id: number): void {
    const animation = this.animations.get(id);
    if (animation) {
      animation.cancel(); // returns the car to translateX(0), i.e. the start.
      this.animations.delete(id);
    }
  }

  /* Cancels any previous request for this car and hands back a fresh signal. */
  private startNewRequest(id: number): AbortSignal {
    this.abortRequest(id);
    const controller = new AbortController();
    this.controllers.set(id, controller);
    return controller.signal;
  }

  private abortRequest(id: number): void {
    const controller = this.controllers.get(id);
    if (controller) {
      controller.abort();
      this.controllers.delete(id);
    }
  }
}
