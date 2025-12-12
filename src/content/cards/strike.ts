import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Strike',
	type: 'attack',
	energy: 1,
	target: 'enemy',
	damage: 6,
	description: 'Deal 6 damage.',
	image: 'the-angel-of-death.jpg',
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	damage: 9,
	description: 'Deal 9 damage.',
})
