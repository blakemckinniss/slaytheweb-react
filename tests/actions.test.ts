import {beforeEach, describe, expect, test} from 'vitest'
import {createTestDungeon} from '@/content/dungeons.js'
import actions from '@/game/actions.js'
import {CardTargets, createCard} from '@/game/cards.js'
import {canPlay} from '@/game/conditions.js'
import {Monster} from '@/game/monster.js'
import {MonsterRoom} from '@/game/rooms.js'
import {getCurrRoom, getRoomTargets, isCurrRoomCompleted} from '@/game/utils-state.js'
import type {Card, Monster as MonsterType, State} from '@/types'

const a = actions

describe('Actions', () => {
	let context: {state: State}

	// Each test gets a fresh game state with a dungeon set up.
	beforeEach(() => {
		let state = a.createNewState()
		state = a.setDungeon(state, createTestDungeon())
		state.dungeon!.y = 1
		context = {state}
	})

	test('new game state is ok', () => {
		const {state} = context
		expect(state.dungeon!.graph.length > 0).toBe(true) // 'we have a dungeon'
		// Extract properties without dungeon/createdAt/endedAt for comparison
		const {dungeon: _d, createdAt: _c, endedAt: _e, ...stateWithoutDungeon} = state
		expect(stateWithoutDungeon).toEqual({
			won: false,
			turn: 1,
			deck: [],
			drawPile: [],
			hand: [],
			discardPile: [],
			exhaustPile: [],
			player: {
				maxEnergy: 3,
				currentEnergy: 3,
				maxHealth: 72,
				currentHealth: 72,
				block: 0,
				powers: {},
			},
			didCheat: false,
		})
	})

	test('drawing a starter deck adds it to the draw pile', () => {
		const {state} = context
		expect(state.drawPile.length).toBe(0)
		const state2 = a.addStarterDeck(state)
		expect(state2.drawPile.length).toBe(10)
	})

	test('starter deck is shuffled', () => {
		const {state} = context
		const getNames = (arr: Card[]) => arr.map((card: Card) => card.name)
		const newState = a.addStarterDeck(state)

		// Check drawPile is not in the same order as deck
		expect(getNames(newState.deck)).not.toEqual(getNames(newState.drawPile))
	})

	test('can add a card to hand', () => {
		let {state} = context
		const strike = createCard('Strike')
		state = a.addCardToHand(state, {card: strike})
		expect(state.hand.length).toBe(1)
		expect(state.hand[0].id).toBe(strike.id)
		expect(strike.damage).toBe(6)
	})

	test('can upgrade a card', () => {
		const strike = createCard('Strike', true)
		expect(strike.damage).toBe(9) // 'can upgrade card'
	})

	test('can draw cards from drawPile to hand', () => {
		const {state} = context
		const state2 = a.addStarterDeck(state)
		expect(state2.hand.length).toBe(0) // 'hand is empty to start with'
		const state3 = a.drawCards(state2)
		expect(state3.hand.length).toBe(5) // 'cards have been added to the hand'
		expect(state3.drawPile.length).toBe(5) // 'cards have been removed from deck'
	})

	test('recycling the discard pile is shuffled', () => {
		const getIds = (arr: Card[]) => arr.map((card: Card) => card.id)
		let {state} = context
		state = a.addStarterDeck(state)
		state = a.drawCards(state)
		let thirdDraw = a.endTurn(state)
		thirdDraw = a.endTurn(thirdDraw)
		expect(getIds(state.hand)).not.toEqual(getIds(thirdDraw.hand)) // 'order is maintained'
	})

	test('getTargets utility works', () => {
		const {state} = context
		let room = getCurrRoom(state)
		expect(getRoomTargets(state, 'enemy0')[0]).toEqual(room.monsters![0])
		state.dungeon!.y = 2
		room = getCurrRoom(state)
		expect(getRoomTargets(state, 'enemy1')[0]).toEqual(room.monsters![1])
		expect(() => getRoomTargets(state, 'doesntexist')).toThrow()
		expect(getRoomTargets(state, 'player')[0]).toEqual(state.player)
		expect(getRoomTargets(state, 'player0')[0]).toEqual(state.player)
	})

	test('can manipulate player hp', () => {
		const {state} = context
		expect(state.player.currentHealth).toBe(72)
		const state2 = a.removeHealth(state, {target: 'player', amount: 10})
		expect(state2.player.currentHealth).toBe(62) // 'can remove hp'
		expect(state.player.currentHealth).toBe(72) // 'immutable'
		const state3 = a.addHealth(state2, {target: 'player', amount: 20})
		expect(state3.player.currentHealth).toBe(72) // 'cant go above maxhealth'
		expect(state2.player.currentHealth).toBe(62) // 'immutable'
		expect(state.player.currentHealth).toBe(72) // 'immutable'
	})

	test('can manipulate monster hp', () => {
		const {state} = context
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42) // 'og heath is ok'

		const state2 = a.removeHealth(state, {target: 'enemy0', amount: 10})
		expect(getRoomTargets(state2, 'enemy0')[0].currentHealth).toBe(32) // 'can remove hp'
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42) // 'immutable'

		const state3 = a.removeHealth(state2, {target: 'enemy0', amount: 10})
		expect(getRoomTargets(state3, 'enemy0')[0].currentHealth).toBe(22) // 'can remove hp'
		expect(getRoomTargets(state2, 'enemy0')[0].currentHealth).toBe(32) // 'immutable'
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42) // 'immutable'
	})

	test('can not play a card without enough energy', () => {
		const {state} = context
		const card = createCard('Strike')
		expect(state.player.currentEnergy).toBe(3)
		state.player.currentEnergy = 0
		expect(() => a.playCard(state, {card})).toThrow()
	})

	test('initial rooms monster hp is STILL as expected', () => {
		const {state} = context
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42)
		expect(state.dungeon!.graph[1]![0]!.room!.monsters![0]!.currentHealth).toBe(42) // 'this is the same'
	})

	test('can play a strike card from hand and see the effects on state', () => {
		const {state} = context
		const originalHealth = getRoomTargets(state, 'enemy0')[0].currentHealth
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(originalHealth)
		const card = createCard('Strike')
		const state2 = a.playCard(state, {target: 'enemy0', card})
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(originalHealth)
		expect(getRoomTargets(state2, 'enemy0')[0].currentHealth).toBe(originalHealth - card.damage!)
	})

	test('weak makes you deal 25% less damage', () => {
		const {state} = context
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42)
		const card = createCard('Strike')
		let nextState = a.playCard(state, {target: 'enemy0', card})
		expect(getRoomTargets(nextState, 'enemy0')[0].currentHealth).toBe(36)
		expect(getRoomTargets(nextState, 'player')[0].powers.weak).toBe(0 || undefined)
		nextState = a.setPower(nextState, {target: 'player', power: 'weak', amount: 1})
		expect(nextState.player.powers.weak).toBe(1)
		nextState = a.playCard(nextState, {target: 'enemy0', card})
		expect(getRoomTargets(nextState, 'enemy0')[0].currentHealth).toBe(32) // 'weak is rounded down. 25% of 6 is 4.5, so we deal 4 damage'
	})

	test('weak makes a monster deal 25% less damage', () => {
		const {state} = context
		expect(getRoomTargets(state, 'player')[0].currentHealth).toBe(72)

		expect((getRoomTargets(state, 'enemy0')[0] as MonsterType).intents[1]).toEqual({damage: 10}) // 'second turn monster will deal 10 damage'

		let nextState = a.endTurn(state)
		nextState = a.setPower(nextState, {target: 'enemy0', power: 'weak', amount: 1})
		expect(getRoomTargets(nextState, 'enemy0')[0].powers.weak).toBe(1)

		const finalTurn = a.endTurn(nextState)
		expect(getRoomTargets(finalTurn, 'player')[0].currentHealth).toBe(65)
	})

	test('block on enemy actually blocks damage', () => {
		const {state} = context
		const card = createCard('Strike')

		getRoomTargets(state, 'enemy0')[0].block = 10
		getRoomTargets(state, 'enemy0')[0].currentHealth = 12
		expect(card.damage).toBe(6)

		const state2 = a.playCard(state, {target: 'enemy0', card})
		expect(getRoomTargets(state2, 'enemy0')[0].block).toBe(10 - 6) // 'block was reduced'
		expect(getRoomTargets(state2, 'enemy0')[0].currentHealth).toBe(12) // 'so hp wasnt removed'
	})

	test('block on player actually blocks damage', () => {
		const {state} = context
		expect(state.player.block).toBe(0)

		const state2 = a.playCard(state, {card: createCard('Defend')})
		expect(state2.player.block).toBe(5)

		const state3 = a.endTurn(state2)
		expect(getRoomTargets(state3, 'player')[0].block).toBe(0) // 'block was reduced'
		expect(getRoomTargets(state3, 'player')[0].currentHealth).toBe(72) // 'so hp was not reduced'
	})

	test('can play a defend card from hand and see the effects on state', () => {
		const {state} = context
		expect(state.player.block).toBe(0)
		const card = createCard('Defend')
		const state2 = a.playCard(state, {card})
		expect(state2.player.block).toBe(5)
		const state3 = a.playCard(state2, {card})
		expect(state3.player.block).toBe(10)
	})

	test('when monster reaches 0 hp, you win!', () => {
		const {state} = context
		expect(isCurrRoomCompleted(state)).toBe(false)
		const newState = a.removeHealth(state, {target: 'enemy0', amount: 42})
		expect(isCurrRoomCompleted(newState)).toBe(true)
	})

	test('can discard a single card from hand', () => {
		const {state} = context
		const state2 = a.addStarterDeck(state)
		const state3 = a.drawCards(state2)
		expect(state3.hand.length).toBe(5)
		expect(state3.discardPile.length).toBe(0)
		const cardToDiscard = state3.hand[0]
		const state4 = a.discardCard(state3, {card: cardToDiscard})
		expect(state4.hand.length).toBe(4)
		expect(state4.discardPile.length).toBe(1)
	})

	test('can discard the entire hand', () => {
		const {state} = context
		const state2 = a.addStarterDeck(state)
		const state3 = a.drawCards(state2)
		expect(state3.hand.length).toBe(5)
		expect(state3.discardPile.length).toBe(0)
		const state4 = a.discardHand(state3)
		expect(state4.hand.length).toBe(0)
		expect(state4.discardPile.length).toBe(5)
	})

	test('we can end an encounter with reshuffle and draw', () => {
		const {state} = context
		const state2 = a.addStarterDeck(state)
		const state3 = a.drawCards(state2)
		const state4 = a.discardHand(state3)
		expect(state4.discardPile.length).toBe(5)
		const state5 = a.endEncounter(state4)
		expect(state5.hand.length).toBe(5)
		expect(state5.discardPile.length).toBe(0)
	})

	test('ending a turn draws a new hand and recycles discard pile', () => {
		let {state} = context

		state = a.addStarterDeck(state)
		expect(state.drawPile.length).toBe(10)
		expect(state.hand.length).toBe(0)
		expect(state.discardPile.length).toBe(0)

		state = a.drawCards(state)
		expect(state.drawPile.length).toBe(5)
		expect(state.hand.length).toBe(5)
		expect(state.discardPile.length).toBe(0)

		state = a.endTurn(state)
		expect(state.drawPile.length).toBe(0)
		expect(state.hand.length).toBe(5)
		expect(state.discardPile.length).toBe(5)

		// now there is nothing in draw pile, so it should recycle discard pile.
		state = a.endTurn(state)
		expect(state.drawPile.length).toBe(5)
		expect(state.hand.length).toBe(5)
		expect(state.discardPile.length).toBe(0)
	})

	test('ending a turn refreshes energy', () => {
		const {state} = context
		expect(state.player.currentEnergy).toBe(3)
		const card = createCard('Defend')
		const state2 = a.playCard(state, {card})
		expect(state2.player.currentEnergy).toBe(2)
		const state3 = a.playCard(state2, {card})
		expect(state3.player.currentEnergy).toBe(1)
		const newTurn = a.endTurn(state3)
		expect(newTurn.player.currentEnergy).toBe(3)
	})

	test("ending a turn removes player's block", () => {
		const {state} = context
		expect(state.player.block).toBe(0)
		const card = createCard('Defend')
		const state2 = a.playCard(state, {card})
		expect(state2.player.block).toBe(5)
		const state3 = a.playCard(state2, {card})
		expect(state3.player.block).toBe(10)
		const newTurn = a.endTurn(state3)
		expect(newTurn.player.block).toBe(0)
	})

	test('Vulnerable targets take 50% more damage', () => {
		let {state} = context
		const bashCard = createCard('Bash')
		const strikeCard = createCard('Strike')
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42) // 'initial hp'
		state = a.playCard(state, {target: 'enemy0', card: bashCard})
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(34)
		state = a.playCard(state, {target: 'enemy0', card: strikeCard})
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(25) // 'deals 50% more damage'
	})

	test('Vulnerable damage is rounded down', () => {
		const {state} = context
		const strike = createCard('Strike')
		strike.damage = 9
		getRoomTargets(state, 'enemy0')[0].powers.vulnerable = 1
		const state2 = a.playCard(state, {target: 'enemy0', card: strike})
		expect(getRoomTargets(state2, 'enemy0')[0].currentHealth).toBe(42 - 13)
	})

	test('Vulnerable power stacks', () => {
		let {state} = context
		const card = createCard('Bash')
		state.player.currentEnergy = 999
		state = a.playCard(state, {target: 'enemy0', card})
		expect(getRoomTargets(state, 'enemy0')[0].powers.vulnerable).toBe(card.powers!.vulnerable)
		state = a.playCard(state, {target: 'enemy0', card})
		expect(getRoomTargets(state, 'enemy0')[0].powers.vulnerable).toBe(card.powers!.vulnerable! * 2)
	})

	test('Regen power stacks', () => {
		let {state} = context
		const card = createCard('Flourish')
		state.player.currentEnergy = 999
		state = a.playCard(state, {target: 'player', card})
		expect(state.player.powers.regen).toBe(card.powers!.regen) // 'regen applied once'
		state = a.playCard(state, {target: 'player', card})
		expect(state.player.powers.regen).toBe(card.powers!.regen! * 2) // 'regen applied twice'
	})

	test('Flourish card adds a healing "regen" buff', () => {
		const {state} = context
		const flourish = createCard('Flourish')
		expect(flourish.powers!.regen).toBe(5) // 'card has regen power'
		expect(state.player.currentHealth).toBe(72)
		let state2 = a.playCard(state, {target: 'player', card: flourish})

		expect(state2.player.powers.regen).toBe(flourish.powers!.regen) // 'regen is applied to player'
		state2 = a.endTurn(state2)
		expect(state2.player.currentHealth).toBe(72) // 'it doesnt go above max hp'
		expect(state2.player.powers.regen).toBe(4) // 'stacks go down'
		const x = a.setHealth(state2, {target: 'player', amount: 10})
		expect(x.player.currentHealth).toBe(10)
		expect(state2.player.currentHealth).toBe(72)
	})

	test('target "allEnemies" works for damage as well as power', () => {
		const {state} = context
		state.dungeon!.y++
		const room = getCurrRoom(state)
		expect(room.monsters!.length).toBe(2) // 'we have two enemies'
		expect(room.monsters![0].currentHealth).toBe(24)
		expect(room.monsters![1].currentHealth).toBe(13)
		expect(room.monsters![0].powers.vulnerable && room.monsters![1].powers.vulnerable).toBeFalsy() // 'none are vulnerable'
		const card = createCard('Thunderclap')
		const nextState = a.playCard(state, {card})
		expect(getRoomTargets(nextState, 'enemy0')[0].currentHealth).toBe(24 - card.damage!)
		expect(getRoomTargets(nextState, 'enemy1')[0].currentHealth).toBe(13 - card.damage!)
		expect(getRoomTargets(nextState, 'enemy0')[0].powers.vulnerable).toBe(1)
		expect(getRoomTargets(nextState, 'enemy1')[0].powers.vulnerable).toBe(1)
	})

	test('add a reward card in the deck after winning a room', () => {
		// arrange
		let {state} = context
		state = a.addStarterDeck(state)
		state = a.drawCards(state)
		const room = MonsterRoom(Monster(), Monster({hp: 20}))
		room.monsters!.forEach((monster) => (monster.currentHealth = 0))
		const card = createCard('Strike')
		expect(state.deck.length).toBe(10)
		// act
		const newState = a.addCardToDeck(state, {card})
		// assert
		expect(newState.deck.length).toBe(11)
	})

	test('can not play card if target doesnt match', () => {
		const {state} = context
		const card = createCard('Strike')
		expect(() => {
			a.playCard(state, {card, target: 'yolo'})
		}).toThrow()
		expect(() => {
			a.playCard(state, {card, target: 'enemy1'})
		}).toThrow()
		expect(() => {
			a.playCard(state, {card, target: 'naaah'})
		}).toThrow()
		a.playCard(state, {card, target: 'player'})
	})

	test('summer of sam card gains 1 life', () => {
		const {state} = context
		const card = createCard('Summer of Sam')
		expect(card.actions!.length).toBe(2) // 'card has "actions"'
		expect(state.player.maxHealth).toBe(72)
		const state2 = a.playCard(state, {target: 'player', card})
		expect(state2.player.currentHealth).toBe(72) // 'gain 1 life'

		const test3 = a.removeHealth(state2, {target: 'player', amount: 72 / 2 + 5})
		expect(test3.player.currentHealth).toBe(31)
		const test4 = a.playCard(test3, {target: 'player', card})
		expect(test4.player.currentHealth).toBe(33) // 'gain 2 life, because hp was below 50%'
	})

	test('vulnerable is working', () => {
		const {state} = context
		state.player.powers.vulnerable = 1
		;(getRoomTargets(state, 'enemy0')[0] as MonsterType).intents = [{damage: 10}]
		const newState = a.endTurn(state)
		expect(newState.player.currentHealth).toBe(72 - 15)
	})

	test('Cleave targets all monsters', () => {
		const cleave = createCard('Cleave')
		expect(cleave.target).toBe(CardTargets.allEnemies)
	})

	test('Clash can only be played if it is the only attack', () => {
		const {state} = context
		const clash = createCard('Clash')

		// It has the right condition.
		expect(clash.conditions![0].type).toBe('onlyType')
		expect(clash.conditions![0].cardType).toBe('attack')

		expect(canPlay(state, clash)).toBe(false) // 'can not play because not in hand'

		state.hand.push(clash)
		expect(canPlay(state, clash)).toBe(true) // 'can play because in hand'

		const defend = createCard('Defend')
		state.hand.push(defend)
		expect(canPlay(state, clash)).toBe(false) // 'can not play because non-attack card in hand'
	})

	test('Succube card applies regen', () => {
		const {state} = context
		const succube = createCard('Succube')
		const newstate = actions.playCard(state, {card: succube, target: 'enemy0'})
		expect(newstate.player.powers.regen).toBe(2)
	})

	test('upgraded cards are really upgraded', () => {
		let state = a.createNewState()
		state = a.addStarterDeck(state)
		expect(state.deck[9].name).toBe('Bash')
		state = a.upgradeCard(state, {card: state.deck[9]})
		expect(state.deck[9].name).toBe('Bash+')
	})

	test.todo('playing defend on an enemy ?')
	test.todo('can apply a power to a specific monster')

	test('"Deal damage equal to block" mechanic works', () => {
		const {state} = context
		expect(state.player.currentHealth).toBe(72)
		expect(getRoomTargets(state, 'enemy0')[0].currentHealth).toBe(42)
		const state2 = a.playCard(state, {card: createCard('Defend'), target: 'player'})
		expect(state2.player.block).toBe(5)
		const state3 = a.playCard(state2, {card: createCard('Body Slam'), target: 'enemy0'})
		expect(getRoomTargets(state3, 'enemy0')[0].currentHealth).toBe(42 - 5)
	})

	test('setDeck sets a custom deck', () => {
		const {state} = context
		const cardNames = ['Strike', 'Defend', 'Bash', 'Intimidate', 'Bludgeon']

		// Set a custom deck
		const newState = a.setDeck(state, {cardNames})

		// Check deck length matches cardNames length
		expect(newState.deck.length).toBe(cardNames.length)

		// Check drawPile has same number of cards
		expect(newState.drawPile.length).toBe(cardNames.length)

		// Check all card names in the deck match what we provided
		const deckCardNames = newState.deck.map((card) => card.name)
		expect(deckCardNames.sort()).toEqual(cardNames.sort())

		// Verify drawPile contains the same cards as deck (but possibly in different order)
		const drawPileCardNames = newState.drawPile.map((card) => card.name)
		expect(drawPileCardNames.sort()).toEqual(cardNames.sort())

		// Verify the drawPile is shuffled (not in the same order as deck)
		// Note: This could occasionally fail if the shuffle happens to return the same order
		const getIds = (arr: Card[]) => arr.map((card: Card) => card.id)
		expect(getIds(newState.deck)).not.toEqual(getIds(newState.drawPile))
	})
})
