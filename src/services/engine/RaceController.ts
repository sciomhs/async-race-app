import { msToSeconds } from '@/shared/utils/format';
import type { CarEngineStatus, RaceResult } from '@/shared/types';
import { drive, EngineBrokenError, toggleEngine } from './engineApi';

type StatusListener = (id: number, status: CarEngineStatus) => void;

interface CarNodes {
  car: HTMLElement;
  track: HTMLElement;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * Orchestrates engine requests and car animations for a page of cars.
 *
 * It is framework-agnostic: it owns one AbortController and one Web Animations
 * handle per car, so stop/reset/unmount can cancel in-flight requests and freeze
 * or rewind movement without leaking timers or producing console errors.
 */
export class RaceController {
  private readonly nodes = new Map<number, CarNodes>();

  private readonly animations = new Map<number, Animation>();

  private readonly controllers = new Map<number, AbortController>();

  private readonly onStatus: StatusListener;

  constructor(onStatus: StatusListener) {
    this.onStatus = onStatus;
  }

  register(id: number, car: HTMLElement, track: HTMLElement): void {
    this.nodes.set(id, { car, track });
  }

  unregister(id: number): void {
    this.cancelAnimation(id);
    this.abort(id);
    this.nodes.delete(id);
  }

  /* Starts one car and resolves when it crosses the finish line. */
  async startCar(id: number): Promise<RaceResult> {
    const controller = this.replaceController(id);
    this.onStatus(id, 'starting');
    const { velocity, distance } = await toggleEngine(id, 'started', controller.signal);
    const duration = distance / velocity;
    this.runAnimation(id, duration);
    this.onStatus(id, 'driving');
    return this.awaitDrive(id, controller.signal, duration);
  }

  /* Stops one car: requests the stop, then rewinds it to the start line. */
  async stopCar(id: number): Promise<void> {
    const controller = this.replaceController(id);
    this.onStatus(id, 'stopping');
    try {
      await toggleEngine(id, 'stopped', controller.signal);
    } catch {
      // The UI must reset even if the stop request itself fails or is aborted.
    }
    this.cancelAnimation(id);
    this.controllers.delete(id);
    this.onStatus(id, 'idle');
  }

  /* Starts every car; resolves with the first finisher, or null if all break. */
  async startRace(ids: number[]): Promise<RaceResult | null> {
    const races = ids.map((id) => this.startCar(id));
    races.forEach((race) => {
      race.catch(() => undefined); // prevent unhandled-rejection noise
    });
    try {
      return await Promise.any(races);
    } catch {
      return null; // AggregateError: every engine broke down
    }
  }

  /* Returns every car to the start line. */
  async resetRace(ids: number[]): Promise<void> {
    await Promise.all(ids.map((id) => this.stopCar(id)));
  }

  /* Cancels all animations and aborts all requests without touching the network.
   * Used on unmount/view-switch so nothing leaks or logs after the view is gone. */
  disposeAll(): void {
    this.animations.forEach((animation) => animation.cancel());
    this.animations.clear();
    this.controllers.forEach((controller) => controller.abort());
    this.controllers.clear();
  }

  private async awaitDrive(id: number, signal: AbortSignal, duration: number): Promise<RaceResult> {
    try {
      await drive(id, signal);
      await this.animations.get(id)?.finished;
      this.onStatus(id, 'finished');
      return { id, time: msToSeconds(duration) };
    } catch (error) {
      this.handleDriveError(id, error);
      throw error;
    }
  }

  private handleDriveError(id: number, error: unknown): void {
    if (isAbortError(error)) {
      return; // stop/reset already reset this car
    }
    if (error instanceof EngineBrokenError) {
      this.animations.get(id)?.pause(); // freeze where it broke down
      this.onStatus(id, 'broken');
      return;
    }
    this.cancelAnimation(id);
    this.onStatus(id, 'idle');
  }

  private runAnimation(id: number, duration: number): void {
    const nodes = this.nodes.get(id);
    if (!nodes) {
      return;
    }
    this.cancelAnimation(id);
    const distancePx = Math.max(0, nodes.track.clientWidth - nodes.car.offsetWidth);
    const animation = nodes.car.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${distancePx}px)` }],
      { duration, easing: 'linear', fill: 'forwards' },
    );
    this.animations.set(id, animation);
  }

  private cancelAnimation(id: number): void {
    const animation = this.animations.get(id);
    if (animation) {
      animation.cancel();
      this.animations.delete(id);
    }
  }

  private replaceController(id: number): AbortController {
    this.abort(id);
    const controller = new AbortController();
    this.controllers.set(id, controller);
    return controller;
  }

  private abort(id: number): void {
    const controller = this.controllers.get(id);
    if (controller) {
      controller.abort();
      this.controllers.delete(id);
    }
  }
}
