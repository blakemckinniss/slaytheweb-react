import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Cleave',
	type: 'attack',
	energy: 1,
	damage: 8,
	target: 'allEnemies',
	description: 'Deal 8 damage to all enemies.',
	image: 'vernal-equinox.jpg',
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	damage: 11,
	description: 'Deal 11 damage to all enemies.',
})
