import {produce} from 'immer'
import type {Game} from '@/game'
import type {Dungeon, Player, State} from '@/types'
import {setToArray} from '@/utils'

const apiUrl = 'https://api.slaytheweb.cards/api/runs'

export interface MinifiedState {
	createdAt: number
	endedAt: number
	won: boolean
	turn: number
	deck: string[]
	player: Player
	dungeon?: Partial<Dungeon>
}

export interface PastEntry {
	turn: number
	action: unknown
	player: Player
}

export interface Run {
	id?: string
	player: string
	floor?: number
	won?: boolean
	createdAt?: number
	endedAt?: number
	gameState: MinifiedState
	gamePast: PastEntry[]
}

/**
 * Minimizes game state for storage
 */
function minimizeGameState(state: State): MinifiedState {
	const result = produce(state, (draft) => {
		if (!draft.endedAt) draft.endedAt = Date.now()
		if (draft.dungeon) {
			delete (draft.dungeon as Partial<Dungeon>).paths
		}
		delete (draft as Partial<State>).drawPile
		delete (draft as Partial<State>).hand
		delete (draft as Partial<State>).discardPile
		delete (draft as Partial<State>).exhaustPile
	})

	return {
		...result,
		deck: state.deck.map((card) => card.name),
	} as MinifiedState
}

/**
 * Saves a "game" object into a remote database for highscores.
 */
export async function postRun(game: Game, playerName?: string): Promise<Response> {
	const run: Run = {
		player: playerName || 'Unknown entity',
		gameState: minimizeGameState(game.state),
		gamePast: game.past.list.map((item) => ({
			action: item.action,
			turn: item.state.turn,
			player: item.state.player,
		})),
	}

	return fetch(apiUrl, {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(run),
	})
}

/**
 * Migrates old Set-based edges to arrays
 */
function migrateRun(run: Run): Run {
	if (run.gameState?.dungeon?.graph) {
		run.gameState.dungeon.graph.forEach((floor) => {
			floor.forEach((node) => {
				if (node.edges) {
					node.edges = setToArray(node.edges) as string[]
				}
			})
		})
	}
	return run
}

/**
 * Fetches list of game runs
 */
export async function getRuns(): Promise<{runs: Run[]; total: number}> {
	const res = await fetch(apiUrl)
	const data = await res.json()
	data.runs = data.runs.map(migrateRun)
	return data
}

/**
 * Fetches a single run by ID
 */
export async function getRun(id: string): Promise<Run> {
	const res = await fetch(`${apiUrl}/${id}`)
	const run = await res.json()
	return migrateRun(run)
}
