import {describe, expect, test} from 'vitest'
import {Queue} from '@/utils.js'

describe('Queue', () => {
	test('can add and run through queue', () => {
		const q = new Queue()
		expect(q.list.length).toBe(0)
		q.enqueue('a')
		expect(q.list.length).toBe(1)
		q.enqueue('b')
		q.enqueue('c')
		q.enqueue('d')
		expect(q.list.length).toBe(4)
		const first = q.dequeue()
		expect(q.list.length).toBe(3)
		const second = q.dequeue()
		const third = q.dequeue()
		expect(q.list.length).toBe(1)
		expect(first).toBe('a')
		expect(second).toBe('b')
		expect(third).toBe('c')
	})
})
