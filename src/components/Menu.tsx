'use client'

import type {Game} from '@/game'
import type {State} from '@/types'

interface MenuProps {
	gameState: State
	game: Game | null
	onUndo: () => void
	onOpenConsole?: () => void
}

export function Menu({gameState, onUndo, onOpenConsole}: MenuProps) {
	const handleSave = () => {
		if (typeof window !== 'undefined') {
			// Save state to URL hash
			const stateStr = JSON.stringify(gameState)
			const encoded = btoa(stateStr)
			window.location.hash = encoded
			alert('Game saved to URL!')
		}
	}

	return (
		<div className="Menu">
			<h2>Menu</h2>
			<ul className="Menu-options">
				<li>
					<button type="button" className="Button" onClick={onUndo}>
						↩️ Undo
					</button>
				</li>
				<li>
					<button type="button" className="Button" onClick={handleSave}>
						💾 Save Game
					</button>
				</li>
				{onOpenConsole && (
					<li>
						<button type="button" className="Button" onClick={onOpenConsole}>
							🖥️ Console (`)
						</button>
					</li>
				)}
				<li>
					<a className="Button" href="/">
						🏠 Main Menu
					</a>
				</li>
			</ul>
			<div className="Menu-info">
				<p>Turn: {gameState.turn}</p>
				<p>
					Health: {gameState.player.currentHealth}/{gameState.player.maxHealth}
				</p>
				<p>Deck size: {gameState.deck.length}</p>
			</div>
		</div>
	)
}
