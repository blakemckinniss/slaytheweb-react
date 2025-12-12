import type {Dungeon, Graph, GraphOptions, MapNode, MapNodeType, Move, Path, Room} from '@/types'
import {pick, random as randomBetween, shuffle, uuid} from '@/utils'
import {CampfireRoom, StartRoom} from './rooms'

// Monster room factories will be set by content module
let monsters: Record<string, () => Room> = {}
let elites: Record<string, () => Room> = {}
let bosses: Record<string, () => Room> = {}

export function setMonsterRooms(
	newMonsters: Record<string, () => Room>,
	newElites: Record<string, () => Room>,
	newBosses: Record<string, () => Room>,
): void {
	monsters = newMonsters
	elites = newElites
	bosses = newBosses
}

export const defaultOptions: GraphOptions = {
	width: 10,
	height: 6,
	minRooms: 2,
	maxRooms: 5,
	roomTypes: 'MMMCE',
}

export const MapNodeTypes = {
	start: '👣',
	M: '💀',
	C: '🏕️',
	Q: '❓',
	E: '👹',
	boss: '🌋',
} as const

export function nodeTypeToName(nodeType: string): string {
	const names: Record<string, string> = {
		start: 'Start room',
		C: 'Campfire',
		M: 'Monster',
		E: 'Elite monster',
		boss: 'Boss',
	}
	return names[nodeType] ?? 'Unknown'
}

/**
 * Creates a new dungeon, complete with graph and paths.
 */
export default function createDungeon(options?: Partial<GraphOptions>): Dungeon {
	const opts = {...defaultOptions, ...options}

	const graph = generateGraph(opts)
	const paths = generatePaths(graph, opts.customPaths)

	// Add "room" to all valid nodes in the graph.
	graph.forEach((floor, floorNumber) => {
		floor.forEach((node) => {
			if (node.type) {
				node.room = decideRoomType(node.type, floorNumber)
			}
		})
	})

	return {
		id: uuid(),
		graph,
		paths,
		x: 0,
		y: 0,
		pathTaken: [[0, 0]],
	}
}

/**
 * Returns a "graph" array representation of the map we want to render.
 */
export function generateGraph(options?: Partial<GraphOptions>): Graph {
	const opts = {...defaultOptions, ...options}
	const {width, height, minRooms, maxRooms, roomTypes} = opts

	const graph: Graph = []

	// Fill up each floor with nodes.
	for (let floorNumber = 0; floorNumber < height; floorNumber++) {
		const floor: MapNode[] = []

		// On each floor, X amount of nodes contain an actual room
		let desiredAmountOfRooms = randomBetween(minRooms ?? 2, maxRooms ?? 5)
		if (desiredAmountOfRooms > width) desiredAmountOfRooms = width

		// Create the "room" nodes
		for (let i = 0; i < desiredAmountOfRooms; i++) {
			const nodeType = decideNodeType(roomTypes ?? 'MMMCE', floorNumber)
			floor.push(createMapNode(nodeType as MapNodeType))
		}

		// And fill it up with "empty" nodes.
		while (floor.length < width) {
			floor.push(createMapNode())
		}

		// Randomize the order.
		graph.push(shuffle(floor))
	}

	// Finally, add start and end nodes, in this order.
	graph.unshift([createMapNode('start')])
	graph.push([createMapNode('boss')])

	return graph
}

/**
 * Returns an array of possible paths from start to finish.
 */
export function generatePaths(graph: Graph, customPaths?: string): Path[] {
	const paths: Path[] = []

	if (customPaths) {
		Array.from(customPaths).forEach((value) => {
			const path = findPath(graph, Number(value))
			paths.push(path)
		})
	} else {
		// Otherwise draw a path for each column.
		graph[1].forEach((_column, index) => {
			const path = findPath(graph, index)
			paths.push(path)
		})
	}

	return paths
}

/**
 * Ensures it's not a filler node
 */
function validNode(node: MapNode): boolean {
	return node && Boolean(node.type)
}

/**
 * Finds a path from start to finish in the graph.
 */
function findPath(graph: Graph, preferredIndex: number, debug = false): Path {
	if (debug) console.groupCollapsed('finding path', preferredIndex)

	const path: Path = []
	let lastVisited: MapNode | null = null

	// Walk through each floor.
	for (const [floorIndex, floor] of graph.entries()) {
		if (debug) console.group(`floor ${floorIndex}`)

		// If on last floor, stop moving.
		const nextFloor = graph[floorIndex + 1]
		if (!nextFloor) {
			if (debug) console.groupEnd()
			break
		}

		// Find the "a" node we came FROM.
		const aIndex = lastVisited ? floor.indexOf(lastVisited) : 0
		const moveFrom: Move = [floorIndex, aIndex]

		// Find the "b" node we are going TO.
		const bInfo =
			searchValidNode(nextFloor, preferredIndex, 'forward') || searchValidNode(nextFloor, preferredIndex, 'backward')
		if (!bInfo) throw Error('failed to find node to move to')
		const moveTo: Move = [floorIndex + 1, bInfo.index]
		// Store it for later
		lastVisited = bInfo.node

		const move: [Move, Move] = [moveFrom, moveTo]
		path.push(move)

		if (debug) console.groupEnd()
	}

	storePathOnGraph(graph, path)

	if (debug) console.groupEnd()

	return path
}

/**
 * Searches for the first valid node in a direction
 */
function searchValidNode(
	floor: MapNode[],
	startX: number,
	direction: 'forward' | 'backward',
): {node: MapNode; index: number} | null {
	const step = direction === 'forward' ? 1 : -1
	if (direction === 'forward') {
		for (let i = startX; i >= 0 && i < floor.length; i += step) {
			const node = floor[i]
			if (validNode(node)) {
				return {node, index: i}
			}
		}
	} else {
		for (let i = startX; i >= 0; i += step) {
			const node = floor[i]
			if (validNode(node)) {
				return {node, index: i}
			}
		}
	}
	return null
}

/**
 * For debugging purposes, creates a multi-line text representation of the map.
 */
export function graphToString(graph: Graph): string {
	const textGraph = graph.map((floor) =>
		floor.map((node) => {
			return emojiFromNodeType(node.type)
		}),
	)
	const str = textGraph.map((floor) => floor.join('')).join('\n')
	return str
}

/**
 * Stores a path directly on a graph
 */
export function storePathOnGraph(graph: Graph, path: Path): Graph {
	path.forEach((move) => {
		const a = nodeFromMove(graph, move[0])
		const b = nodeFromMove(graph, move[1])

		if (!Array.isArray(a.edges)) {
			a.edges = []
		}
		if (!Array.isArray(b.edges)) {
			b.edges = []
		}

		if (!a.edges.includes(b.id)) {
			a.edges.push(b.id)
		}
	})
	return graph
}

function nodeFromMove(graph: Graph, [floor, node]: Move): MapNode {
	return graph[floor][node]
}

/**
 * A node in the dungeon map graph
 */
function createMapNode(type?: MapNodeType): MapNode {
	return {
		id: uuid(),
		type: type,
		room: undefined,
		edges: [],
		didVisit: false,
	}
}

/**
 * The type of node is decided by the floor number and the room types.
 */
function decideNodeType(nodeTypes: string, floor: number): string {
	if (floor < 2) return 'M'
	if (floor < 3) return pick('MC') as string
	if (floor > 6) return pick('MMEEC') as string
	return pick(nodeTypes) as string
}

/**
 * Converts the string type of a node to an emoji string.
 */
export function emojiFromNodeType(type?: MapNodeType): string {
	if (!type) return ' '
	return MapNodeTypes[type] ?? ' '
}

/**
 * Create a room from the node's type
 */
export function decideRoomType(type: string, floor: number): Room {
	const pickRandomFromObj = <T>(obj: Record<string, T>): T => {
		const keys = Object.keys(obj)
		return obj[shuffle(keys)[0]]
	}

	if (floor === 0) return StartRoom()
	if (type === 'C') return CampfireRoom()
	if (type === 'M') return pickRandomFromObj(monsters)()
	if (type === 'E') return pickRandomFromObj(elites)()
	if (type === 'boss') return pickRandomFromObj(bosses)()
	throw new Error(`Could not match node type "${type}" with a dungeon room`)
}

export {createDungeon as Dungeon}
