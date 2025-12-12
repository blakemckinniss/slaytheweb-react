import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Soul Drain',
	type: 'attack',
	energy: 1,
	target: 'allEnemies',
	description: 'Apply 3 Weak and Vulnerability to ALL enemies. Drains 3 Health from you.',
	image: 'soul-drain.png',
	damage: 0,
	powers: {
		weak: 3,
		vulnerable: 3,
	},
	actions: [
		{
			type: 'removeHealth',
			parameter: {
				amount: 3,
				target: 'player',
			},
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => {
	const a = c.actions?.find((action) => action.type === 'removeHealth')
	if (a?.parameter) {
		a.parameter.amount = 4
	}
	return {
		...c,
		powers: {
			weak: 4,
			vulnerable: 4,
		},
		description: 'Apply 4 Weak and Vulnerability to ALL enemies. Drains 3 Health from you.',
	}
}
