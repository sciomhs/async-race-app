import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CarEngineStatus } from '@/shared/types';
import { RaceController } from './RaceController';
import { EngineBrokenError } from './engineApi';
import * as engineApi from './engineApi';

vi.mock('./engineApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./engineApi')>();
  return { ...actual, toggleEngine: vi.fn(), drive: vi.fn() };
});

const toggleEngine = vi.mocked(engineApi.toggleEngine);
const drive = vi.mocked(engineApi.drive);

/* A fake car element whose animation finishes after `duration` ms. */
function fakeCar(): HTMLElement {
  return {
    offsetWidth: 50,
    animate: (_keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const duration = Number(options.duration ?? 0);
      let done: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => {
        done = resolve;
      });
      // Scale wall-clock wait down by 1000 so tests stay fast while preserving
      // the relative finish order that decides the race winner.
      const timer = setTimeout(() => done(), duration / 1000);
      return { finished, pause: () => clearTimeout(timer), cancel: () => clearTimeout(timer) };
    },
  } as unknown as HTMLElement;
}

const fakeTrack = (): HTMLElement => ({ clientWidth: 500 }) as unknown as HTMLElement;

function makeController(): {
  controller: RaceController;
  statuses: Array<[number, CarEngineStatus]>;
} {
  const statuses: Array<[number, CarEngineStatus]> = [];
  const controller = new RaceController((id, status) => statuses.push([id, status]));
  return { controller, statuses };
}

beforeEach(() => {
  toggleEngine.mockReset();
  drive.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('RaceController.startCar', () => {
  it('animates, resolves with the time, and reports finished', async () => {
    // velocity 1000, distance 2_000_000 -> 2000 ms -> 2.00 s.
    toggleEngine.mockResolvedValue({ velocity: 1000, distance: 2_000_000 });
    drive.mockResolvedValue();
    const { controller, statuses } = makeController();
    controller.register(1, fakeCar(), fakeTrack());

    const result = await controller.startCar(1);

    expect(result).toEqual({ id: 1, time: 2 });
    expect(statuses).toContainEqual([1, 'finished']);
  });

  it('reports broken and rejects when the engine breaks', async () => {
    toggleEngine.mockResolvedValue({ velocity: 1000, distance: 2000 });
    drive.mockRejectedValue(new EngineBrokenError(1));
    const { controller, statuses } = makeController();
    controller.register(1, fakeCar(), fakeTrack());

    await expect(controller.startCar(1)).rejects.toBeInstanceOf(EngineBrokenError);
    expect(statuses).toContainEqual([1, 'broken']);
  });
});

describe('RaceController.startRace', () => {
  it('resolves with the first car to finish', async () => {
    toggleEngine.mockImplementation(async (id) =>
      id === 1 ? { velocity: 1000, distance: 1000 } : { velocity: 100, distance: 5000 },
    );
    drive.mockResolvedValue();
    const { controller } = makeController();
    controller.register(1, fakeCar(), fakeTrack());
    controller.register(2, fakeCar(), fakeTrack());

    const winner = await controller.startRace([1, 2]);

    expect(winner?.id).toBe(1);
  });

  it('returns null when every engine breaks down', async () => {
    toggleEngine.mockResolvedValue({ velocity: 1000, distance: 1000 });
    drive.mockRejectedValue(new EngineBrokenError(0));
    const { controller } = makeController();
    controller.register(1, fakeCar(), fakeTrack());
    controller.register(2, fakeCar(), fakeTrack());

    expect(await controller.startRace([1, 2])).toBeNull();
  });
});

describe('RaceController.stopCar', () => {
  it('requests the stop and returns the car to idle', async () => {
    toggleEngine.mockResolvedValue({ velocity: 1, distance: 1 });
    const { controller, statuses } = makeController();
    controller.register(1, fakeCar(), fakeTrack());

    await controller.stopCar(1);

    expect(toggleEngine).toHaveBeenCalledWith(1, 'stopped', expect.any(AbortSignal));
    expect(statuses).toContainEqual([1, 'idle']);
  });
});
