import {describe, expect, test} from 'vitest'
import {createCard} from '@/game/cards.js'
import createNewGame from '@/game/new-game.js'

// We don't want to test too much here,
// since tests/actions.js has most of it.

describe('Game', () => {
	test('it all', () => {
		const game = createNewGame()
		expect(game.state.player.currentHealth).toBe(72)
		// can add a card
		const strike = createCard('Strike')
		game.enqueue({type: 'addCardToHand', card: strike})
		expect(game.future.list.length).toBe(1)
		expect(game.past.list.length).toBe(0)
		game.dequeue()
		expect(game.future.list.length).toBe(0)
		expect(game.past.list.length).toBe(1)
		expect(game.state.hand.length).toBe(6)
		expect(game.state.hand[game.state.hand.length - 1].name).toBe(strike.name)
		// we can undo
		game.undo()
		expect(game.state.hand.length).toBe(5)
		// and draw cards again
		game.enqueue({type: 'drawCards'})
		game.dequeue()
		expect(game.state.hand.length).toBe(10)
	})

	test('game also contains actions', () => {
		const game = createNewGame()
		game.enqueue({type: 'discardHand'})
		game.dequeue()
		game.state = game.actions.drawCards(game.state)
		expect(game.state.hand.length).toBe(5)
	})

	test('game has a createdAt timestamp', () => {
		const game = createNewGame()
		expect(typeof game.state.createdAt).toBe('number')
		expect(game.state.endedAt).toBeFalsy()
	})

	test('game has a endedAt timestamp if you are dead', () => {
		const game = createNewGame()
		expect(game.state.player.currentHealth).toBe(72)
		game.state = game.actions.removeHealth(game.state, {amount: 72, target: 'player'})
		expect(game.state.player.currentHealth).toBe(0)
		expect(game.state.endedAt).toBeTruthy()
	})
})
