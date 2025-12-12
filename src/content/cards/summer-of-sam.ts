import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Summer of Sam',
	type: 'skill',
	energy: 1,
	target: 'player',
	description: 'Gain 1 Health. If your health is below 50% draw 2 cards.',
	image: 'bare-feet-of-god.jpg',
	actions: [
		{
			type: 'addHealth',
			parameter: {
				amount: 1,
			},
		},
		{
			type: 'drawCards',
			parameter: {
				amount: 2,
			},
			conditions: [
				{
					type: 'healthPercentageBelow',
					percentage: 50,
				},
			],
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	const a = c.actions?.find((action) => action.type === 'addHealth')
	if (a?.parameter) {
		a.parameter.amount = 2
	}
	return {
		...c,
		description: 'Gain 2 Health. If your health is below 50% draw 2 cards.',
	}
}
