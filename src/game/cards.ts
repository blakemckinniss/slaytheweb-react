import type {Card, CardAction, CardCondition, CardDefinition, CardTarget, CardType, Powers} from '@/types'
import {uuid} from '@/utils'

// This file contains the logic to create cards.
// While cards are described in plain object form, they are always converted to a class equivalent.
// The actual cards belong in content/cards.ts.

export const CardTypes = {
	attack: 'attack',
	skill: 'skill',
	power: 'power',
	status: 'status',
	curse: 'curse',
} as const

export const CardTargets = {
	player: 'player',
	enemy: 'enemy',
	allEnemies: 'allEnemies',
} as const

// Will be populated by content/cards.ts
export let cards: CardDefinition[] = []
export let cardUpgrades: Record<string, (card: CardDefinition) => CardDefinition> = {}

// Function to set cards from content module
export function setCards(
	newCards: CardDefinition[],
	newUpgrades: Record<string, (card: CardDefinition) => CardDefinition>,
): void {
	cards = newCards
	cardUpgrades = newUpgrades
}

class CardImpl implements Card {
	id: string
	name: string
	type: CardType
	energy: number
	target: CardTarget
	damage: number
	block: number
	powers?: Powers
	description: string
	conditions?: CardCondition[]
	actions?: CardAction[]
	image?: string
	upgraded: boolean
	exhaust: boolean

	constructor(props: CardDefinition) {
		this.id = uuid()
		this.name = props.name
		this.type = CardTypes[props.type] as CardType
		this.energy = props.energy
		this.target = CardTargets[props.target] as CardTarget
		this.damage = props.damage ?? 0
		this.block = props.block ?? 0
		this.powers = props.powers
		this.description = props.description
		this.conditions = props.conditions
		this.actions = props.actions
		this.image = props.image
		this.upgraded = props.upgraded ?? false
		this.exhaust = props.exhaust ?? false
	}
}

// Map for cards with different upgrade names
const upgradeNameMap: Record<string, string> = {}

/**
 * Creates a new card. Turns a plain object card into a class-based one.
 * Very important, we clone the object. Otherwise, all cards would share the same object.
 */
export function createCard(name: string, shouldUpgrade?: boolean): Card {
	if (name.includes('+')) {
		// If it's in the map, use that, otherwise remove the + and set shouldUpgrade
		const baseName = upgradeNameMap[name] || name.replace('+', '')
		return createCard(baseName, true)
	}

	let card = cards.find((c) => c.name === name)
	if (!card) throw new Error(`Card not found: ${name}`)

	if (shouldUpgrade) {
		const upgradeFn = cardUpgrades[name]
		if (upgradeFn) {
			card = upgradeFn(card)
			card = {...card, upgraded: true}
			if (!card.name.includes('+')) card = {...card, name: `${card.name}+`}
		}
	} else {
		// Clone it.
		card = {...card}
	}
	return new CardImpl(card)
}

// Build the upgrade name map
export function buildUpgradeNameMap(): void {
	cards.forEach((card) => {
		const upgradeFn = cardUpgrades[card.name]
		if (upgradeFn) {
			const upgradedCard = upgradeFn(card)
			if (upgradedCard.name !== `${card.name}+`) {
				upgradeNameMap[upgradedCard.name] = card.name
			}
		}
	})
}

/**
 * Returns X random cards from a list of cards.
 */
export function getRandomCards(list: CardDefinition[], amount: number): Card[] {
	const cardNames = list.map((card) => card.name)
	const results: Card[] = []
	for (let i = 0; i < amount; i++) {
		const randomIndex = Math.floor(Math.random() * cardNames.length)
		const name = cardNames[randomIndex]
		const card = createCard(name)
		results.push(card)
	}
	return results
}

/**
 * Returns X random, nicer and unique cards.
 */
export function getCardRewards(amount = 3): Card[] {
	// Remove boring cards from rewards.
	const niceCards = cards.filter((card) => card.name !== 'Strike').filter((card) => card.name !== 'Defend')
	// List of random card rewards.
	const rewards: Card[] = []
	while (rewards.length < amount) {
		const card = getRandomCards(niceCards, 1)[0]
		// Avoid duplicates
		const isDuplicate = Boolean(rewards.find((c) => c.name === card.name))
		if (!isDuplicate) {
			rewards.push(card)
		}
	}
	return rewards
}

export {CardImpl as Card}
