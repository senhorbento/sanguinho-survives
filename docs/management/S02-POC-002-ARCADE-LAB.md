# S02-POC-002 Arcade Lab

## Scope

This expands the isolated `?lab=arcade-poc` route only. The existing movement laboratory and pure movement engine remain unchanged.

## Stations and coverage

The fixed Arcade scene includes deterministic stations for:

- floor, side walls and ceiling/step contacts;
- simultaneous wall and platform contacts;
- high-speed horizontal body movement with Arcade bounds;
- crouch hitbox changes while grounded;
- wall contact flags;
- ladder overlap and continuous W/S vertical movement;
- one-way platform callback based on descending body motion;
- air control and jump;
- native Arcade debug bodies;
- pointer-based left/right/jump/down controls with multi-pointer tracking;
- fixed-step frame and elapsed-time inspection;
- input recording and replay API.

## Browser/debug surface

`window.__SANGUINHO_ARCADE_POC__` exposes a copied serializable state:

- body position and velocity;
- hitbox dimensions;
- blocked/touching flags;
- `onFloor()` result;
- derived state;
- current inputs;
- frame/time counters;
- replay metadata.

`window.__SANGUINHO_ARCADE_POC_API__` exposes isolated test/dev controls:

- `getState()`;
- `setDebug(enabled)`;
- `startRecording()`;
- `stopRecording()`;
- `replay(frames)`;
- `restart()`.

Native body debug is enabled with `?debug=physics`.

## Comparison matrix

| Area | Existing movement lab | Isolated Arcade lab |
| --- | --- | --- |
| Physics source | Pure deterministic contract and resolver | Phaser Arcade body and colliders |
| Step cadence | Adapter delta with pure simulation | Native Arcade fixed step |
| Collision observability | Collision rectangles and custom snapshot | Native `blocked`, `touching`, `onFloor` and debug graphic |
| Advanced mechanics | Double jump, wall jump, climb, slide, moving platforms | Basic jump, air control, crouch, ladder, one-way callback |
| Touch | Existing scene touch adapter | Pointer IDs and multi-pointer action map |
| Replay | Not exposed in current lab | Recorded input frame array and replay control |
| Tiled | TypeScript layout source | Future data source candidate; not integrated |

## Limitations

- The POC does not replace the current movement laboratory.
- Arcade collision behavior depends on Phaser's fixed-step order and body internals.
- Replay currently records input frames and does not serialize a full physics rollback state.
- Wall jump and advanced movement mechanics remain in the original laboratory.
- The one-way station is a callback proof, not a complete reusable one-way platform system.
- Mobile E2E coverage still needs a dedicated pointer gesture suite; the POC's pointer map is exercised through the browser API surface and remains isolated from production routes.
- No Tiled importer or procedural generation was added.
