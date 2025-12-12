'use client'

import {produce} from 'immer'
import {useCallback, useEffect, useState} from 'react'
import actions from '@/game/actions'
import {createCard} from '@/game/cards'
import {Monster} from '@/game/monster'
import createNewGame, {type Game} from '@/game/new-game'
import {MonsterRoom} from '@/game/rooms'
import {getCurrRoom} from '@/game/utils-state'
import type {Monster as MonsterType, State} from '@/types'

interface HistoryItem {
	action: string
	params: Record<string, unknown>
	timestamp: string
}

interface ParamSchema {
	name: string
	type: 'card' | 'target' | 'number' | 'string'
	required: boolean
	default?: unknown
}

const paramSchemas: Record<string, ParamSchema[]> = {
	playCard: [
		{name: 'card', type: 'card', required: true},
		{name: 'target', type: 'target', required: false},
	],
	drawCards: [{name: 'amount', type: 'number', required: false, default: 5}],
	addHealth: [
		{name: 'target', type: 'target', required: true},
		{name: 'amount', type: 'number', required: true},
	],
	removeHealth: [
		{name: 'target', type: 'target', required: true},
		{name: 'amount', type: 'number', required: true},
	],
	setPower: [
		{name: 'target', type: 'target', required: true},
		{name: 'power', type: 'string', required: true},
		{name: 'amount', type: 'number', required: true},
	],
	addCardToHand: [{name: 'card', type: 'card', required: true}],
	addCardToDeck: [{name: 'card', type: 'card', required: true}],
	upgradeCard: [{name: 'card', type: 'card', required: true}],
	discardCard: [{name: 'card', type: 'card', required: true}],
}

const cardOptions = ['Strike', 'Defend', 'Bash', 'Body Slam', 'Clash', 'Cleave', 'Flourish', 'Succube', 'Thunderclap']

export function DebugUI() {
	const [game, setGame] = useState<Game | null>(null)
	const [selectedAction, setSelectedAction] = useState('')
	const [actionParams, setActionParams] = useState<Record<string, unknown>>({})
	const [history, setHistory] = useState<HistoryItem[]>([])
	const [, forceUpdate] = useState({})

	const reset = useCallback(() => {
		const newGame = createNewGame(true)
		setGame(newGame)
		setSelectedAction('')
		setActionParams({})
		setHistory([])
		// Expose for debugging in console
		if (typeof window !== 'undefined') {
			;(window as unknown as {game: Game}).game = newGame
		}
	}, [])

	useEffect(() => {
		reset()
	}, [reset])

	const handleActionSelect = (actionName: string) => {
		setSelectedAction(actionName)
		setActionParams({})
	}

	const handleParamChange = (paramName: string, value: unknown) => {
		setActionParams((prev) => ({...prev, [paramName]: value}))
	}

	const handleCardSelect = (paramName: string, cardName: string) => {
		const card = createCard(cardName)
		handleParamChange(paramName, card)
	}

	const executeAction = () => {
		if (!game || !selectedAction) return
		try {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			game.enqueue({type: selectedAction as any, ...actionParams})
			game.dequeue()
			setHistory((prev) => [
				...prev,
				{
					action: selectedAction,
					params: {...actionParams},
					timestamp: new Date().toLocaleTimeString(),
				},
			])
			forceUpdate({})
		} catch (error) {
			console.error('Error executing action:', error)
			alert(`Error: ${(error as Error).message}`)
		}
	}

	const undoAction = () => {
		if (!game || history.length === 0) return
		try {
			game.undo()
			setHistory((prev) => prev.slice(0, -1))
			forceUpdate({})
		} catch (error) {
			console.error('Error undoing action:', error)
		}
	}

	const addMonsterToRoom = (hp: number) => {
		if (!game) return
		const monster = Monster({
			currentHealth: hp,
			maxHealth: hp,
			intents: [{damage: 6}, {block: 5}],
		})
		game.state = produce(game.state, (draft: State) => {
			const room = getCurrRoom(draft)
			if (!room.monsters) room.monsters = []
			room.monsters.push(monster)
		})
		forceUpdate({})
	}

	const createTestRoom = () => {
		if (!game) return
		const room = MonsterRoom(
			Monster({
				currentHealth: 40,
				maxHealth: 40,
				intents: [{damage: 6}, {block: 5}],
			}),
		)
		game.state = produce(game.state, (draft: State) => {
			if (!draft.dungeon) return
			const {x, y} = draft.dungeon
			draft.dungeon.graph[y][x].room = room
		})
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		game.enqueue({type: 'endEncounter' as any})
		game.dequeue()
		forceUpdate({})
	}

	if (!game) return <div>Loading game...</div>

	const availableActions = Object.keys(actions)
		.filter((name) => typeof actions[name as keyof typeof actions] === 'function')
		.sort()

	const state = game.state
	const currentRoom = getCurrRoom(state)
	const monsters: MonsterType[] = currentRoom.monsters || []

	return (
		<div className="debug-console">
			<style>{`
				.debug-console {
					display: grid;
					grid-template-columns: 1fr 1fr;
					gap: 1rem;
					max-width: 1200px;
					margin: 0 auto;
					padding: 1rem;
				}
				.form-group {
					margin-bottom: 0.5rem;
				}
				.form-group label {
					display: block;
					margin-bottom: 0.25rem;
				}
				.card-pill {
					border-bottom: 1px dotted;
					margin-right: 0.5rem;
				}
				.card-btn.selected {
					font-weight: bold;
					background: var(--yellow);
				}
				.full-state-pre {
					max-height: 300px;
					overflow: auto;
					font-size: 0.75rem;
				}
				.monster-editor {
					border: 1px solid #ccc;
					padding: 0.5rem;
					margin-bottom: 0.5rem;
					border-radius: 0.25rem;
				}
				.history-item {
					border-bottom: 1px solid #ccc;
					padding: 0.25rem 0;
					font-size: 0.875rem;
				}
				.debug-console .Box {
					margin-bottom: 1rem;
				}
				.debug-console select,
				.debug-console input {
					margin-right: 0.25rem;
					padding: 0.25rem;
				}
			`}</style>

			<div className="left-panel">
				<div className="Box">
					<h2>Debug System</h2>
					<div className="form-group">
						<select value={selectedAction} onChange={(e) => handleActionSelect(e.target.value)}>
							<option value="">-- Select an action --</option>
							{availableActions.map((action) => (
								<option key={action} value={action}>
									{action}
								</option>
							))}
						</select>
					</div>

					{selectedAction && (
						<ParamsForm
							schema={paramSchemas[selectedAction] || []}
							params={actionParams}
							hand={state.hand}
							onParamChange={handleParamChange}
							onCardSelect={handleCardSelect}
							onExecute={executeAction}
						/>
					)}
				</div>

				<RoomEditor
					room={currentRoom}
					monsters={monsters}
					game={game}
					onAddMonster={addMonsterToRoom}
					onCreateTestRoom={createTestRoom}
					onUpdate={() => forceUpdate({})}
				/>

				<HistoryPanel history={history} onUndo={undoAction} />

				<menu style={{padding: 0}}>
					<button type="button" className="Button" onClick={reset}>
						New Game
					</button>
				</menu>
			</div>

			<div className="right-panel">
				<GameStatePanel state={state} monsters={monsters} game={game} />
			</div>
		</div>
	)
}

interface ParamsFormProps {
	schema: ParamSchema[]
	params: Record<string, unknown>
	hand: State['hand']
	onParamChange: (name: string, value: unknown) => void
	onCardSelect: (name: string, cardName: string) => void
	onExecute: () => void
}

function ParamsForm({schema, params, hand, onParamChange, onCardSelect, onExecute}: ParamsFormProps) {
	return (
		<div className="params-form">
			{schema.map((param) => {
				if (param.type === 'card') {
					return (
						<div key={param.name} className="form-group">
							<label htmlFor={`param-${param.name}`}>{param.name} (card)</label>
							<select
								id={`param-${param.name}`}
								onChange={(e) => onCardSelect(param.name, e.target.value)}
								value={(params[param.name] as {name?: string})?.name || ''}
							>
								<option value="">Select a card...</option>
								{cardOptions.map((card) => (
									<option key={card} value={card}>
										{card}
									</option>
								))}
							</select>
							<p style={{fontSize: '0.875rem', margin: '0.25rem 0'}}>
								Or from hand:{' '}
								{hand.map((card, i) => (
									<button
										key={card.id}
										type="button"
										className={`Button card-btn ${(params[param.name] as {id?: string})?.id === card.id ? 'selected' : ''}`}
										onClick={() => onParamChange(param.name, card)}
									>
										{card.name} ({i})
									</button>
								))}
							</p>
						</div>
					)
				}
				if (param.type === 'target') {
					return (
						<div key={param.name} className="form-group">
							<label htmlFor={`target-${param.name}`}>{param.name} (target)</label>
							<select
								id={`target-${param.name}`}
								onChange={(e) => onParamChange(param.name, e.target.value)}
								value={(params[param.name] as string) || ''}
							>
								<option value="">Select target...</option>
								<option value="player">Player</option>
								<option value="enemy0">Enemy 0</option>
								<option value="enemy1">Enemy 1</option>
								<option value="enemy2">Enemy 2</option>
								<option value="allEnemies">All Enemies</option>
							</select>
						</div>
					)
				}
				return (
					<div key={param.name} className="form-group">
						<label htmlFor={`input-${param.name}`}>
							{param.name} ({param.type})
						</label>
						<input
							id={`input-${param.name}`}
							type={param.type === 'number' ? 'number' : 'text'}
							value={params[param.name] !== undefined ? String(params[param.name]) : String(param.default || '')}
							onChange={(e) =>
								onParamChange(param.name, param.type === 'number' ? Number(e.target.value) : e.target.value)
							}
							placeholder={param.required ? 'Required' : 'Optional'}
						/>
					</div>
				)
			})}
			<button type="button" className="Button" onClick={onExecute}>
				Execute
			</button>
		</div>
	)
}

interface RoomEditorProps {
	room: ReturnType<typeof getCurrRoom>
	monsters: MonsterType[]
	game: Game
	onAddMonster: (hp: number) => void
	onCreateTestRoom: () => void
	onUpdate: () => void
}

function RoomEditor({room, monsters, game, onAddMonster, onCreateTestRoom, onUpdate}: RoomEditorProps) {
	const [newMonsterHp, setNewMonsterHp] = useState(40)

	return (
		<div className="Box">
			<h2>Room Editor</h2>

			<details>
				<summary>Current Room Data</summary>
				<pre style={{fontSize: '0.75rem'}}>{JSON.stringify(room, null, 2)}</pre>
			</details>

			<div className="monster-controls" style={{marginTop: '0.5rem'}}>
				<h3>Add Monster</h3>
				<div className="form-group">
					<label htmlFor="new-monster-hp">HP</label>
					<input
						id="new-monster-hp"
						type="number"
						value={newMonsterHp}
						onChange={(e) => setNewMonsterHp(Number(e.target.value))}
					/>
					<button type="button" className="Button" onClick={() => onAddMonster(newMonsterHp)}>
						Add Monster
					</button>
				</div>
			</div>

			<h3>Current Monsters</h3>
			{monsters.map((monster, i) => (
				<MonsterEditor key={i} monster={monster} index={i} game={game} onUpdate={onUpdate} />
			))}

			<button type="button" className="Button" onClick={onCreateTestRoom} style={{marginTop: '0.5rem'}}>
				Create Test Room
			</button>
		</div>
	)
}

interface MonsterEditorProps {
	monster: MonsterType
	index: number
	game: Game
	onUpdate: () => void
}

function MonsterEditor({monster, index, game, onUpdate}: MonsterEditorProps) {
	const [setHp, setSetHp] = useState(10)
	const [addHp, setAddHp] = useState(5)
	const [powerType, setPowerType] = useState('weak')
	const [powerAmount, setPowerAmount] = useState(1)

	return (
		<div className="monster-editor">
			<h4>Enemy {index}</h4>
			<div>
				HP: {monster.currentHealth}/{monster.maxHealth}
			</div>

			<div className="form-group">
				<label htmlFor={`set-hp-${index}`}>Set HP:</label>
				<input id={`set-hp-${index}`} type="number" value={setHp} onChange={(e) => setSetHp(Number(e.target.value))} />
				<button
					type="button"
					className="Button"
					onClick={() => {
						game.state = produce(game.state, (draft: State) => {
							const room = getCurrRoom(draft)
							const monster = room.monsters?.[index]
							if (monster) monster.currentHealth = setHp
						})
						onUpdate()
					}}
				>
					Set
				</button>
			</div>

			<div className="form-group">
				<label htmlFor={`add-hp-${index}`}>Add HP:</label>
				<input id={`add-hp-${index}`} type="number" value={addHp} onChange={(e) => setAddHp(Number(e.target.value))} />
				<button
					type="button"
					className="Button"
					onClick={() => {
						// eslint-disable-next-line @typescript-eslint/no-explicit-any
						game.enqueue({type: 'addHealth' as any, target: `enemy${index}`, amount: addHp})
						game.dequeue()
						onUpdate()
					}}
				>
					Add
				</button>
			</div>

			<div className="form-group">
				<label>Apply Power:</label>
				<select value={powerType} onChange={(e) => setPowerType(e.target.value)}>
					<option value="weak">Weak</option>
					<option value="vulnerable">Vulnerable</option>
					<option value="strength">Strength</option>
				</select>
				<input type="number" value={powerAmount} onChange={(e) => setPowerAmount(Number(e.target.value))} />
				<button
					type="button"
					className="Button"
					onClick={() => {
						// eslint-disable-next-line @typescript-eslint/no-explicit-any
						game.enqueue({type: 'setPower' as any, target: `enemy${index}`, power: powerType, amount: powerAmount})
						game.dequeue()
						onUpdate()
					}}
				>
					Apply
				</button>
			</div>

			<button
				type="button"
				className="Button"
				style={{background: '#c44'}}
				onClick={() => {
					game.state = produce(game.state, (draft: State) => {
						const room = getCurrRoom(draft)
						room.monsters?.splice(index, 1)
					})
					onUpdate()
				}}
			>
				Remove
			</button>
		</div>
	)
}

interface HistoryPanelProps {
	history: HistoryItem[]
	onUndo: () => void
}

function HistoryPanel({history, onUndo}: HistoryPanelProps) {
	return (
		<div className="Box">
			<h3>Action History</h3>
			{history.length === 0 ? (
				<div style={{opacity: 0.6}}>No actions executed yet</div>
			) : (
				<>
					<div style={{maxHeight: '200px', overflow: 'auto'}}>
						{history.map((item, i) => (
							<div key={i} className="history-item">
								<strong>{item.action}</strong>
								<div style={{fontSize: '0.75rem', opacity: 0.8}}>{JSON.stringify(item.params)}</div>
								<div style={{fontSize: '0.75rem', opacity: 0.6}}>{item.timestamp}</div>
							</div>
						))}
					</div>
					<button type="button" className="Button" onClick={onUndo} style={{marginTop: '0.5rem'}}>
						Undo Last Action
					</button>
				</>
			)}
		</div>
	)
}

interface GameStatePanelProps {
	state: State
	monsters: MonsterType[]
	game: Game
}

function GameStatePanel({state, monsters, game}: GameStatePanelProps) {
	return (
		<div className="Box">
			<h2>Game State</h2>

			<details open>
				<summary>
					<strong>Player</strong>
				</summary>
				<div style={{padding: '0.5rem'}}>
					<div>
						Health: {state.player.currentHealth}/{state.player.maxHealth}
					</div>
					<div>
						Energy: {state.player.currentEnergy}/{state.player.maxEnergy}
					</div>
					<div>Block: {state.player.block}</div>
					{Object.keys(state.player.powers || {}).length > 0 && (
						<div>Powers: {JSON.stringify(state.player.powers)}</div>
					)}
				</div>
			</details>

			<details open>
				<summary>
					<strong>Cards</strong>
				</summary>
				<div style={{padding: '0.5rem'}}>
					<div>
						Hand ({state.hand.length}):{' '}
						{state.hand.map((card) => (
							<span key={card.id} className="card-pill" title={JSON.stringify(card)}>
								{card.name}
							</span>
						))}
					</div>
					<div>Draw pile: {state.drawPile.length} cards</div>
					<div>Discard pile: {state.discardPile.length} cards</div>
				</div>
			</details>

			<details open>
				<summary>
					<strong>Monsters</strong>
				</summary>
				<div style={{padding: '0.5rem'}}>
					{monsters.length > 0 ? (
						monsters.map((monster, i) => (
							<div key={i}>
								<strong>Enemy {i}</strong>: HP {monster.currentHealth}/{monster.maxHealth}
								{monster.block > 0 && <span> Block: {monster.block}</span>}
								{Object.keys(monster.powers || {}).length > 0 && <div>Powers: {JSON.stringify(monster.powers)}</div>}
							</div>
						))
					) : (
						<div>No monsters in current room</div>
					)}
				</div>
			</details>

			<details>
				<summary>
					<strong>Action Queue</strong>
				</summary>
				<div style={{padding: '0.5rem'}}>
					<div>Future actions: {game.future.list.length}</div>
					<div>Past actions: {game.past.list.length}</div>
				</div>
			</details>

			<details>
				<summary>
					<strong>Full Game State</strong>
				</summary>
				<pre className="full-state-pre">{JSON.stringify(state, null, 2)}</pre>
			</details>
		</div>
	)
}
