import type {Dungeon, MapNode, Monster, Player, Room, State} from '@/types'
import {CardTargets} from '@/types'

/**
 * A bunch of utilities specific to the game state object.
 */

/**
 * Returns the percentage of player health remaining.
 */
export function getPlayerHealthPercentage(state: State): number {
	return (state.player.currentHealth / state.player.maxHealth) * 100
}

/**
 * Returns the node you are currently on.
 */
export function getCurrentNode(dungeon: Dungeon): MapNode {
	return dungeon.graph[dungeon.y][dungeon.x]
}

/**
 * Returns the current dungeon room from the y/x props
 * Supports both legacy dungeon and new dungeonDeck systems.
 */
export function getCurrRoom(state: State): Room {
	// Try dungeonDeck first (new CYOA system)
	if (state.dungeonDeck?.selectedRoom?.room) {
		return state.dungeonDeck.selectedRoom.room
	}
	// Fall back to legacy dungeon
	if (!state.dungeon) throw new Error('No dungeon or dungeonDeck in state')
	const node = getCurrentNode(state.dungeon)
	if (!node.room) throw new Error('This node has no room')
	return node.room
}

/**
 * Returns a list of "targets" (player or monsters) in the current room.
 */
export function getRoomTargets(state: State, targetQuery: string): (Monster | Player)[] {
	if (!targetQuery || typeof targetQuery !== 'string') throw new Error('Bad query string')

	// Player
	if (targetQuery.includes(CardTargets.player)) return [state.player]

	// All enemies
	if (targetQuery === CardTargets.allEnemies) {
		const room = getCurrRoom(state)
		return room.monsters ?? []
	}

	// Single enemy
	if (targetQuery.startsWith(CardTargets.enemy)) {
		const index = Number(targetQuery.split('enemy')[1])
		const room = getCurrRoom(state)
		const monster = room.monsters?.[index]
		if (monster) return [monster]
	}

	if (!state.dungeon) throw new Error('No dungeon in state')
	throw new Error(`Could not find target "${targetQuery}" on ${state.dungeon.y}/${state.dungeon.x}`)
}

/**
 * Returns true if the card has a valid target
 */
export function cardHasValidTarget(cardTarget: string, targetQuery: string): boolean {
	return (
		(cardTarget === 'player' && targetQuery.includes('player')) ||
		(cardTarget === 'enemy' && targetQuery.includes('enemy')) ||
		(cardTarget === 'allEnemies' && targetQuery.includes('enemy'))
	)
}

/**
 * Get target string from DOM element
 */
export function getTargetStringFromElement(el: HTMLElement): string {
	const parent = el.parentNode as HTMLElement
	const targetIndex = Array.from(parent.children).indexOf(el)
	return (el.dataset.type ?? '') + targetIndex
}

/**
 * Returns true if the room has been cleared.
 */
export function isRoomCompleted(room: Room): boolean {
	// Combat rooms (monster, elite, boss) - all monsters must be dead
	if (room.type === 'monster' || room.type === 'elite' || room.type === 'boss') {
		const deadMonsters = room.monsters?.filter((m) => m.currentHealth < 1) ?? []
		return deadMonsters.length === (room.monsters?.length ?? 0)
	}
	if (room.type === 'campfire') {
		return room.choice === 'rest' || Boolean(room.reward)
	}
	if (room.type === 'start') {
		return true
	}
	throw new Error(`Could not check if room has been completed: "${room.type}"`)
}

/**
 * Check if the current room in a game has been cleared.
 */
export function isCurrRoomCompleted(state: State): boolean {
	const room = getCurrRoom(state)
	return isRoomCompleted(room)
}

/**
 * Checks if the whole dungeon has been completed.
 * A dungeon is complete when the boss room (final floor) has been cleared.
 */
export function isDungeonCompleted(state: State): boolean {
	if (!state.dungeon) return false
	const lastFloor = state.dungeon.graph[state.dungeon.graph.length - 1]
	const bossNode = lastFloor[0] // Boss floor only has one node
	return bossNode.room ? isRoomCompleted(bossNode.room) : false
}
