import {describe, expect, test} from 'vitest'
import {random, setToArray} from '@/utils'

describe('utils', () => {
	test('random works', () => {
		const x = random(1, 3)
		expect(x).toBeGreaterThan(0)
		expect(x).toBeLessThan(4)
	})

	test('setToArray converts Set to array', () => {
		const set = new Set([1, 2, 3])
		const result = setToArray(set)
		expect(result).toEqual([1, 2, 3])
	})

	test('setToArray leaves arrays unchanged', () => {
		const arr = [1, 2, 3]
		const result = setToArray(arr)
		expect(result).toEqual([1, 2, 3])
	})

	test('setToArray converts empty object to empty array', () => {
		const obj = {}
		const result = setToArray(obj)
		expect(result).toEqual([])
	})

	test('setToArray leaves non-empty objects unchanged', () => {
		const obj = {foo: 'bar'}
		const result = setToArray(obj)
		expect(result).toEqual({foo: 'bar'})
	})

	test('setToArray leaves primitives unchanged', () => {
		expect(setToArray(null)).toBe(null)
		expect(setToArray(undefined)).toBe(undefined)
		expect(setToArray(42)).toBe(42)
		expect(setToArray('hello')).toBe('hello')
	})
})
