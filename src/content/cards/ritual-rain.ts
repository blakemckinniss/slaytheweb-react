import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Ritual Rain',
	type: 'skill',
	energy: 2,
	target: 'player',
	description: 'Dispel your Weaknesses and Vulnerabilities.',
	image: 'ritual-rain.png',
	damage: 0,
	actions: [
		{
			type: 'removePlayerDebuffs',
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	description: 'Dispel your Weaknesses and Vulnerabilities. Gain 10 Block.',
	block: 10,
})
