/**
 * Dungeon Deck System
 *
 * A CYOA-style alternative to the traditional map navigation.
 * Instead of clicking nodes on a map, players are dealt "room cards"
 * and choose their path through random selection.
 */

import type {DungeonDeck, Room, RoomCard, RoomType} from '@/types'
import {shuffle, uuid} from '@/utils'
import {CampfireRoom} from './rooms'

// Room factories will be set by content module (same pattern as dungeon.ts)
let monsters: Record<string, () => Room> = {}
let elites: Record<string, () => Room> = {}
let bosses: Record<string, () => Room> = {}

export function setDungeonDeckRooms(
	newMonsters: Record<string, () => Room>,
	newElites: Record<string, () => Room>,
	newBosses: Record<string, () => Room>,
): void {
	monsters = newMonsters
	elites = newElites
	bosses = newBosses
}

/** Room card templates - the "deck" of possible encounters */
const ROOM_CARD_TEMPLATES: Omit<RoomCard, 'id' | 'room'>[] = [
	// Monsters (common)
	{type: 'monster', name: 'Dark Encounter', description: 'A shadowy figure blocks your path.', icon: '💀'},
	{type: 'monster', name: 'Ambush', description: 'Something lurks in the darkness ahead.', icon: '💀'},
	{type: 'monster', name: 'Hostile Territory', description: 'You sense danger in this direction.', icon: '💀'},
	{type: 'monster', name: 'The Hunt', description: 'Predators await the unwary.', icon: '💀'},
	{type: 'monster', name: 'Corrupted Path', description: 'Twisted creatures guard this route.', icon: '💀'},
	{type: 'monster', name: 'Echoing Threat', description: 'Growls echo from the shadows.', icon: '💀'},

	// Campfires (uncommon)
	{type: 'campfire', name: 'Flickering Light', description: 'A warm glow promises respite.', icon: '🏕️'},
	{type: 'campfire', name: 'Safe Haven', description: 'A moment to catch your breath.', icon: '🏕️'},
	{type: 'campfire', name: 'Sanctuary', description: 'Rest and recover your strength.', icon: '🏕️'},

	// Elites (rare)
	{type: 'elite', name: 'Powerful Foe', description: 'A formidable enemy guards great treasure.', icon: '👹'},
	{type: 'elite', name: "Champion's Challenge", description: 'Only the strong survive this path.', icon: '👹'},
]

/** Distribution of room types in a standard dungeon deck */
const DEFAULT_DECK_COMPOSITION = {
	monster: 8,
	campfire: 3,
	elite: 2,
}

/**
 * Creates a new dungeon deck with the standard composition
 */
export function createDungeonDeck(totalFloors = 12): DungeonDeck {
	const drawPile = buildDeck(DEFAULT_DECK_COMPOSITION)

	return {
		drawPile: shuffle(drawPile),
		discardPile: [],
		currentChoices: [],
		selectedRoom: null,
		floor: 0,
		totalFloors,
		bossRevealed: false,
	}
}

/**
 * Builds a deck of room cards based on composition
 */
function buildDeck(composition: Record<string, number>): RoomCard[] {
	const deck: RoomCard[] = []

	for (const [type, count] of Object.entries(composition)) {
		const templates = ROOM_CARD_TEMPLATES.filter((t) => t.type === type)
		for (let i = 0; i < count; i++) {
			const template = templates[i % templates.length]
			deck.push({
				...template,
				id: uuid(),
			})
		}
	}

	return deck
}

/**
 * Draws room cards for the player to choose from
 * Returns 2-4 cards depending on what's available
 */
export function drawRoomChoices(deck: DungeonDeck): DungeonDeck {
	// If near the end, reveal boss
	if (deck.floor >= deck.totalFloors - 1 && !deck.bossRevealed) {
		return revealBoss(deck)
	}

	// Determine how many choices (2-4)
	const maxChoices = Math.min(4, deck.drawPile.length)
	const numChoices = Math.max(2, Math.floor(Math.random() * 3) + 2) // 2-4
	const actualChoices = Math.min(numChoices, maxChoices)

	// If draw pile is too small, shuffle discard back in
	if (deck.drawPile.length < actualChoices) {
		deck = reshuffleDeck(deck)
	}

	// Draw cards
	const choices = deck.drawPile.slice(0, actualChoices)
	const remainingDraw = deck.drawPile.slice(actualChoices)

	return {
		...deck,
		currentChoices: choices,
		drawPile: remainingDraw,
		selectedRoom: null,
	}
}

/**
 * Reshuffles the discard pile back into the draw pile
 */
function reshuffleDeck(deck: DungeonDeck): DungeonDeck {
	return {
		...deck,
		drawPile: shuffle([...deck.drawPile, ...deck.discardPile]),
		discardPile: [],
	}
}

/**
 * Reveals the boss as the only choice
 */
function revealBoss(deck: DungeonDeck): DungeonDeck {
	const bossCard: RoomCard = {
		id: uuid(),
		type: 'boss',
		name: 'The Final Challenge',
		description: "Your journey ends here. Face the dungeon's master.",
		icon: '🌋',
	}

	return {
		...deck,
		currentChoices: [bossCard],
		bossRevealed: true,
	}
}

/**
 * Selects a room card and generates its room data
 */
export function selectRoomCard(deck: DungeonDeck, cardId: string): DungeonDeck {
	const selectedCard = deck.currentChoices.find((c) => c.id === cardId)
	if (!selectedCard) return deck

	// Generate the actual room for this card
	const room = generateRoom(selectedCard.type)
	const cardWithRoom: RoomCard = {...selectedCard, room}

	// Move unselected cards to discard
	const unselected = deck.currentChoices.filter((c) => c.id !== cardId)

	return {
		...deck,
		currentChoices: [],
		discardPile: [...deck.discardPile, ...unselected],
		selectedRoom: cardWithRoom,
		floor: deck.floor + 1,
	}
}

/**
 * Generates a room based on type
 */
function generateRoom(type: RoomType): Room {
	const pickRandom = <T>(obj: Record<string, T>): T => {
		const keys = Object.keys(obj)
		return obj[shuffle(keys)[0]]
	}

	switch (type) {
		case 'campfire':
			return CampfireRoom()
		case 'monster':
			return pickRandom(monsters)()
		case 'elite':
			return pickRandom(elites)()
		case 'boss':
			return pickRandom(bosses)()
		default:
			return pickRandom(monsters)()
	}
}

/**
 * Clears the selected room after it's been completed
 */
export function clearSelectedRoom(deck: DungeonDeck): DungeonDeck {
	return {
		...deck,
		selectedRoom: null,
	}
}

/**
 * Gets the current room from the dungeon deck
 */
export function getCurrentRoom(deck: DungeonDeck): Room | null {
	return deck.selectedRoom?.room ?? null
}

/**
 * Checks if the dungeon is complete (boss defeated)
 */
export function isDungeonDeckComplete(deck: DungeonDeck): boolean {
	return deck.bossRevealed && deck.selectedRoom === null && deck.floor > deck.totalFloors
}
