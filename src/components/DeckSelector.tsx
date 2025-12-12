'use client'

import {useEffect, useState} from 'react'

interface Deck {
	name: string
	cards: string[]
}

interface DeckSelectorProps {
	onSelectDeck: (deck: Deck) => void
}

// Default decks
const defaultDecks: Deck[] = [
	{
		name: 'Starter Deck',
		cards: ['Strike', 'Strike', 'Strike', 'Strike', 'Strike', 'Defend', 'Defend', 'Defend', 'Defend', 'Bash'],
	},
	{
		name: 'Aggressive',
		cards: [
			'Strike',
			'Strike',
			'Strike',
			'Bludgeon',
			'Cleave',
			'Pommel Strike',
			'Bash',
			'Bash',
			'Clash',
			'Thunderclap',
		],
	},
	{
		name: 'Defensive',
		cards: ['Defend', 'Defend', 'Defend', 'Defend', 'Iron Wave', 'Body Slam', 'Intimidate', 'Strike', 'Strike', 'Bash'],
	},
]

export function DeckSelector({onSelectDeck}: DeckSelectorProps) {
	const [customDecks, setCustomDecks] = useState<Deck[]>([])

	useEffect(() => {
		// Load custom decks from localStorage
		if (typeof window !== 'undefined') {
			try {
				const saved = localStorage.getItem('slaytheweb-decks')
				if (saved) {
					setCustomDecks(JSON.parse(saved))
				}
			} catch {
				// Ignore errors
			}
		}
	}, [])

	const allDecks = [...defaultDecks, ...customDecks]

	return (
		<div className="DeckSelector">
			{allDecks.map((deck) => (
				<button type="button" key={deck.name} className="Button DeckSelector-deck" onClick={() => onSelectDeck(deck)}>
					<strong>{deck.name}</strong>
					<small>{deck.cards.length} cards</small>
				</button>
			))}
		</div>
	)
}
