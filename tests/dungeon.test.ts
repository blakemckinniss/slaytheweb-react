import {describe, expect, test} from 'vitest'
import {createTestDungeon} from '@/content/dungeons.js'
import actions from '@/game/actions.js'
import Dungeon from '@/game/dungeon.js'
import {Monster} from '@/game/monster.js'
import {MonsterRoom} from '@/game/rooms.js'
import {getCurrRoom, isCurrRoomCompleted, isDungeonCompleted} from '@/game/utils-state.js'

const a = actions

describe('Dungeon', () => {
	test('can create rooms with many monsters', () => {
		const room = MonsterRoom(Monster(), Monster())
		expect(room.monsters!.length).toBe(2)
	})

	test('can create a dungeon', () => {
		const d = Dungeon({height: 5, width: 1})
		expect(d.graph.length).toBe(5 + 2) // +2 because start+end
	})

	test('can set a dungeon', () => {
		const dungeon = Dungeon()
		let state = a.createNewState()
		state = a.setDungeon(state, dungeon)
		expect(state.dungeon!.id).toEqual(dungeon.id) // 'setting dungeon works'
	})

	test('we know when a monster room is won', () => {
		let state = a.createNewState()
		state = a.setDungeon(state, createTestDungeon())
		state.dungeon!.y = 1
		expect(isCurrRoomCompleted(state)).toBe(false)
		getCurrRoom(state).monsters![0].currentHealth = 0
		expect(isCurrRoomCompleted(state)).toBe(true)
	})

	test('we know when a monster room with many monsters is completed', () => {
		let state = a.createNewState()
		state = a.setDungeon(state, Dungeon({height: 1, width: 1}))
		state.dungeon!.graph[1][0]!.room = MonsterRoom(Monster(), Monster())
		state.dungeon!.y = 1
		expect(isCurrRoomCompleted(state)).toBe(false)
		expect(isDungeonCompleted(state)).toBe(false)
		getCurrRoom(state).monsters![0].currentHealth = 0
		expect(isCurrRoomCompleted(state)).toBe(false) // 'one more to kill'
		getCurrRoom(state).monsters![1].currentHealth = 0
		expect(isCurrRoomCompleted(state)).toBe(true)
	})

	test.todo('we know when a campfire has been used')

	test('we can navigate a dungeon', () => {
		let state = a.createNewState()
		state = a.setDungeon(state, Dungeon())
		expect(state.dungeon!.x).toBe(0)
		expect(state.dungeon!.y).toBe(0)
		// Go through the next room.
		const nextState = a.move(state, {move: {x: 0, y: 1}})
		expect(nextState.dungeon!.x).toBe(0)
		expect(nextState.dungeon!.y).toBe(1)
	})

	test('paths persist independently of graph mutations', () => {
		const dungeon = Dungeon({height: 3, width: 3})

		// Store original path data
		const originalPathCount = dungeon.paths.length
		const originalFirstPath = JSON.stringify(dungeon.paths[0])

		// Mutate navigation state
		dungeon.y = 2
		dungeon.graph[1][0].didVisit = true
		dungeon.graph[2][0].didVisit = true

		// Paths remain unchanged
		expect(dungeon.paths.length).toBe(originalPathCount) // 'path count unchanged'
		expect(JSON.stringify(dungeon.paths[0])).toBe(originalFirstPath) // 'path data unchanged'
	})
})
