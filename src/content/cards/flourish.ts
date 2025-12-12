import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Flourish',
	type: 'skill',
	energy: 2,
	target: 'player',
	description: 'Gain 5 Regen. Can only be played if your health is below 50%.',
	image: '5.jpg',
	powers: {
		regen: 5,
	},
	conditions: [
		{
			type: 'healthPercentageBelow',
			percentage: 50,
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	const a = c.conditions?.find((condition) => condition.type === 'healthPercentageBelow')
	if (a) {
		a.percentage = 75
	}
	return {
		...c,
		description: 'Gain 5 Regen. Can only be played if your health is below 75%.',
	}
}
