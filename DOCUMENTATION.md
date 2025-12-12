# Documentation for Slay the Web

Throughout the project I've attempted to document and leave comments. Go ahead and explore all folders and files.

In the root of this project you'll find configuration files as well as three folders:

- [src](src/) The source code
  - [content](src/content) contains cards, dungeons, encounters and monsters etc.
  - [game](src/game) contains the core game logic
  - [components](src/components) React components for the UI
  - [lib](src/lib) shared utilities (animations, sounds, etc.)
  - [types](src/types) TypeScript type definitions
- [app](app/) Next.js App Router pages and routes
- [public](public/) Copied to the web root as-is, used for static images
- [tests](tests/) Contains tests for the game logic.

### Game

#### Game State

The full game state is always stored in a single, large "game state" object. It is everything needed to reproduce a certain state of the game. It does not know about your UI. The state is modified using synchronous "actions".

#### Actions

An action is a function that takes a `state` object, modifies it, and returns a new one. There are actions for drawing a card, dealing damage, applying a debuff... everything you want to do, there's an action.

See all (mostly well documented) actions in [actions.ts](src/game/actions.ts).

#### Action Manager

As said, actions return a new state. To keep track of actions made, we use an "action manager" to queue and dequeue them.

Run `enqueue(action)` to add an action to the list.  
Run `dequeue()` to update the state with the changes from the oldest action in the queue.

> Note, you don't pass an action directly to the action manager. Rather you pass a description, like so: `{type: 'nameOfAction', damage: 5, ... more properties}`.

#### Cards

You have a deck of cards. Cards have energy cost, have target(s), can deal damage and block, trigger game actions, apply powers (de/buffs) when played and have conditions that decide when they can be played.

Cards move from the "draw pile" into your hand, and once played to the discard pile.

If the draw pile has fewer cards than you attempt to draw, the discard pile is shuffled into the draw pile.

Cards also have a `target` property to suggest which targets the card should affect.

#### Powers

Cards can apply "powers". A power is a status effect or aura that usually lasts one or more turns. It can target the player, a monster or all enemies. A power could do literally anything, but an example is the "Vulnerable" power, which makes the target take 50% more damage for two turns.

As an example, setting `state.player.powers.weak = 5`, indicates that the player should be considered weak for five turns. Powers decrease by one stack per turn.

Note: When monsters apply powers at end-of-turn, they add +1 to compensate for the immediate decrement that happens in the same turn.

#### Player

On `state.player` we have you, the player. This object describes the health, powers and the cards you have.

#### Dungeon

Every game evolves around and in a dungeon. A dungeon consists of a graph (think a 2d array with rows and columns, or positions and nodes, or floors and rooms).
There are different types of rooms. Like Monster and Campfire. One day there'll be more like Merchant and Treasure or a "random" room.

To be able to navigate a dungeon, we have the concept of a `Map`. It takes a `Dungeon` and renders the UI. Check https://slaytheweb.cards/map-demo.html. I'm biased but it's kind of cool.

#### Monsters

Monsters exist inside the rooms in a dungeon. A monster has health and a list of "intents" that it will take each turn. These intents are basically the AI. Monsters can do damage, block and apply powers. It's not super flexible, as we're not using actions and cards like the player does. But it is enough for now.

### Content

#### cards.js

Collects all cards from the `src/content/cards/*` folder.

Every card must define two exports:
- default: the card
- upgrade: upgrade(card) => card

#### dungeons.js

Contains different monsters, room and dungeons. All created with methods from the game.

## Tests

Scripts are checked with [Biome](https://biomejs.dev/) and tested with [Vitest](https://vitest.dev/).

The ./tests folder contains the tests. Usually a test goes 1) create a game 2) modify the game state with one or more actions 3) assert that the final state is how you expect.

- `npm test` tests everything once
- `npm run test:watch` tests continuously (good while developing)
- `npm run test:coverage` check test code coverage
- `npm run lint` checks and auto-fixes code style
- `npm run typecheck` runs TypeScript type checking

## UI

The UI is built with React and Next.js (App Router). Components are in `src/components/`.

### Routes

Routes are defined in the `app/` directory using Next.js App Router conventions:
- `/` - Main game
- `/deck-builder` - Custom deck builder
- `/collection` - Card collection viewer
- `/text` - Text-based game mode
- `/debug` - Debug interface
- `/stats` - Run statistics

### Animations

See [animations.ts](src/lib/animations.ts). Most are made with GSAP.

### Sounds

See [sounds.ts](src/lib/sounds.ts) using the Web Audio API.

### Debugging

- Console commands available via window.stw
- URL parameters for debugging:
  - ?debug: Skips splash screen
  - ?tutorial: Enables tutorial
  - ?iddqd: God mode
  - Game state can be saved to URL hash

## Backend

With the integration of https://github.com/oskarrough/slaytheweb-backend in `game/backend.js`, you can choose to save your current run state in the Slay the Web database. Nothing but game state & date is stored. All runs are visible on `stats.html`.

## Footnotes

In the beginning I made this diagram of how the game works. It's probably outdated now but keeping it here for reference: https://kinopio.club/slay-the-web-Dh3xUjjHbol7RbCuqZQDn.

### Tech Stack

- TypeScript
- React 18 with Next.js 14 (App Router)
- Immer for immutable state updates
- GSAP for animations
- Vitest for testing
- Biome for linting/formatting

