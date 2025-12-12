import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Intimidate',
	type: 'skill',
	energy: 0,
	damage: 0,
	target: 'allEnemies',
	powers: {
		weak: 1,
	},
	description: 'Apply 1 Weak to ALL enemies. Exhaust.',
	image: 'poured-millions-of-bubbles.jpg',
	exhaust: true,
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	if (c.powers) {
		c.powers.weak = 2
	}
	return {
		...c,
		description: 'Apply 2 Weak to ALL enemies. Exhaust.',
	}
}
