import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Pommel Strike',
	type: 'attack',
	energy: 1,
	target: 'enemy',
	description: 'Deal 9 damage. Draw 1 card.',
	image: '8.jpg',
	damage: 9,
	actions: [
		{
			type: 'drawCards',
			parameter: {
				amount: 1,
			},
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	const a = c.actions?.find((action) => action.type === 'drawCards')
	if (a?.parameter) {
		a.parameter.amount = 2
	}
	return {
		...c,
		damage: 10,
		description: 'Deal 10 damage. Draw 2 cards',
	}
}
