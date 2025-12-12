import type {Monster, MonsterDefinition, MonsterIntent} from '@/types'
import {range, shuffle} from '@/utils'

/**
 * A monster has health, probably some damage and a list of intents.
 * Use a list of intents to describe what the monster should do each turn.
 * Supported intents: block, damage, vulnerable and weak.
 * Intents are cycled through as the monster plays its turn.
 */
export function createMonster(props: MonsterDefinition = {}): Monster {
	const {
		name,
		sprite,
		hp,
		currentHealth = 42,
		maxHealth = 42,
		block = 0,
		random: randomRange,
		intents = [],
		powers = {},
	} = props

	// By setting props.random to a number, all damage intents will be randomized with this range.
	let finalIntents: MonsterIntent[] = intents
	if (typeof randomRange === 'number') {
		finalIntents = intents.map((intent) => {
			if (intent.damage) {
				const newDamage = shuffle(range(5, intent.damage - randomRange))[0]
				return {...intent, damage: newDamage}
			}
			return intent
		})
	}

	return {
		name,
		sprite,
		currentHealth: hp ?? currentHealth,
		maxHealth: hp ?? maxHealth,
		block,
		powers,
		intents: finalIntents,
		nextIntent: 0,
	}
}

// Re-export as Monster for backwards compatibility
export {createMonster as Monster}
