import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Terror',
	type: 'skill',
	energy: 1,
	damage: 0,
	target: 'enemy',
	powers: {
		vulnerable: 99,
	},
	description: 'Apply 99 Vulnerable. Exhaust.',
	image: '2.jpg',
	exhaust: true,
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	energy: 0,
})
