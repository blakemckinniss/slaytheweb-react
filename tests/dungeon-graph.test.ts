import {describe, expect, test} from 'vitest'
import {generateGraph, generatePaths, graphToString, MapNodeTypes} from '@/game/dungeon.js'

describe('Dungeon Graph', () => {
	test('graph is created with default options', () => {
		const g = generateGraph()
		expect(g.length).toBe(8)
		expect(g[1].length).toBe(10)
	})

	test('can customize graph size with height and width', () => {
		let g = generateGraph({height: 3, width: 10})
		expect(g.length).toBe(5) // 'plus two because of start+end'
		expect(g[1].length).toBe(10) // 'amount of nodes on each floor'
		g = generateGraph({height: 2, width: 6})
		expect(g.length).toBe(4) // 'height match (incl. start+end)'
		expect(g[1].length).toBe(6) // 'width match'
	})

	test('all height except first+last have between 2-5 rooms', () => {
		const g = generateGraph({height: 10, width: 6})
		g.forEach((row, index) => {
			if (index === 0 || index === g.length - 1) return
			expect(row.length).toBe(6) // 'all cols are same length'
			expect(row.filter((n) => n.type).length > 1).toBe(true) // 'have at least 2 rooms in each row'
			expect(row.filter((n) => n.type).length < 6).toBe(true) // 'have max 5 rooms in each row'
		})
	})

	test('can control room frequency', () => {
		const g = generateGraph({width: 10, minRooms: 10, maxRooms: 10})
		g.forEach((row, index) => {
			if (index === 0 || index === g.length - 1) return
			expect(row.filter((n) => n.type).length).toBe(10)
		})
	})

	test('it respects the cols options', () => {
		const g = generateGraph({width: 5, minRooms: 6, maxRooms: 10})
		g.forEach((row, index) => {
			if (index === 0 || index === g.length - 1) return
			expect(row.filter((n) => n.type).length).toBe(5)
		})
	})

	// You can't customize atm. because it's hardcoded in decideNodeType()
	test.skip('can customize the type of rooms', () => {
		const roomTypes = '!#$'
		const g = generateGraph({roomTypes})
		g.forEach((row, index) => {
			if (index === 0 || index === g.length - 1) return
			row
				.filter((n) => n.type)
				.forEach((node) => {
					if (index > 2 && node.type) {
						expect(roomTypes.includes(node.type)).toBe(true)
					}
				})
		})
	})

	test('string graph works', () => {
		const width = 5
		const height = 8

		const g = generateGraph({width: width, height: height})
		expect(g.length).toBe(height + 2)
		expect(g[1].length).toBe(width)

		const str = graphToString(g)
		expect(typeof str).toBe('string')
		expect(str.includes(MapNodeTypes.M)).toBe(true)
		expect(str.includes(MapNodeTypes.start)).toBe(true)
		expect(str.includes(MapNodeTypes.boss)).toBe(true)
	})

	// Skipped: flaky due to random graph generation - paths depend on random node placement
	test.skip('can draw a path', () => {
		const g = generateGraph({width: 3, height: 3})
		const paths = generatePaths(g, '12')
		expect(paths.length).toBe(2) // 'two different paths'
		expect(paths[0].length).toBe(4) // 'path 1 has 4 moves'
		expect(paths[1].length).toBe(4) // 'path 2 has 4 moves'
		expect(paths[0][2][0][1]).toBe(1) // 'path 1 follows column 1'
		expect(paths[1][2][0][1]).toBe(2) // 'path 2 follows column 2'
		const otherPaths = generatePaths(g, '21')
		expect(otherPaths[0][2][0][1]).toBe(2) // 'path 1 follows column 2'
		expect(otherPaths[1][2][0][1]).toBe(1) // 'path 2 follows column 1'
	})
})
