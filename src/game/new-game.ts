import type {State} from '@/types'
import type {Queue} from '@/utils'
import createActionManager, {type FutureAction, type PastAction} from './action-manager'
import actions from './actions'

export interface Game {
	state: State
	actions: typeof actions
	enqueue: (action: FutureAction) => void
	dequeue: () => void
	undo: () => PastAction | undefined
	redo: () => PastAction | undefined
	future: Queue<{action: FutureAction}>
	past: Queue<PastAction>
	redoStack: Queue<PastAction>
}

/**
 * Creates a new game
 */
export default function createNewGame(debug = false): Game {
	const actionManager = createActionManager({debug})

	/**
	 * Creates a new state with a dungeon, start deck and cards drawn
	 */
	function createNewState(): State {
		let state = actions.createNewState()
		state = actions.setDungeon(state)
		state = actions.addStarterDeck(state)
		state = actions.drawCards(state)
		return state
	}

	const game: Game = {
		state: createNewState(),
		actions,
		enqueue: actionManager.enqueue,
		dequeue() {
			try {
				const nextState = actionManager.dequeue(this.state)
				if (nextState) this.state = nextState
			} catch (err) {
				console.warn(err)
			}
		},
		undo() {
			const prevGame = actionManager.undo()
			if (prevGame) this.state = prevGame.state
			return prevGame
		},
		redo() {
			const nextGame = actionManager.redo()
			if (nextGame) this.state = nextGame.state
			return nextGame
		},
		future: actionManager.future,
		past: actionManager.past,
		redoStack: actionManager.redoStack,
	}

	return game
}
