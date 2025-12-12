import createDungeon from '@/game/dungeon'
import {createMonster} from '@/game/monster'
import {MonsterRoom} from '@/game/rooms'
import type {Dungeon} from '@/types'

export const createDefaultDungeon = (): Dungeon => {
	return createDungeon({
		width: 6,
		height: 10,
		minRooms: 3,
		maxRooms: 4,
		customPaths: '0235',
	})
}

// This is the dungeon used in tests. Don't change it without running tests.
export const createTestDungeon = (): Dungeon => {
	const dungeon = createDungeon({width: 1, height: 3})
	const intents = [{block: 7}, {damage: 10}, {damage: 8}, {}, {damage: 14}]
	// Add monster rooms on the first three nodes
	dungeon.graph[1][0].room = MonsterRoom(createMonster({hp: 42, intents}))
	dungeon.graph[2][0].room = MonsterRoom(createMonster({hp: 24, intents}), createMonster({hp: 13, intents}))
	dungeon.graph[3][0].room = MonsterRoom(createMonster({hp: 42, intents}))
	return dungeon
}
