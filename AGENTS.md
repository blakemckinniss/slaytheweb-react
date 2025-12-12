# Pandora - Game Development Guide

Deck-building roguelike card game. Fork of Slay the Web, inspired by Slay the Spire.

---

## Architecture Overview

```
State (immutable)     Actions (pure functions)     ActionManager (queue)
      │                       │                           │
      └───────────────────────┴───────────────────────────┘
                              │
                          Game object
                              │
                    ┌─────────┴─────────┐
                    │                   │
               React UI            Tests
```

**Core Principle:** All game state lives in a single immutable `State` object. Actions are pure functions `(state, props) => newState`. The ActionManager queues actions for execution with undo/redo support.

---

## Directory Structure

```
src/
├── game/           # Core game logic (UI-agnostic)
│   ├── actions.ts      # All state mutations
│   ├── action-manager.ts  # Queue + undo/redo
│   ├── cards.ts        # Card creation, registry
│   ├── conditions.ts   # Play conditions
│   ├── dungeon.ts      # Map generation
│   ├── monster.ts      # Monster factory
│   ├── new-game.ts     # Game factory
│   ├── powers.ts       # Buff/debuff definitions
│   └── rooms.ts        # Room factories
├── content/        # Game content (cards, monsters, dungeons)
│   ├── cards/          # One file per card
│   ├── dungeons.ts     # Dungeon configurations
│   └── monster-rooms.ts  # Monster encounter definitions
├── components/     # React UI
├── types/          # TypeScript interfaces
└── lib/            # Utilities (animations, sounds)
```

---

## State Shape

```typescript
interface State {
  turn: number
  deck: Card[]           // Master deck (persists across rooms)
  drawPile: Card[]       // Cards available to draw
  hand: Card[]           # Current hand
  discardPile: Card[]    # Played/discarded cards
  exhaustPile: Card[]    # Permanently removed cards
  player: {
    currentEnergy: number   // Resets to 3 each turn
    maxEnergy: number
    currentHealth: number
    maxHealth: number
    block: number           // Damage absorption (resets each turn)
    powers: Powers          // Active buffs/debuffs
  }
  dungeon?: Dungeon      // Map-based dungeon (legacy)
  dungeonDeck?: DungeonDeck  // Card-based CYOA dungeon (new)
  won: boolean
  endedAt?: number
}
```

---

## Action System

**Pattern:** Never mutate state directly. Always use actions via the queue.

```typescript
// WRONG - Direct mutation
state.player.currentHealth -= 10

// RIGHT - Queue an action
game.enqueue({type: 'removeHealth', target: 'player', amount: 10})
game.dequeue()

// Or in tests, call action directly
const newState = actions.removeHealth(state, {target: 'player', amount: 10})
```

**Key Actions:**
| Action | Purpose |
|--------|---------|
| `playCard` | Play a card from hand (handles damage, block, powers) |
| `drawCards` | Draw cards from drawPile to hand |
| `discardCard` | Move card from hand to discard/exhaust |
| `endTurn` | Discard hand, run monster intents, start new turn |
| `move` | Navigate dungeon map |
| `removeHealth` | Deal damage (respects block, vulnerable) |
| `addHealth` | Heal (capped at maxHealth) |

---

## Card System

### Card Definition Pattern

Each card is a separate file in `src/content/cards/`:

```typescript
// src/content/cards/bash.ts
import type {CardDefinition} from '@/types'

const card: CardDefinition = {
  name: 'Bash',
  type: 'attack',        // attack | skill | power | status | curse
  energy: 2,
  damage: 8,
  target: 'enemy',       // enemy | player | allEnemies
  image: 'apteryx-mantelli.jpg',
  powers: { vulnerable: 2 },
  description: 'Deal 8 damage. Apply 2 Vulnerable.',
}

export default card

// Upgrade function - receives base card, returns upgraded version
export const upgrade = (c: CardDefinition): CardDefinition => ({
  ...c,
  damage: 10,
  powers: { vulnerable: 3 },
  description: 'Deal 10 damage. Apply 3 Vulnerable.',
})
```

### Card Properties

| Property | Type | Description |
|----------|------|-------------|
| `name` | string | Unique identifier |
| `type` | CardType | attack/skill/power/status/curse |
| `energy` | number | Cost to play |
| `target` | CardTarget | Who the card affects |
| `damage` | number? | Base damage dealt |
| `block` | number? | Block gained by player |
| `powers` | Powers? | Buffs/debuffs applied |
| `actions` | CardAction[]? | Custom effects |
| `conditions` | CardCondition[]? | When card can be played |
| `exhaust` | boolean? | Remove from deck when played |

### Card Actions

For complex effects beyond damage/block/powers:

```typescript
actions: [
  {type: 'drawCards', parameter: {amount: 2}},
  {type: 'addEnergyToPlayer', parameter: {amount: 1}},
  {
    type: 'dealDamageEqualToBlock',
    parameter: {},
    conditions: [{type: 'playerHasBlock'}]  // Only if player has block
  }
]
```

---

## Monster System

### Monster Definition

```typescript
// In src/content/monster-rooms.ts
monsters['Jaw Worm'] = () => MonsterRoom(
  createMonster({
    name: 'Jaw Worm',
    sprite: '6,2',           // Sprite sheet coords
    hp: random(40, 44),      // Random HP range
    intents: [
      {damage: 11},          // Turn 1: Attack
      {damage: 7, block: 5}, // Turn 2: Attack + Block
      {block: 6},            // Turn 3: Block only
    ],
  })
)
```

### Monster Intents

Intents cycle in order. Each intent can have:
- `damage`: Attack player
- `block`: Gain block
- `vulnerable`: Apply vulnerable to player (+1 added automatically)
- `weak`: Apply weak to player (+1 added automatically)

**Intent cycling:** After the last intent, loops back to first.

---

## Powers (Buffs/Debuffs)

| Power | Type | Effect |
|-------|------|--------|
| `vulnerable` | debuff | Take 50% more damage |
| `weak` | debuff | Deal 25% less damage |
| `strength` | buff | +X damage on attacks |
| `regen` | buff | Heal X at end of turn |
| `poison` | debuff | Take X damage (TODO: start of turn) |

**Stack behavior:** Powers decrease by 1 each turn. At 0, effect removed.

**Monster intent quirk:** Monsters add +1 to power values to compensate for immediate decrement.

---

## Dungeon System

Two systems exist:

### Legacy Map (Dungeon)
Graph-based navigation with visual map. Nodes have types (monster/campfire/elite/boss).

### CYOA Deck (DungeonDeck)
Card-based room selection. Draw room cards, pick one, complete it, repeat.

```typescript
// Initialize CYOA dungeon
state = actions.initDungeonDeck(state, {totalFloors: 10})
state = actions.drawRoomChoices(state)  // Present 3 room options
state = actions.selectRoom(state, {cardId: 'room-123'})
// ... complete room ...
state = actions.clearCurrentRoom(state)
state = actions.drawRoomChoices(state)  // Next floor
```

---

## Testing Patterns

```typescript
import {beforeEach, describe, expect, test} from 'vitest'
import actions from '@/game/actions.js'
import {createTestDungeon} from '@/content/dungeons.js'

describe('Feature', () => {
  let state: State

  beforeEach(() => {
    // Fresh state each test
    state = actions.createNewState()
    state = actions.setDungeon(state, createTestDungeon())
    state.dungeon!.y = 1  // Move to room with monsters
  })

  test('action does thing', () => {
    const newState = actions.someAction(state, {param: value})
    expect(newState.something).toBe(expected)
  })
})
```

**Run tests:** `bun run test` or `npm test`

---

## Common Operations

### Add a New Card

1. Create `src/content/cards/my-card.ts`
2. Export `default` (base) and `upgrade` function
3. Card auto-registered via `src/content/cards/index.ts`

### Add a Monster

1. In `src/content/monster-rooms.ts`
2. Add to appropriate category (`monsters`, `elites`, `bosses`)
3. Define HP range and intent cycle

### Add a Power

1. In `src/game/powers.ts`
2. Create `PowerImpl` with `use` function
3. Export and add to `powers` object

### Play a Card (in UI)

```typescript
game.enqueue({type: 'playCard', card, target: 'enemy0'})
game.dequeue()
```

---

## Development Commands

```bash
bun run dev       # Start dev server
bun run test      # Run tests
bun run lint      # Lint + auto-fix
bun run typecheck # TypeScript check
bun run build     # Production build
```

---

## Rules for AI Assistants

1. **Immutability:** Never mutate state. Use `produce()` from Immer or return new objects.

2. **Actions are pure:** `(state, props) => newState`. No side effects.

3. **Test first:** Create/update tests for game logic changes.

4. **Card pattern:** One file per card. Always export `default` and `upgrade`.

5. **Target strings:** Use `'player'`, `'enemy0'`, `'enemy1'`, `'allEnemies'`.

6. **Damage flow:**
   ```
   Card damage → Player strength bonus → Weak reduction →
   Target vulnerable bonus → Target block absorption → HP reduction
   ```

7. **After changes:** Run `bun run lint && bun run test`

8. **UI files:** Components in `src/components/`. Use React hooks, not classes.

---

## Gotchas

- **Block resets** each turn for player. Monsters keep block until their turn.
- **Power stacks decrease** at end of turn, not start.
- **Monster power intents** add +1 to compensate for immediate decrement.
- **Card IDs** are generated at creation time (unique per card instance).
- **Exhaust** removes card for the run, not just the combat.
- **drawCards** auto-shuffles discard into draw when needed.
