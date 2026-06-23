import { API_BASE_URL, ENDPOINTS, ENGINE_BROKEN_STATUS } from '@/shared/constants';
import type { EngineResponse, EngineToggleStatus } from '@/shared/types';

const DRIVE_STATUS = 'drive';

/* Raised when the drive endpoint returns 500: the engine broke mid-track. */
export class EngineBrokenError extends Error {
  public readonly carId: number;

  constructor(carId: number) {
    super(`Engine broke down for car ${carId}`);
    this.name = 'EngineBrokenError';
    this.carId = carId;
  }
}

function engineUrl(id: number, status: string): string {
  const params = new URLSearchParams({ id: String(id), status });
  return `${API_BASE_URL}${ENDPOINTS.engine}?${params.toString()}`;
}

/* Starts or stops the engine and returns its velocity and distance. */
export async function toggleEngine(
  id: number,
  status: EngineToggleStatus,
  signal: AbortSignal,
): Promise<EngineResponse> {
  const response = await fetch(engineUrl(id, status), { method: 'PATCH', signal });
  if (!response.ok) {
    throw new Error(`Engine "${status}" failed for car ${id} (${response.status})`);
  }
  return (await response.json()) as EngineResponse;
}

/* Switches the engine to drive mode; throws EngineBrokenError on a 500. */
export async function drive(id: number, signal: AbortSignal): Promise<void> {
  const response = await fetch(engineUrl(id, DRIVE_STATUS), { method: 'PATCH', signal });
  // 500 means the engine broke mid-track: throw the typed error so the
  // controller knows to freeze the car instead of finishing it.
  if (response.status === ENGINE_BROKEN_STATUS) {
    throw new EngineBrokenError(id);
  }
  if (!response.ok) {
    throw new Error(`Drive failed for car ${id} (${response.status})`);
  }
}
