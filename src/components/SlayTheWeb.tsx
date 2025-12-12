'use client'

import {useCallback, useState} from 'react'
import {GameScreen} from './GameScreen'
import {SplashScreen} from './SplashScreen'
import {WinScreen} from './WinScreen'

type GameMode = 'splash' | 'gameplay' | 'win'

interface SelectedDeck {
	name: string
	cards: string[]
}

export function SlayTheWeb() {
	const [gameMode, setGameMode] = useState<GameMode>(() => {
		if (typeof window !== 'undefined') {
			const urlParams = new URLSearchParams(window.location.search)
			return urlParams.has('debug') ? 'gameplay' : 'splash'
		}
		return 'splash'
	})
	const [selectedDeck, setSelectedDeck] = useState<SelectedDeck | null>(null)

	const handleNewGame = useCallback((deck?: SelectedDeck | null) => {
		setSelectedDeck(deck ?? null)
		setGameMode('gameplay')
		// Clear any previous saved game hash from URL
		if (typeof window !== 'undefined' && window.location.hash) {
			window.history.replaceState({}, document.title, window.location.pathname)
		}
	}, [])

	const handleContinue = useCallback(() => {
		setGameMode('gameplay')
	}, [])

	const handleWin = useCallback(() => {
		setGameMode('win')
	}, [])

	const handleLose = useCallback(() => {
		setGameMode('splash')
	}, [])

	if (gameMode === 'splash') {
		return <SplashScreen onNewGame={handleNewGame} onContinue={handleContinue} />
	}

	if (gameMode === 'gameplay') {
		return <GameScreen selectedDeck={selectedDeck} onWin={handleWin} onLose={handleLose} />
	}

	if (gameMode === 'win') {
		return <WinScreen onNewGame={handleNewGame} />
	}

	return null
}
