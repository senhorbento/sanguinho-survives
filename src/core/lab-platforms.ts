import type { LabSurface } from './lab-layout';

export type MovingPlatformState = LabSurface & { originX: number; originY: number; travelX: number; travelY: number; periodMs: number };

export const LAB_MOVING_PLATFORM_STATE: MovingPlatformState = {
  kind: 'platform',
  label: 'moving-platform',
  region: 'Moving Platforms',
  x: 3680,
  y: 220,
  width: 120,
  height: 8,
  originX: 3680,
  originY: 220,
  travelX: 160,
  travelY: 0,
  periodMs: 2400,
};

export function movingPlatformAt(elapsedMs: number, base = LAB_MOVING_PLATFORM_STATE): LabSurface {
  const phase = (elapsedMs % base.periodMs) / base.periodMs;
  const triangle = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  return { ...base, x: base.originX + base.travelX * triangle, y: base.originY + base.travelY * triangle };
}
