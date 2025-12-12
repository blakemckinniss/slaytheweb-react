import {beforeEach, describe, expect, test} from 'vitest'
import actions from '@/game/actions.js'
import Dungeon from '@/game/dungeon.js'
import {Monster} from '@/game/monster.js'
import {MonsterRoom} from '@/game/rooms.js'
import type {State} from '@/types'

const a = actions

describe('AI', () => {
	let context: {state: State}

	// Each test gets a fresh game state with a dungeon set up.
	// Prepare a dungeon with a test monster and set starting floor to 1.
	beforeEach(() => {
		let state = a.createNewState()
		state = a.setDungeon(state, Dungeon({width: 3, height: 1}))
		state.dungeon!.y = 1
		state.dungeon!.graph[1][0].room = MonsterRoom(Monster({intents: [{block: 7}, {damage: 10}, {damage: 10}]}))
		context = {state}
	})

	const defaultHp = 72

	const monster = (state: State) => state.dungeon!.graph[1]![0]!.room!.monsters![0]!

	test('monster cycles through intents on its turn', () => {
		let {state} = context
		expect(monster(state).intents.length).toBe(3)
		expect(monster(state).nextIntent).toBe(0)
		state = a.endTurn(state)
		expect(monster(state).nextIntent).toBe(1)
		state = a.endTurn(state)
		expect(monster(state).nextIntent).toBe(2)
		state = a.endTurn(state)
		expect(monster(state).nextIntent).toBe(0)
	})

	test('monster can do damage and gain block', () => {
		let {state} = context
		// Establish our baseline.
		expect(state.player.currentHealth).toBe(defaultHp)
		expect(monster(state).block).toBe(0)
		// And play through some turns
		state = a.endTurn(state)
		expect(monster(state).block).toBe(7)
		state = a.endTurn(state)
		expect(state.player.currentHealth).toBe(62)
		state = a.endTurn(state)
		expect(state.player.currentHealth).toBe(52)
		state = a.endTurn(state)
		expect(monster(state).block).toBe(7) // 'block doesnt stack'
	})

	test('monsters can do several things at once', () => {
		const {state} = context
		// Overwrite monster to gain block and damage in same turn.
		state.dungeon!.graph[1]![0]!.room!.monsters![0]!.intents = [{block: 5, damage: 6}]
		const nextTurn = a.endTurn(state)
		expect(nextTurn.player.currentHealth).toBe(defaultHp - 6)
		expect(monster(nextTurn).block).toBe(5)
	})

	test('monster can apply vulnerable and weak', () => {
		let {state} = context

		// Overwrite monster to deal vulnerable every turn.
		const testMonster = Monster({intents: [{vulnerable: 2}]})
		state.dungeon!.graph[1]![0]!.room!.monsters![0]! = testMonster

		state = a.endTurn(state)
		expect(state.player.powers.vulnerable).toBe(2)
		state = a.endTurn(state)
		expect(state.player.powers.vulnerable).toBe(4)
		state = a.endTurn(state)
		expect(state.player.powers.vulnerable).toBe(6)
	})

	test('two monsters both do damage in same turn', () => {
		const {state} = context
		const intents = [{damage: 10}]
		state.dungeon!.graph[1][0].room = MonsterRoom(Monster({intents}), Monster({intents}))
		expect(state.player.currentHealth).toBe(defaultHp)
		const nextState = a.endTurn(state)
		expect(nextState.player.currentHealth).toBe(52)
	})

	test('dead monsters dont play', () => {
		let {state} = context
		expect(state.player.currentHealth).toBe(defaultHp)
		state = a.endTurn(state)
		expect(monster(state).block).toBe(7)
		state = a.endTurn(state)
		expect(state.player.currentHealth).toBe(62)
		state = a.setHealth(state, {target: 'enemy0', amount: 0})
		state = a.endTurn(state)
		expect(state.player.currentHealth).toBe(62) // 'monster is dead so nothing happened'
	})

	test('when multiple monsters attack in same turn, player block is removed between each', () => {
		const {state} = context
		state.dungeon!.graph[1]![0]!.room!.monsters = [
			Monster({intents: [{damage: 8}]}),
			Monster({intents: [{damage: 6}]}),
			Monster({intents: [{damage: 4}]}),
		]
		expect(state.player.currentHealth).toBe(72)
		state.player.block = 5
		const next = a.endTurn(state)
		expect(next.player.currentHealth).toBe(72 + 5 - (8 + 6 + 4))
	})
})
