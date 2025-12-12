import {describe, expect, test} from 'vitest'
import powers from '@/game/powers.js'

describe('Powers', () => {
	test('Type is either buff or debuff', () => {
		expect(powers.regen.type).toBe('buff')
		expect(powers.vulnerable.type).toBe('debuff')
	})
})
