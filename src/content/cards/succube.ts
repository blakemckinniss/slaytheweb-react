import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Succube',
	type: 'attack',
	energy: 3,
	target: 'allEnemies',
	description: 'Deal 2 damage to ALL enemies and suck it into life.',
	image: 'succube.png',
	damage: 2,
	actions: [
		{
			type: 'addRegenEqualToAllDamage',
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	damage: 3,
	name: 'High Succube+',
	description: 'Deal 3 damage to ALL enemies and suck it into life.',
})
