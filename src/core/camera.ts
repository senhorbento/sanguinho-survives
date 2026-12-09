export type CameraTarget = { x: number; y: number };
export type CameraBounds = { left: number; right: number; top: number; bottom: number };
export type CameraConfig = { viewportWidth: number; viewportHeight: number; followLerp: number; deadzoneWidth: number; deadzoneHeight: number };
export type CameraPosition = { x: number; y: number };

export const CAMERA_CONFIG: CameraConfig = { viewportWidth: 640, viewportHeight: 360, followLerp: 0.12, deadzoneWidth: 180, deadzoneHeight: 80 };

const clamp = (value: number, minimum: number, maximum: number): number => Math.min(Math.max(value, minimum), maximum);

export function followCamera(current: CameraPosition, target: CameraTarget, bounds: CameraBounds, config = CAMERA_CONFIG): CameraPosition {
  const halfWidth = config.viewportWidth / 2;
  const halfHeight = config.viewportHeight / 2;
  const desiredX = clamp(target.x, bounds.left + halfWidth, bounds.right - halfWidth);
  const desiredY = clamp(target.y, bounds.top + halfHeight, bounds.bottom - halfHeight);
  return {
    x: current.x + (desiredX - current.x) * config.followLerp,
    y: current.y + (desiredY - current.y) * config.followLerp,
  };
}

export function cameraViewport(position: CameraPosition, config = CAMERA_CONFIG): CameraBounds {
  return { left: position.x - config.viewportWidth / 2, right: position.x + config.viewportWidth / 2, top: position.y - config.viewportHeight / 2, bottom: position.y + config.viewportHeight / 2 };
}
