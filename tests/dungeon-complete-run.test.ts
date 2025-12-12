import {describe, expect, test} from 'vitest'
import {createTestDungeon} from '@/content/dungeons.js'
import actions from '@/game/actions.js'
import {getCurrRoom, isCurrRoomCompleted, isDungeonCompleted} from '@/game/utils-state.js'

const a = actions

describe('Dungeon Complete Run', () => {
	test('can complete entire dungeon from start to finish', () => {
		let state = a.createNewState()
		const dungeon = createTestDungeon()
		state = a.setDungeon(state, dungeon)
		state = a.addStarterDeck(state)
		state = a.iddqd(state)
		state = a.drawCards(state)

		expect(state.dungeon!.y).toBe(0)
		expect(state.dungeon!.x).toBe(0)

		const totalFloors = dungeon.graph.length

		for (let floorIndex = 1; floorIndex < totalFloors; floorIndex++) {
			state = a.move(state, {move: {x: 0, y: floorIndex}})
			expect(state.dungeon!.y).toBe(floorIndex)

			const room = getCurrRoom(state)

			if (room.type === 'monster') {
				expect(room.monsters!.length > 0).toBe(true)

				let turnCount = 0
				const maxTurns = 100

				while (!isCurrRoomCompleted(state) && turnCount < maxTurns) {
					while (state.hand.length > 0 && state.player.currentEnergy > 0) {
						const card = state.hand.find((c) => c.energy <= state.player.currentEnergy)
						if (!card) break

						const currentRoom = getCurrRoom(state)
						const aliveMonsterIndex = currentRoom.monsters!.findIndex((m) => m.currentHealth > 0)
						if (aliveMonsterIndex === -1) break

						const target = card.target === 'player' ? 'player' : `enemy${aliveMonsterIndex}`
						state = a.playCard(state, {card, target})
					}

					state = a.endTurn(state)
					turnCount++

					if (state.player.currentHealth <= 0) {
						throw new Error(`Player died on floor ${floorIndex} after ${turnCount} turns`)
					}
				}

				expect(isCurrRoomCompleted(state)).toBe(true)
				expect(turnCount < maxTurns).toBe(true)

				const currentRoom = getCurrRoom(state)
				const deadMonsters = currentRoom.monsters!.filter((m) => m.currentHealth <= 0)
				expect(deadMonsters.length).toBe(currentRoom.monsters!.length)
			}
		}

		expect(isDungeonCompleted(state)).toBe(true)
		expect(state.dungeon!.y).toBe(totalFloors - 1)
		expect(state.dungeon!.paths.length > 0).toBe(true)
		expect(state.player.currentHealth > 0).toBe(true)
	})

	test('validates path integrity at boss room', () => {
		let state = a.createNewState()
		const dungeon = createTestDungeon()
		state = a.setDungeon(state, dungeon)
		state = a.addStarterDeck(state)
		state = a.drawCards(state)

		const bossFloorIndex = dungeon.graph.length - 1

		for (let y = 1; y < dungeon.graph.length; y++) {
			state = a.move(state, {move: {x: 0, y}})
			const room = getCurrRoom(state)

			if (room.type === 'monster') {
				room.monsters!.forEach((_monster, idx) => {
					state = a.setHealth(state, {target: `enemy${idx}`, amount: 0})
				})
			}

			if (y === bossFloorIndex) {
				const bossNode = state.dungeon!.graph[bossFloorIndex][0]
				expect(bossNode.edges.length).toBe(0)
				expect(state.dungeon!.paths.length > 0).toBe(true)
				expect(Array.isArray(state.dungeon!.paths)).toBe(true)
				state.dungeon!.paths.forEach((path, _idx) => {
					expect(Array.isArray(path)).toBe(true) // `path ${idx} should be an array`
				})
			}
		}

		expect(isDungeonCompleted(state)).toBe(true)
	})
})
