// Game module initialization
// This file wires up the game with content

import {cards, cardUpgrades} from '@/content/cards'
import {createDefaultDungeon} from '@/content/dungeons'
import {bosses, elites, monsters} from '@/content/monster-rooms'
import {setDungeonCreator} from './actions'
import {buildUpgradeNameMap, setCards} from './cards'
import {setMonsterRooms} from './dungeon'
import {setDungeonDeckRooms} from './dungeon-deck'

let initialized = false

/**
 * Initialize the game module. Must be called before creating games.
 * Safe to call multiple times.
 */
export function initGame(): void {
	if (initialized) return
	// Initialize cards
	setCards(cards, cardUpgrades)
	buildUpgradeNameMap()
	// Initialize monster rooms
	setMonsterRooms(monsters, elites, bosses)
	// Initialize dungeon deck rooms (CYOA system)
	setDungeonDeckRooms(monsters, elites, bosses)
	// Initialize dungeon creator
	setDungeonCreator(createDefaultDungeon)
	initialized = true
}

// Auto-initialize on module load (may be tree-shaken in some bundlers)
initGame()

export type {ActionManager, FutureAction, PastAction} from './action-manager'
export {default as createActionManager} from './action-manager'
// Re-export everything
export {default as actions, isDungeonDeckComplete} from './actions'
export {CardTargets, CardTypes, createCard, getCardRewards, getRandomCards} from './cards'
export {canPlay, conditionsAreValid, default as conditions} from './conditions'
export {default as createDungeon, generateGraph, generatePaths, MapNodeTypes, nodeTypeToName} from './dungeon'
export {createMonster, Monster} from './monster'
// Re-export types
export type {Game} from './new-game'
export {default as createNewGame} from './new-game'
export {default as powers} from './powers'
export {CampfireRoom, MonsterRoom, RoomTypes, StartRoom} from './rooms'
export * from './utils-state'
