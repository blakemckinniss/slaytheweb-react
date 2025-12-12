import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Bludgeon',
	type: 'attack',
	energy: 3,
	target: 'enemy',
	damage: 24,
	description: 'Deal 24 damage.',
	image: 'alice-holds-the-white-king.jpg',
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	damage: 36,
	description: 'Deal 36 damage.',
})
