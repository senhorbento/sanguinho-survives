# S02-ARCH-002 Arcade POC

## Escopo

POC isolada em `?lab=arcade-poc`. O laboratório movement existente não é substituído nem reutilizado para a simulação física da POC.

## Implementação

- `src/game/arcade-poc.ts` cria uma cena Phaser independente.
- O personagem é um `Phaser.GameObjects.Rectangle` com corpo `Phaser.Physics.Arcade.Body` real.
- Arcade Physics fornece gravidade, fixed step, bounds, colisão com plataformas e paredes, velocity, contato e `onFloor()`.
- A POC usa plataformas estáticas determinísticas e uma hitbox crouch de 20x22.
- `?debug=physics` habilita `physics.world.drawDebug` e o debug graphic nativo.
- Estado serializável é publicado em `window.__SANGUINHO_ARCADE_POC__` para E2E, apenas na rota explícita da POC.

## Comparação com o laboratório atual

| Dimensão | Laboratório atual | POC Arcade |
| --- | --- | --- |
| Fonte de posição/velocidade | Contrato puro e resolução manual | Corpo Arcade real |
| Cadência | Atualização manual com delta limitado | Fixed step nativo Arcade |
| Colisões | `CollisionWorld` puro | Colliders Arcade |
| Debug | Geometria própria e HUD | Debug bodies nativo + estado serializável |
| Mecânicas | climb, double jump, wall jump, slide, moving platform | gravity, horizontal, jump, crouch e contato básico |
| Replay | Pode registrar `MovementInput` puro | Ainda não implementado |
| Determinismo | Alto no contrato puro | Depende do fixed step e ordem Arcade |
| Tiled | Layout TypeScript atual | Pode alimentar grupos estáticos no futuro |

## Limitações conhecidas

- A POC não implementa todas as mecânicas do laboratório atual.
- Não existe ainda record/replay Arcade.
- O estado global da POC é uma facade de diagnóstico, não uma API pública de produto.
- Não há migração para Tiled nesta tarefa.
- O laboratório atual permanece a referência para movimento avançado até uma decisão arquitetural posterior.
- O debug nativo é habilitado somente pela query explícita da POC.

## Evidência

- E2E específico: `tests/e2e/desktop/arcade-poc.spec.ts`.
- Verificações esperadas: body real, `onFloor`, `blocked`, `touching`, gravity/jump e crouch.
- Nenhum baseline visual é atualizado.
