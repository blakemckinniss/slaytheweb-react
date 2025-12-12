// Core game types for Slay the Web

// ============================================================================
// Enums
// ============================================================================

export const CardTypes = {
	attack: 'attack',
	skill: 'skill',
	power: 'power',
	status: 'status',
	curse: 'curse',
} as const

export type CardType = (typeof CardTypes)[keyof typeof CardTypes]

export const CardTargets = {
	player: 'player',
	enemy: 'enemy',
	allEnemies: 'allEnemies',
} as const

export type CardTarget = (typeof CardTargets)[keyof typeof CardTargets]

export const RoomTypes = {
	start: 'start',
	campfire: 'campfire',
	monster: 'monster',
	elite: 'elite',
	boss: 'boss',
} as const

export type RoomType = (typeof RoomTypes)[keyof typeof RoomTypes]

export const MapNodeTypes = {
	start: '👣',
	M: '💀',
	C: '🏕️',
	Q: '❓',
	E: '👹',
	boss: '🌋',
} as const

export type MapNodeType = keyof typeof MapNodeTypes

// ============================================================================
// Powers
// ============================================================================

export interface Powers {
	regen?: number
	vulnerable?: number
	weak?: number
	strength?: number
	poison?: number
	[key: string]: number | undefined
}

export interface Power {
	name: string
	description: string
	type: 'buff' | 'debuff'
	target?: string
	use?: (value: number) => number
}

// ============================================================================
// Cards
// ============================================================================

export interface CardCondition {
	type: string
	[key: string]: unknown
}

export interface CardAction {
	type: string
	parameter?: Record<string, unknown>
	conditions?: CardCondition[]
}

export interface Card {
	id: string
	name: string
	description: string
	image?: string
	energy: number
	type: CardType
	target: CardTarget
	damage?: number
	block?: number
	powers?: Powers
	actions?: CardAction[]
	conditions?: CardCondition[]
	exhaust?: boolean
	upgraded?: boolean
}

export interface CardDefinition {
	name: string
	description: string
	image?: string
	energy: number
	type: keyof typeof CardTypes
	target: keyof typeof CardTargets
	damage?: number
	block?: number
	powers?: Powers
	actions?: CardAction[]
	conditions?: CardCondition[]
	exhaust?: boolean
	upgraded?: boolean
}

// ============================================================================
// Monsters
// ============================================================================

export interface MonsterIntent {
	damage?: number
	block?: number
	vulnerable?: number
	weak?: number
}

export interface Monster {
	name?: string
	sprite?: string
	currentHealth: number
	maxHealth: number
	block: number
	powers: Powers
	intents: MonsterIntent[]
	nextIntent: number
}

export interface MonsterDefinition {
	name?: string
	sprite?: string
	hp?: number
	currentHealth?: number
	maxHealth?: number
	block?: number
	random?: number
	intents?: MonsterIntent[]
	powers?: Powers
}

// ============================================================================
// Rooms
// ============================================================================

export interface Room {
	type: RoomType
	monsters?: Monster[]
	reward?: Card
	choice?: string
}

// ============================================================================
// Dungeon / Map (Legacy - kept for compatibility)
// ============================================================================

export interface MapNode {
	id: string
	type?: MapNodeType
	room?: Room
	edges: string[]
	didVisit: boolean
}

export type Graph = MapNode[][]
export type Move = [number, number]
export type Path = [Move, Move][]

export interface Position {
	x: number
	y: number
}

export interface Dungeon {
	id: string
	graph: Graph
	paths: Path[]
	x: number
	y: number
	pathTaken: Move[]
}

export interface GraphOptions {
	width: number
	height: number
	minRooms?: number
	maxRooms?: number
	roomTypes?: string
	customPaths?: string
}

// ============================================================================
// Dungeon Deck (New CYOA system)
// ============================================================================

/** A room card in the dungeon deck */
export interface RoomCard {
	id: string
	type: RoomType
	name: string
	description: string
	icon: string
	/** Room data is generated when the card is selected */
	room?: Room
}

/** The dungeon deck state */
export interface DungeonDeck {
	/** All room cards in the deck */
	drawPile: RoomCard[]
	/** Room cards that have been used */
	discardPile: RoomCard[]
	/** Currently presented choices */
	currentChoices: RoomCard[]
	/** The selected room card (becomes the current room) */
	selectedRoom: RoomCard | null
	/** Current floor number */
	floor: number
	/** Total floors until boss */
	totalFloors: number
	/** Whether boss has been revealed */
	bossRevealed: boolean
}

// ============================================================================
// Player
// ============================================================================

export interface Player {
	currentEnergy: number
	maxEnergy: number
	currentHealth: number
	maxHealth: number
	block: number
	powers: Powers
}

// ============================================================================
// Game State
// ============================================================================

export interface State {
	createdAt: number
	endedAt?: number
	won: boolean
	turn: number
	deck: Card[]
	drawPile: Card[]
	hand: Card[]
	discardPile: Card[]
	exhaustPile: Card[]
	player: Player
	dungeon?: Dungeon
	dungeonDeck?: DungeonDeck
	didCheat: boolean
}

// ============================================================================
// Actions
// ============================================================================

export type ActionFn<T = void> = (state: State, props?: T) => State

export interface ActionProps {
	card?: Card
	target?: string
	amount?: number
	move?: Position
	cardNames?: string[]
	power?: string
	choice?: string
	reward?: Card
}
