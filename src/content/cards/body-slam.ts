import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Body Slam',
	energy: 1,
	type: 'attack',
	target: 'enemy',
	description: 'Deal damage equal to your Block.',
	image: 'fallback.jpg',
	actions: [
		{
			type: 'dealDamageEqualToBlock',
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	energy: 0,
})
