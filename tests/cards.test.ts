import {describe, expect, test} from 'vitest'
import {cards} from '@/content/cards.js'
import {createCard} from '@/game/cards.js'

describe('Cards', () => {
	test('can create an attack card', () => {
		const card = createCard('Strike')
		expect(card.name).toBe('Strike')
		expect(card.type).toBe('attack')
		expect(card.target).toBe('enemy')
		expect(typeof card.damage).toBe('number')
		expect(typeof card.energy).toBe('number')
		expect(card.description).toBeTruthy()
	})

	test('can create a skill card', () => {
		const card = createCard('Defend')
		expect(card.type).toBe('skill')
		expect(card.target).toBe('player')
		expect(typeof card.block).toBe('number')
	})

	test('card name must be exact', () => {
		expect(() => createCard('Naaaah doesnt exist')).toThrow()
	})

	test('can upgrade Strike card', () => {
		const strikeplus = createCard('Strike', true)
		expect(strikeplus.damage).toBe(9)
		expect(strikeplus.upgraded).toBe(true)
		const strike = createCard('Strike')
		expect(strike.damage).toBe(6)
	})

	test('can upgrade all cards', () => {
		for (const card of cards) {
			const upgraded = createCard(card.name, true)
			expect(upgraded.upgraded).toBe(true)
			expect(upgraded.name.includes('+')).toBe(true) // upgraded.name
		}
	})

	test('card names with plus always upgrade', () => {
		expect(createCard('Succube').name).toBe('Succube')
		expect(createCard('Succube', true).name).toBe('High Succube+') // 'different upgraded name'
		expect(createCard('High Succube+', true).name).toBe('High Succube+') // 'if name contains + we always upgrade'
		expect(createCard('High Succube+', false).name).toBe('High Succube+') // 'if name contains + we always upgrade'
	})

	test('createCard handles already-upgraded card names', () => {
		// Regular cards with + suffix
		const bashPlus = createCard('Bash+')
		expect(bashPlus.upgraded).toBe(true)
		expect(bashPlus.name).toBe('Bash+')

		// Special cards with different upgrade names
		const highSuccube = createCard('High Succube+')
		expect(highSuccube.upgraded).toBe(true)
		expect(highSuccube.name).toBe('High Succube+')
	})

	test('upgrading is consistent', () => {
		// Regular upgrade path
		const card1 = createCard('Bash', true)
		const card2 = createCard('Bash+')
		const {id: _id1, ...card1WithoutId} = card1
		const {id: _id2, ...card2WithoutId} = card2
		expect(card1WithoutId).toEqual(card2WithoutId) // 'Both upgrade paths should create identical cards'

		// Special upgrade name path
		const succubePath1 = createCard('Succube', true)
		const succubePath2 = createCard('High Succube+')
		const {id: _id3, ...succube1WithoutId} = succubePath1
		const {id: _id4, ...succube2WithoutId} = succubePath2
		expect(succube1WithoutId).toEqual(succube2WithoutId) // 'Special upgrade paths should be consistent'
	})

	test('all upgraded card names follow conventions', () => {
		const specialUpgradeCards = new Set(['Succube']) // Add any cards with special upgrade names here

		for (const card of cards) {
			const upgraded = createCard(card.name, true)

			if (specialUpgradeCards.has(card.name)) {
				expect(upgraded.name.endsWith('+')).toBe(true) // `Special upgrade ${upgraded.name} should still end with +`
			} else {
				expect(upgraded.name).toBe(`${card.name}+`) // `Regular upgrade of ${card.name} should be ${card.name}+`
			}
		}
	})
})
