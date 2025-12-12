import {describe, expect, test} from 'vitest'
import actions from '@/game/actions'
import {decode, encode} from '@/lib/save-load'

describe('Save/Load', () => {
	test('can save and load a game state', () => {
		let state = actions.createNewState()
		state = actions.setDungeon(state)
		state = actions.addStarterDeck(state)
		const x = state
		expect(typeof x).toBe('object')
		const encoded = encode(x)
		expect(typeof encoded).toBe('string')
		const decoded = decode(encoded)
		expect(typeof decoded).toBe('object')
	})

	test('edges are stripped during encode', () => {
		let state = actions.createNewState()
		state = actions.setDungeon(state)

		// Count original edges
		let originalEdgeCount = 0
		state.dungeon!.graph.forEach((floor) => {
			floor.forEach((node) => {
				if (node.edges && node.edges.length > 0) {
					originalEdgeCount += node.edges.length
				}
			})
		})

		expect(originalEdgeCount > 0).toBe(true) // 'original state should have edges'

		// Encode and check edges are NOT in the serialized string
		const encoded = encode(state)
		const parsed = JSON.parse(encoded)

		let encodedEdgeCount = 0
		parsed.dungeon.graph.forEach((floor: Array<{edges?: string[]}>) => {
			floor.forEach((node: {edges?: string[]}) => {
				if (node.edges) {
					encodedEdgeCount += node.edges.length
				}
			})
		})

		expect(encodedEdgeCount).toBe(0) // 'encoded state should have no edges'
	})

	test('edges are reconstructed during decode', () => {
		let state = actions.createNewState()
		state = actions.setDungeon(state)

		// Capture original edges structure
		const originalEdges = new Map<string, string[]>()
		state.dungeon!.graph.forEach((floor) => {
			floor.forEach((node) => {
				if (node.edges && node.edges.length > 0) {
					originalEdges.set(node.id, [...node.edges].sort())
				}
			})
		})

		expect(originalEdges.size > 0).toBe(true) // 'original state should have edges'

		// Encode and decode
		const encoded = encode(state)
		const decoded = decode(encoded)

		// Verify edges are reconstructed
		let reconstructedEdgeCount = 0
		decoded.dungeon!.graph.forEach((floor) => {
			floor.forEach((node) => {
				if (node.edges && node.edges.length > 0) {
					reconstructedEdgeCount++
					// Verify this node's edges match original
					const original = originalEdges.get(node.id)
					const reconstructed = [...node.edges].sort()
					expect(reconstructed).toEqual(original) // `edges for node ${node.id} should match original`
				}
			})
		})

		expect(reconstructedEdgeCount).toBe(originalEdges.size) // 'all edges should be reconstructed'
	})

	test('dungeon navigation works after save/load cycle', () => {
		let state = actions.createNewState()
		state = actions.setDungeon(state)

		// Start at beginning (0,0)
		expect(state.dungeon!.y).toBe(0)
		expect(state.dungeon!.x).toBe(0)

		// Find a valid move from starting position
		const startNode = state.dungeon!.graph[0][0]!
		expect(startNode.edges.length > 0).toBe(true) // 'start node should have edges'

		// Get first floor nodes that are connected
		const firstFloor = state.dungeon!.graph[1]
		const targetNode = firstFloor.find((node) => startNode.edges.includes(node.id))!
		expect(targetNode).toBeTruthy() // 'should find connected node on first floor'
		const targetX = firstFloor.indexOf(targetNode)

		// Move to that node
		state = actions.move(state, {move: {x: targetX, y: 1}})
		expect(state.dungeon!.y).toBe(1)
		expect(state.dungeon!.x).toBe(targetX)

		// Save and load
		const encoded = encode(state)
		const loaded = decode(encoded)

		// Verify position is preserved
		expect(loaded.dungeon!.y).toBe(1)
		expect(loaded.dungeon!.x).toBe(targetX)

		// Verify we can continue navigating
		const currentNode = loaded.dungeon!.graph[loaded.dungeon!.y][loaded.dungeon!.x]!
		expect(Array.isArray(currentNode.edges)).toBe(true) // 'current node should have edges array'
		expect(currentNode.edges.length > 0).toBe(true) // 'current node should have edges to next floor'

		// Find a valid next move
		const nextFloor = loaded.dungeon!.graph[2]
		const nextTarget = nextFloor.find((node) => currentNode.edges.includes(node.id))
		expect(nextTarget).toBeTruthy() // 'should be able to find next move after load'
	})

	// Set() serialization no longer needed - we don't use Set/Map in game state
	test.skip('can serialize Set()', () => {
		const set = new Set<number>()
		set.add(42)
		const obj = {set}
		const encoded = encode(obj as unknown as Parameters<typeof encode>[0])
		const decoded = decode(encoded) as unknown as {set: Set<number>}
		expect(decoded.set.has(42)).toBe(true)
	})
})
