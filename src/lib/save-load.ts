import {storePathOnGraph} from '@/game/dungeon'
import type {Path, State} from '@/types'

/**
 * Helpers to save and load the entire game state.
 * Uses standard JSON.stringify/parse for serialization.
 */

/**
 * Encodes a game state into a string.
 * Strips redundant data (edges) that can be reconstructed on load.
 */
export function encode(state: State): string {
	// Deep clone to avoid mutating original state
	const cloned = JSON.parse(JSON.stringify(state))

	// Strip edges from dungeon graph (they're reconstructed from paths on load)
	if (cloned.dungeon?.graph) {
		cloned.dungeon.graph.forEach((floor: Array<{edges?: unknown}>) => {
			floor.forEach((node) => {
				delete node.edges
			})
		})
	}

	return JSON.stringify(cloned)
}

/**
 * Decodes a serialized game state string back into an object.
 * Reconstructs edges from paths if needed.
 */
export function decode(state: string): State {
	const decoded = JSON.parse(state) as State

	// Reconstruct edges from paths
	if (decoded.dungeon?.graph && decoded.dungeon?.paths) {
		const dungeon = decoded.dungeon
		dungeon.paths.forEach((path: Path) => {
			storePathOnGraph(dungeon.graph, path)
		})
	}

	return decoded
}

/**
 * Encodes a game state and stores it in the URL as a hash parameter.
 */
export function saveToUrl(state: State): void {
	if (typeof window === 'undefined') return
	try {
		window.location.hash = encodeURIComponent(encode(state))
	} catch (err) {
		console.log(err)
	}
}

/**
 * Reads a game state from the URL and decodes it.
 */
export function loadFromUrl(): State | null {
	if (typeof window === 'undefined') return null
	try {
		const hash = window.location.hash.split('#')[1]
		if (!hash) return null
		const state = decodeURIComponent(hash)
		return decode(state)
	} catch {
		return null
	}
}
