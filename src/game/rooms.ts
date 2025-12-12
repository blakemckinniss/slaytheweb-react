import type {Monster, Room, RoomType} from '@/types'

export const RoomTypes = {
	start: 'start',
	campfire: 'campfire',
	monster: 'monster',
	elite: 'elite',
	boss: 'boss',
} as const

/**
 * This is usually where you start. The first node on the map.
 */
export function StartRoom(): Room {
	return {
		type: 'start' as RoomType,
	}
}

/**
 * A campfire gives our hero the opportunity to rest, remove or upgrade a card.
 */
export function CampfireRoom(): Room {
	return {
		type: 'campfire' as RoomType,
	}
}

/**
 * A monster room contains one or more monsters to fight.
 */
export function MonsterRoom(...monsters: Monster[]): Room {
	return {
		type: 'monster' as RoomType,
		monsters,
	}
}
