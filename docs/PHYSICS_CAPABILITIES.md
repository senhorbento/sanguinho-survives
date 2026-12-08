# Physics capabilities

The movement laboratory is available only with `?lab=movement` during development. The production boot does not expose the laboratory or its debug overlay.

`data/movement-capabilities.json` is the machine-readable characterization profile consumed by future procedural generation work. Its `configVersion` must match `MOVEMENT_CONFIG_VERSION` in `src/core/movement.ts`. The current profile is `movement-v2`; previous measurements are invalid after the Sprint 2 tuning corrections. The current authoritative configuration hash is `b448f81412742439908850dbb8c158f654e093a8f42f819c746e1cd55348f946` (SHA-256 of `src/core/movement.ts`).

## Active configuration

- Logical gameplay resolution: 640x360 pixels.
- Movement speed: 150 px/s.
- Acceleration: 630 px/s².
- Deceleration: 770 px/s².
- Approximate acceleration time: 238 ms.
- Approximate deceleration time: 195 ms.
- Approximate stopping distance from maximum speed: 14.6 px.
- Gravity: 900 px/s².
- Single jump velocity: 330 px/s.
- Double jump velocity: 300 px/s.
- Wall jump: 210 px/s horizontal and 315 px/s vertical.
- Climbing speed: 100 px/s.
- Coyote time: 100 ms.
- Jump buffer: 120 ms.
- Slide speed: 276 px/s.
- Slide duration: 420 ms.
- Approximate slide distance: 115.9 px.
- Collision boxes: standing 20x34, crouching 20x22, sliding 28x16.
- Safe margin: 8 px.

The profile is reproducible from the centralized configuration. Jump measurements are derived from fixed-step motion equations and active gameplay parameters; safe limits subtract the configured margin. Human gameplay duration and subjective difficulty are not measured by this profile.

## Controls

- A/D or left/right arrows: movement.
- Space: jump.
- S: crouch.
- Shift: slide.
- W/S and ladder markers are reserved for climbing integration.

The laboratory is not a production menu entry. Use the query string during local development and validate the canvas, overlay, movement states and reset behavior manually.
