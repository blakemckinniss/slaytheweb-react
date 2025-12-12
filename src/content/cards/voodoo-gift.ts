import type {CardDefinition} from '@/types'

const card: CardDefinition = {
	name: 'Voodoo Gift',
	energy: 0,
	type: 'attack',
	target: 'enemy',
	description: "Deal damage equal to target's Vulnerable and Weak and remove the debuffs.",
	image: 'voodoo-education.png',
	actions: [
		{
			type: 'dealDamageEqualToWeak',
		},
		{
			type: 'dealDamageEqualToVulnerable',
		},
		{
			type: 'setPower',
			parameter: {
				power: 'weak',
				amount: 0,
			},
		},
		{
			type: 'setPower',
			parameter: {
				power: 'vulnerable',
				amount: 0,
			},
		},
	],
}

export default card

export const upgrade = (c: CardDefinition): CardDefinition => ({
	...c,
	actions: [
		{
			type: 'dealDamageEqualToWeak',
		},
		{
			type: 'dealDamageEqualToVulnerable',
		},
	],
	damage: 9,
	description: `${c.description} but without resets.`,
})
