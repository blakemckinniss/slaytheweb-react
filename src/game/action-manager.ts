import type {State} from '@/types'
import {Queue} from '@/utils'
import actions from './actions'

export interface FutureAction {
	type: keyof typeof actions
	[key: string]: unknown
}

export interface PastAction {
	action: FutureAction
	state: State
}

export interface ActionManager {
	enqueue: (action: FutureAction) => void
	dequeue: (state: State) => State
	undo: () => PastAction | undefined
	redo: () => PastAction | undefined
	future: Queue<{action: FutureAction}>
	past: Queue<PastAction>
	redoStack: Queue<PastAction>
}

interface ActionManagerProps {
	debug?: boolean
}

/**
 * The action manager makes use of queues to keep track of future and past actions in the game state + undo.
 */
export default function createActionManager(props: ActionManagerProps = {}): ActionManager {
	const future = new Queue<{action: FutureAction}>()
	const past = new Queue<PastAction>()
	const redoStack = new Queue<PastAction>()

	/**
	 * Enqueued items are added to the "future" list
	 */
	function enqueue(action: FutureAction): void {
		if (props.debug) console.log('am:enqueue', action)
		future.enqueue({action})
		// Clear redo stack when new actions are taken
		redoStack.list = []
	}

	/**
	 * Dequeing runs the oldest action (from the `future` queue) on the state.
	 * The action is then moved to the `past` queue.
	 */
	function dequeue(state: State): State {
		// Get the oldest action
		const item = future.dequeue()
		const action = item?.action
		if (props.debug) console.log('am:dequeue', action)
		if (!action) return state
		// Run it on the state
		let nextState: State
		try {
			const actionFn = actions[action.type] as (state: State, props?: unknown) => State
			nextState = actionFn(state, action)
		} catch (err) {
			console.warn('am:Failed running action', action)
			throw err
		}
		// Move the action along with its state to the past
		past.enqueue({action, state})
		return nextState
	}

	/**
	 * Returns an object with the most recently run action and how the state looked before.
	 */
	function undo(): PastAction | undefined {
		if (props.debug) console.log('am:undo')
		const item = past.list.pop()
		// Push to redo stack when undoing
		if (item) {
			redoStack.enqueue(item)
		}
		return item
	}

	/**
	 * Redoes the most recently undone action
	 */
	function redo(): PastAction | undefined {
		if (props.debug) console.log('am:redo')
		const item = redoStack.list.pop()
		// Push back to past when redoing
		if (item) {
			past.enqueue(item)
		}
		return item
	}

	return {
		enqueue,
		dequeue,
		undo,
		redo,
		future,
		past,
		redoStack,
	}
}
