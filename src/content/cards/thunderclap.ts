import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Thunderclap',
	type: 'attack',
	energy: 1,
	damage: 4,
	target: 'allEnemies',
	powers: {
		vulnerable: 1,
	},
	description: 'Deal 4 damage. Apply 1 Vulnerable to ALL enemies.',
	image: '4.jpg',
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	damage: 6,
	description: 'Deal 6 damage. Apply 1 Vulnerable to ALL enemies.',
})
