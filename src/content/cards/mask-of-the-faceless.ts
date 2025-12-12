import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Mask of the Faceless',
	type: 'skill',
	energy: 0,
	target: 'player',
	description: 'Gain 1 Energy',
	image: 'mask-of-the-faceless.png',
	damage: 0,
	actions: [
		{
			type: 'addEnergyToPlayer',
			parameter: {
				amount: 1,
			},
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	block: 5,
	description: 'Gain 1 Energy and 5 Block.',
})
