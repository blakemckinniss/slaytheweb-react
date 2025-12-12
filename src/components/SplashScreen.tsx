'use client'

import Image from 'next/image'
import {useCallback, useEffect, useState} from 'react'
import {timeSince} from '@/utils'
import {DeckSelector} from './DeckSelector'

interface Run {
	id: string
	won: boolean
	createdAt: number
}

interface SelectedDeck {
	name: string
	cards: string[]
}

interface SplashScreenProps {
	onNewGame: (deck?: SelectedDeck | null) => void
	onContinue: () => void
}

export function SplashScreen({onNewGame, onContinue}: SplashScreenProps) {
	const [runs, setRuns] = useState<Run[]>([])
	const [_selectedDeck, setSelectedDeck] = useState<SelectedDeck | null>(null)
	const [selectingDeck, setSelectingDeck] = useState(false)
	const [hasSavedGame, setHasSavedGame] = useState(false)

	useEffect(() => {
		// Check for saved game
		if (typeof window !== 'undefined') {
			setHasSavedGame(Boolean(window.location.hash))
		}

		// Fetch runs from backend (optional)
		fetch('https://slaytheweb.cards/api/runs')
			.then((res) => res.json())
			.then(({runs}) => setRuns(runs || []))
			.catch(() => {
				// Backend not available, that's ok
			})
	}, [])

	const handleDeckSelected = useCallback(
		(deck: SelectedDeck) => {
			setSelectedDeck(deck)
			onNewGame(deck)
		},
		[onNewGame],
	)

	const startDeckSelection = useCallback(() => {
		setSelectingDeck(true)
	}, [])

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

	const run = runs[0]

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
								<button type="button" className="Button" onClick={startDeckSelection}>
									Play custom deck
								</button>
							</li>
							<li>
								<hr />
							</li>
							<li>
								<a className="Button" href="/?debug&tutorial">
									Tutorial
								</a>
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
					<li>
						<a className="Button" href="/stats">
							Highscores
							{run && (
								<a className="LastRun" href={`/stats/run?id=${run.id}`}>
									Someone {run.won ? 'won' : 'lost'} {timeSince(run.createdAt)}
								</a>
							)}
						</a>
					</li>
					<li>
						<a className="Button" href="/manual">
							Manual
						</a>
					</li>
					<li>
						<a className="Button" href="/changelog">
							Changelog
						</a>
					</li>
				</ul>
			</div>
		</article>
	)
}
