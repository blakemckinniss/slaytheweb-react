'use client'

import {type FormEvent, useCallback, useEffect, useRef, useState} from 'react'
import type {Game} from '@/game'
import {createNewGame, getCurrRoom, initGame} from '@/game'
import type {State} from '@/types'
import {Cards} from './Cards'
import {Monster} from './Player'
import {SlayMap} from './SlayMap'

/**
 * Text-based UI for Slay the Web.
 * A simpler, form-based interface for playing the game.
 */
export function SlayTheWebText() {
	const [state, setState] = useState<State | null>(null)
	const gameRef = useRef<Game | null>(null)

	useEffect(() => {
		initGame()
		const game = createNewGame()
		gameRef.current = game
		// Expose game to window for debugging
		if (typeof window !== 'undefined') {
			;(window as unknown as {stw: Game}).stw = game
		}
		setState(game.state)
	}, [])

	const update = useCallback(() => {
		if (!gameRef.current) return
		gameRef.current.dequeue()
		setState(gameRef.current.state)
	}, [])

	const move = useCallback(
		(movePos: {x: number; y: number}) => {
			if (!gameRef.current) return
			gameRef.current.enqueue({type: 'move', move: movePos})
			update()
		},
		[update],
	)

	const playCard = useCallback(
		(cardId: string, target: string) => {
			if (!gameRef.current || !state) return
			const card = state.hand.find((c) => c.id === cardId)
			if (!card) return
			gameRef.current.enqueue({type: 'playCard', card, target})
			update()
		},
		[state, update],
	)

	const endTurn = useCallback(() => {
		if (!gameRef.current) return
		gameRef.current.enqueue({type: 'endTurn'})
		update()
	}, [update])

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const fd = new FormData(event.currentTarget)
		const cardId = fd.get('card') as string
		const target = fd.get('target') as string
		if (cardId) playCard(cardId, target || 'enemy0')
	}

	if (!state || !state.dungeon) {
		return <div>Loading...</div>
	}

	const room = getCurrRoom(state)

	return (
		<div className="TextMode">
			<h1>Slay the Web (Text Mode)</h1>

			<div>Status: {state.won ? 'Won!' : state.player.currentHealth <= 0 ? 'Lost' : 'Playing'}</div>
			<div>Turn {state.turn}</div>
			<p>{gameRef.current?.future.list.length ?? 0} future actions</p>
			<p>{gameRef.current?.past.list.length ?? 0} past actions</p>

			<menu>
				<button type="button" className="Button" onClick={update}>
					<u>U</u>pdate
				</button>
				<button type="button" className="Button EndTurn" onClick={endTurn}>
					<u>E</u>nd turn
				</button>
			</menu>

			<h2>Player</h2>
			<p>Block: {state.player.block}</p>
			<p>
				HP: {state.player.currentHealth}/{state.player.maxHealth}
			</p>
			<p className="EnergyBadge">
				{state.player.currentEnergy}/{state.player.maxEnergy}
			</p>

			<h2>
				Map x{state.dungeon.x}/y{state.dungeon.y} → {room.type} room
			</h2>
			<div className="Targets-group">
				{room.monsters?.map((monster, i) => (
					<Monster key={i} model={monster} index={i} />
				))}
			</div>

			<h2>Draw Pile ({state.drawPile.length})</h2>
			<Cards cards={state.drawPile} gameState={state} />

			<h2>Hand ({state.hand.length})</h2>
			<Cards cards={state.hand} gameState={state} />

			<menu>
				<form onSubmit={handleSubmit}>
					<select name="card" required>
						<option value="">Select a card</option>
						{state.hand.map((card) => (
							<option key={card.id} value={card.id}>
								{card.name} ({card.energy} energy)
							</option>
						))}
					</select>
					<select name="target">
						<option value="">Select a target</option>
						<option value="player">Player</option>
						<option value="allEnemies">All enemies</option>
						{room.monsters?.map((_, i) => (
							<option key={i} value={`enemy${i}`}>
								Enemy {i}
							</option>
						))}
					</select>
					<button type="submit" className="Button">
						Play
					</button>
				</form>
			</menu>

			<h2>Discard Pile ({state.discardPile.length})</h2>
			<Cards cards={state.discardPile} gameState={state} />

			<SlayMap dungeon={state.dungeon} x={state.dungeon.x} y={state.dungeon.y} onSelect={move} />
		</div>
	)
}
