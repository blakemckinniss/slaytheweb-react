'use client'

import Image from 'next/image'
import {useCallback, useEffect, useState} from 'react'
import {DeckSelector} from './DeckSelector'

interface SelectedDeck {
	name: string
	cards: string[]
}

interface SplashScreenProps {
	onNewGame: (deck?: SelectedDeck | null) => void
	onContinue: () => void
}

export function SplashScreen({onNewGame, onContinue}: SplashScreenProps) {
	const [_selectedDeck, setSelectedDeck] = useState<SelectedDeck | null>(null)
	const [selectingDeck, setSelectingDeck] = useState(false)
	const [hasSavedGame, setHasSavedGame] = useState(false)

	useEffect(() => {
		// Check for saved game
		if (typeof window !== 'undefined') {
			setHasSavedGame(Boolean(window.location.hash))
		}
	}, [])

	const handleDeckSelected = useCallback(
		(deck: SelectedDeck) => {
			setSelectedDeck(deck)
			onNewGame(deck)
		},
		[onNewGame],
	)

	if (selectingDeck) {
		return (
			<article className="Splash Container Container--vcenter">
				<div className="Box">
					<ul className="Options">
						<li>
							<button type="button" className="Button" onClick={() => setSelectingDeck(false)}>
								← Menu
							</button>
						</li>
					</ul>
					<br />
					<h2>Choose a deck</h2>
					<DeckSelector onSelectDeck={handleDeckSelected} />
					<ul className="Options">
						<li>
							<hr />
						</li>
						<li>
							<a className="Button" href="/deck-builder">
								Deck builder →
							</a>
						</li>
					</ul>
				</div>
			</article>
		)
	}

	return (
		<article className="Splash Container Container--vcenter">
			<Image className="Splash-spoder" src="/images/spoder.png" title="Oh hello" alt="" width={120} height={120} />
			<div className="Box">
				<h1 className="Title Splash-title">Slay the Web</h1>
				<ul className="Options">
					{hasSavedGame ? (
						<>
							<li>
								Found a saved game.{' '}
								<button type="button" className="Button" onClick={onContinue}>
									Continue?
								</button>
							</li>
							<li>
								<button type="button" className="Button" onClick={() => onNewGame()}>
									New Game
								</button>
							</li>
						</>
					) : (
						<>
							<li>
								<button type="button" className="Button primary" onClick={() => onNewGame()}>
									Play
								</button>
							</li>
							<li>
								<button type="button" className="Button" onClick={() => setSelectingDeck(true)}>
									Play custom deck
								</button>
							</li>
							<li>
								<hr />
							</li>
							<li>
								<a className="Button" href="/deck-builder">
									Deck Builder
								</a>
							</li>
						</>
					)}
					<li>
						<a className="Button" href="/collection">
							Collection
						</a>
					</li>
				</ul>
			</div>
		</article>
	)
}
