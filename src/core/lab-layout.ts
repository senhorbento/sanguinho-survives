import { MOVEMENT_CONFIG, type CollisionRect } from './movement';
import { LAB_MOVING_PLATFORM_STATE } from './lab-platforms';

export type LabSurface = CollisionRect & { kind: 'platform' | 'wall' | 'ladder'; label: string; region: string };
export type LabRegion = { name: string; left: number; right: number; floorY: number; entryX: number; exitX: number; instructions: string; objective: string; expected: string };

export const LOWER_WORLD_LIMIT = 340;
export const LAB_WORLD_BOUNDS = { left: 0, right: 4600, top: 0, bottom: LOWER_WORLD_LIMIT } as const;
export const LAB_KILL_PLANE = LOWER_WORLD_LIMIT + 80;
const LAB_GROUND_Y = 300;
export const LAB_GROUND: LabSurface = { kind: 'platform', label: 'ground', region: 'movement', x: 0, y: LAB_GROUND_Y, width: LAB_WORLD_BOUNDS.right, height: 40 };
export const LAB_SAFE_POINT = { x: 140, y: LAB_GROUND_Y - MOVEMENT_CONFIG.standingBox.height / 2 } as const;

export const LAB_REGIONS: LabRegion[] = [
  { name: 'Movement', left: 0, right: 520, floorY: 300, entryX: 80, exitX: 480, instructions: 'A/D ou setas: mover', objective: 'Acelerar e parar', expected: 'VX acompanha o movimento e retorna a zero' },
  { name: 'Jump', left: 560, right: 980, floorY: 300, entryX: 600, exitX: 940, instructions: 'Espaço: saltar', objective: 'Testar salto simples', expected: 'Estado jumping e depois falling' },
  { name: 'Double Jump', left: 1020, right: 1480, floorY: 300, entryX: 1060, exitX: 1440, instructions: 'Espaço + Espaço: salto duplo', objective: 'Usar o segundo salto no ar', expected: 'Estado doubleJumping' },
  { name: 'Wall Jump', left: 1520, right: 2040, floorY: 300, entryX: 1560, exitX: 2000, instructions: 'A/D + Espaço junto à parede', objective: 'Saltar alternando nas paredes', expected: 'Estado wallJumping e acesso aos dois lados' },
  { name: 'Climb', left: 2080, right: 2600, floorY: 300, entryX: 2120, exitX: 2560, instructions: 'W/S ou setas: subir/descer', objective: 'Testar área de climb', expected: 'Estado climbing na escada' },
  { name: 'Crouch', left: 2640, right: 3060, floorY: 300, entryX: 2680, exitX: 3020, instructions: 'S ou seta baixo: agachar', objective: 'Testar mudança de hitbox', expected: 'Pés permanecem no chão' },
  { name: 'Slide', left: 3100, right: 3520, floorY: 300, entryX: 3140, exitX: 3480, instructions: 'Shift + A/D: deslizar', objective: 'Passar sob o teto baixo', expected: 'Estado sliding sem atravessar o chão' },
  { name: 'Moving Platforms', left: 3560, right: 3980, floorY: 300, entryX: 3600, exitX: 3940, instructions: 'A/D + salto: alcançar a plataforma', objective: 'Testar plataforma móvel', expected: 'Superfície visível e sincronizada' },
  { name: 'Collision', left: 4020, right: 4380, floorY: 300, entryX: 4060, exitX: 4340, instructions: 'A/D, Espaço e S: testar limites', objective: 'Verificar colisões', expected: 'Sem penetração em teto, piso ou paredes' },
  { name: 'Camera / Recovery', left: 4420, right: 4600, floorY: 300, entryX: 4460, exitX: 4560, instructions: 'A/D: mover; saia do piso para recuperar', objective: 'Testar câmera e kill plane', expected: 'Câmera acompanha e retorno ocorre no ponto seguro' },
];

const region = (name: string): LabRegion => {
  const value = LAB_REGIONS.find(candidate => candidate.name === name);
  if (!value) throw new Error(`Unknown laboratory region: ${name}`);
  return value;
};

export const LAB_PLATFORMS: LabSurface[] = [
  { kind: 'platform', label: 'jump-step-1', region: 'Jump', x: 620, y: 255, width: 120, height: 12 },
  { kind: 'platform', label: 'jump-step-2', region: 'Jump', x: 820, y: 170, width: 120, height: 12 },
  { kind: 'platform', label: 'double-jump-step-1', region: 'Double Jump', x: 1080, y: 230, width: 120, height: 12 },
  { kind: 'platform', label: 'double-jump-step-2', region: 'Double Jump', x: 1300, y: 130, width: 120, height: 12 },
  { kind: 'platform', label: 'wall-jump-landing-left', region: 'Wall Jump', x: 1560, y: 180, width: 130, height: 12 },
  { kind: 'platform', label: 'wall-jump-landing-right', region: 'Wall Jump', x: 1870, y: 180, width: 130, height: 12 },
  { kind: 'platform', label: 'climb-landing', region: 'Climb', x: 2300, y: 150, width: 180, height: 12 },
  { kind: 'platform', label: 'crouch-roof', region: 'Crouch', x: 2700, y: 260, width: 240, height: 12 },
  { kind: 'platform', label: 'slide-roof', region: 'Slide', x: 3160, y: 260, width: 240, height: 12 },
  { kind: 'platform', label: 'collision-step', region: 'Collision', x: 4100, y: 220, width: 180, height: 12 },
  { kind: 'platform', label: 'collision-ceiling', region: 'Collision', x: 4100, y: 170, width: 180, height: 12 },
];

export const LAB_WALLS: LabSurface[] = [
  { kind: 'wall', label: 'wall-jump-left', region: 'Wall Jump', x: 1560, y: 80, width: 12, height: 150 },
  { kind: 'wall', label: 'wall-jump-right', region: 'Wall Jump', x: 1990, y: 80, width: 12, height: 150 },
  { kind: 'wall', label: 'climb-wall-left', region: 'Climb', x: 2160, y: 100, width: 12, height: 180 },
  { kind: 'wall', label: 'climb-wall-right', region: 'Climb', x: 2520, y: 100, width: 12, height: 180 },
];

export const LAB_LADDERS: LabSurface[] = [
  { kind: 'ladder', label: 'climb-area', region: 'Climb', x: 2320, y: 110, width: 28, height: 180 },
];

export const LAB_MOVING_PLATFORMS: LabSurface[] = [LAB_MOVING_PLATFORM_STATE];

export const LAB_SOLIDS: CollisionRect[] = [LAB_GROUND, ...LAB_PLATFORMS, ...LAB_WALLS];

export function ladderAt(x: number, y: number, width: number, height: number): LabSurface | undefined {
  return LAB_LADDERS.find(ladder =>
    x + width / 2 >= ladder.x &&
    x - width / 2 <= ladder.x + ladder.width &&
    y + height / 2 >= ladder.y &&
    y - height / 2 <= ladder.y + ladder.height,
  );
}

export function layoutGeometryIsConsistent(): boolean {
  const surfaces = [...LAB_PLATFORMS, ...LAB_WALLS, ...LAB_LADDERS, ...LAB_MOVING_PLATFORMS, LAB_GROUND];
  return surfaces.every(surface => surface.width > 0 && surface.height > 0 && surface.x >= LAB_WORLD_BOUNDS.left && surface.x + surface.width <= LAB_WORLD_BOUNDS.right && surface.y >= LAB_WORLD_BOUNDS.top && surface.y + surface.height <= LOWER_WORLD_LIMIT);
}

export function regionsAreTraversable(): boolean {
  return LAB_REGIONS.every((current, index) => {
    const previous = LAB_REGIONS[index - 1];
    const solidsInRegion = LAB_SOLIDS.filter(surface => surface.x < current.right && surface.x + surface.width > current.left);
    const hasGroundAccess = LAB_GROUND.x <= current.left && LAB_GROUND.x + LAB_GROUND.width >= current.right;
    return current.left < current.right && current.entryX >= current.left && current.entryX < current.right && current.exitX > current.left && current.exitX <= current.right && hasGroundAccess && solidsInRegion.every(surface => surface.y + surface.height <= LAB_KILL_PLANE) && (previous === undefined || current.left >= previous.right);
  });
}

export function regionByName(name: string): LabRegion {
  return region(name);
}
