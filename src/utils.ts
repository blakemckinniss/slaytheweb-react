// A collection of utility functions.

/**
 * Creates a random-looking string for ids.
 */
export function uuid(): string {
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0
		const v = c === 'x' ? r : (r & 0x3) | 0x8
		return v.toString(16)
	})
}

/**
 * Returns a new, shuffled version of an array.
 * See https://bost.ocks.org/mike/shuffle/
 */
export function shuffle<T>(array: T[]): T[] {
	// Make a copy
	const arr = array.slice()
	let m = arr.length
	let t: T
	let i: number

	// While there remain elements to shuffle…
	while (m) {
		// Pick a remaining element…
		i = Math.floor(Math.random() * m--)

		// And swap it with the current element.
		t = arr[m]
		arr[m] = arr[i]
		arr[i] = t
	}

	return arr
}

/**
 * Returns a range of numbers.
 * Example: range(3) === [1,2,3] or range(3, 6) === [6,7,8]
 * range(3, 2) = [2,3,4]
 */
export function range(size: number, startAt = 0): number[] {
	return [...Array(size).keys()].map((i) => i + startAt)
}

/**
 * Returns a random number within the range
 */
export function random(from: number, to: number): number {
	const r = range(1 + to - from, from) // random(2,4) = range(3,2)
	if (from === to) return from // e.g. 5-5 returns 5 instead of 0
	return shuffle(r)[0]
}

export function clamp(x: number, lower: number, upper: number): number {
	return Math.max(lower, Math.min(x, upper))
}

/**
 * Returns a random item from the list
 */
export function pick<T>(list: T[]): T
export function pick(list: string): string
export function pick<T>(list: T[] | string): T | string {
	if (typeof list === 'string') {
		return shuffle(list.split(''))[0]
	}
	return shuffle(list)[0]
}

/**
 * A queue is a list of objects that are inserted and removed first-in-first-out (FIFO).
 */
export class Queue<T> {
	list: T[]

	constructor(items: T[] = []) {
		this.list = items
	}

	/** Enqueue and add an item at the end of the queue. */
	enqueue(item: T): void {
		this.list.push(item)
	}

	/** Dequeue and remove an item at the front of the queue. */
	dequeue(): T | undefined {
		return this.list.shift()
	}
}

/**
 * Throttle a function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(func: T, delay: number): T {
	let lastCall = 0
	return ((...args: Parameters<T>) => {
		const now = Date.now()
		if (now - lastCall < delay) return
		lastCall = now
		return func(...args)
	}) as T
}

interface DebounceOptions {
	leading?: boolean
	trailing?: boolean
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
	func: T,
	wait: number,
	options: DebounceOptions = {},
): T & {cancel: () => void} {
	let timeout: ReturnType<typeof setTimeout> | null
	const executedFunction = function (this: unknown, ...args: Parameters<T>) {
		const later = () => {
			timeout = null
			if (options.trailing) func.apply(this, args)
		}
		const callNow = options.leading && !timeout
		if (timeout) clearTimeout(timeout)
		timeout = setTimeout(later, wait)
		if (callNow) func.apply(this, args)
	} as T & {cancel: () => void}
	executedFunction.cancel = () => {
		if (timeout) clearTimeout(timeout)
		timeout = null
	}
	return executedFunction
}

/** Turns a timestamp into a string like "16. Dec 2024" */
export function formatDate(timestamp: number): string {
	return new Intl.DateTimeFormat('en', {
		dateStyle: 'medium',
		hour12: false,
	}).format(new Date(timestamp))
}

/** Turns a timestamp into a "X days ago" string */
export function timeSince(timestamp: number): string {
	const seconds = Math.floor((Date.now() - timestamp) / 1000)
	if (seconds < 60) return 'just now'
	if (seconds < 120) return 'a minute ago'
	if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
	if (seconds < 7200) return 'an hour ago'
	if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
	if (seconds < 172800) return 'yesterday'
	return `${Math.floor(seconds / 86400)} days ago`
}

/**
 * Converts Set to array if needed, otherwise returns input
 * Handles both actual Sets and serialized Sets (empty objects {})
 */
export function setToArray<T>(value: Set<T> | T[] | unknown): T[] | unknown {
	if (value instanceof Set) return Array.from(value)
	// Handle serialized Sets that became empty objects
	if (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) {
		return []
	}
	return value
}
