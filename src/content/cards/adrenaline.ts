import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Adrenaline',
	type: 'skill',
	energy: 0,
	damage: 0,
	target: 'player',
	actions: [
		{
			type: 'drawCards',
			parameter: {
				amount: 2,
			},
		},
		{
			type: 'addEnergyToPlayer',
			parameter: {
				amount: 1,
			},
		},
	],
	description: 'Gain 1 Energy. Draw 2 cards. Exhaust.',
	image: 'serpentine-dancer.jpg',
	exhaust: true,
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	const a = c.actions?.find((action) => action.type === 'addEnergyToPlayer')
	if (a?.parameter) {
		a.parameter.amount = 2
	}
	return {
		...c,
		description: 'Gain 2 Energy. Draw 2 cards. Exhaust.',
	}
}
