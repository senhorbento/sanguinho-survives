export const MOVEMENT_LAB_TELEMETRY_QUERY = 'telemetry';

export function shouldRenderMovementTelemetry(search = ''): boolean {
  return new URLSearchParams(search).get(MOVEMENT_LAB_TELEMETRY_QUERY) !== 'off';
}

export function formatMovementTelemetry(fps: number, elapsedMs: number): string {
  return `FPS ${fps.toFixed(0)}  timestep ${elapsedMs.toFixed(2)}ms`;
}
