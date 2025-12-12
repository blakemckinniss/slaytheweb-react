import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Defend',
	type: 'skill',
	energy: 1,
	target: 'player',
	block: 5,
	description: 'Gain 5 Block.',
	image: 'angel-messenger.jpg',
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	block: 8,
	description: 'Gain 8 Block.',
})
