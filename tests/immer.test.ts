import {produce} from 'immer'
import {describe, expect, test} from 'vitest'

const changeCount = produce((draft) => {
	draft.count = 2
})

describe('Immer', () => {
	test('normal produce', () => {
		const state = {count: 1}
		const next = produce(state, (draft) => {
			draft.count = 2
		})
		expect(state.count).toBe(1)
		expect(next.count).toBe(2)
	})

	test('curried produce', () => {
		const state = {count: 1}
		const next = changeCount(state)
		expect(state.count).toBe(1)
		expect(next.count).toBe(2)
	})

	test('nested produce?', () => {
		const state = {count: 1}
		const addToCount = produce((draft) => {
			draft.count++
		})
		const next = produce(state, (draft) => {
			draft.count = addToCount(state).count
		})
		expect(state.count).toBe(1)
		expect(next.count).toBe(2)
	})
})
