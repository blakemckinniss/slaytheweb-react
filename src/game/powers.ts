import type {Power} from '@/types'

class PowerImpl implements Power {
	name: string
	description: string
	type: 'buff' | 'debuff'
	target?: string
	use?: (value: number) => number

	constructor(power: Power) {
		this.name = power.name
		this.description = power.description
		this.type = power.type
		this.target = power.target
		this.use = power.use
	}
}

export const regen = new PowerImpl({
	type: 'buff',
	name: 'Regen',
	description: 'Heals an amount of health points equal to Regen stacks',
	target: 'player',
	use: (stacks) => stacks,
})

export const poison = new PowerImpl({
	type: 'debuff',
	name: 'Poison',
	description: 'Hurts equal to poison stacks (todo: make poison reduce at start of turn, not end)',
	use: (stacks) => stacks,
})

export const vulnerable = new PowerImpl({
	type: 'debuff',
	name: 'Vulnerable',
	description: 'Takes 50% more damage while Vulnerable',
	use: (dmg) => Math.floor(dmg * 1.5),
})

export const weak = new PowerImpl({
	type: 'debuff',
	name: 'Weak',
	description: 'Weakened targets deal 25% less damage',
	use: (dmg) => Math.floor(dmg * 0.75),
})

export const strength = new PowerImpl({
	type: 'buff',
	name: 'strength',
	description: 'Strengthened targets deal +x damage',
	use: (stacks) => stacks,
})

const powers = {regen, vulnerable, weak, strength, poison}

export default powers
