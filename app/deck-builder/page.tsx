'use client'

import Link from 'next/link'
import {useState} from 'react'
import {Card} from '@/components/Cards'
import {cards} from '@/content/cards'
import {type Deck, deleteDeck, getCustomDecks, saveDeck} from '@/lib/storage-deck'
import type {Card as CardType} from '@/types'
import {uuid} from '@/utils'
import '@/styles/index.css'

export default function DeckBuilderPage() {
	const [customDecks, setCustomDecks] = useState<Deck[]>(() => getCustomDecks())
	const [currentDeck, setCurrentDeck] = useState<Deck>({
		id: uuid(),
		name: 'New Deck',
		cards: [],
	})
	const [deckName, setDeckName] = useState('New Deck')

	const addCardToDeck = (card: CardType) => {
		setCurrentDeck((prev) => ({
			...prev,
			cards: [...prev.cards, {...card, id: uuid()}],
		}))
	}

	const removeCardFromDeck = (index: number) => {
		setCurrentDeck((prev) => ({
			...prev,
			cards: prev.cards.filter((_, i) => i !== index),
		}))
	}

	const handleSaveDeck = () => {
		if (currentDeck.cards.length === 0) {
			alert('Cannot save an empty deck')
			return
		}
		const deckToSave = {...currentDeck, name: deckName}
		const updated = saveDeck(deckToSave)
		setCustomDecks(updated)
		alert('Deck saved!')
	}

	const handleLoadDeck = (deck: Deck) => {
		setCurrentDeck(deck)
		setDeckName(deck.name)
	}

	const handleDeleteDeck = (deckId: string) => {
		if (confirm('Are you sure you want to delete this deck?')) {
			const updated = deleteDeck(deckId)
			setCustomDecks(updated)
		}
	}

	const handleNewDeck = () => {
		setCurrentDeck({
			id: uuid(),
			name: 'New Deck',
			cards: [],
		})
		setDeckName('New Deck')
	}

	return (
		<div className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>

			<header className="Header">
				<h1>Deck Builder</h1>
			</header>

			<div className="Split">
				<div className="Box">
					<h2>Your Deck ({currentDeck.cards.length} cards)</h2>
					<div style={{marginBottom: '1rem'}}>
						<input
							type="text"
							value={deckName}
							onChange={(e) => setDeckName(e.target.value)}
							placeholder="Deck name"
							style={{marginRight: '0.5rem', padding: '0.25rem'}}
						/>
						<button type="button" className="Button" onClick={handleSaveDeck}>
							Save Deck
						</button>
						<button type="button" className="Button" onClick={handleNewDeck} style={{marginLeft: '0.5rem'}}>
							New Deck
						</button>
					</div>
					<div className="Cards" style={{minHeight: '200px'}}>
						{currentDeck.cards.map((card, index) => (
							<div
								key={`${card.id}-${index}`}
								role="button"
								tabIndex={0}
								onClick={() => removeCardFromDeck(index)}
								onKeyDown={(e) => e.key === 'Enter' && removeCardFromDeck(index)}
								style={{cursor: 'pointer'}}
								title="Click to remove"
							>
								<Card card={card} />
							</div>
						))}
						{currentDeck.cards.length === 0 && (
							<p style={{color: 'gray'}}>Click cards below to add them to your deck</p>
						)}
					</div>
				</div>

				<div className="Box">
					<h2>Saved Decks</h2>
					{customDecks.length === 0 ? (
						<p>No saved decks yet</p>
					) : (
						<ul style={{listStyle: 'none', padding: 0}}>
							{customDecks.map((deck) => (
								<li
									key={deck.id}
									style={{
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'center',
										padding: '0.5rem 0',
									}}
								>
									<span>
										{deck.name} ({deck.cards.length} cards)
									</span>
									<div>
										<button type="button" className="Button" onClick={() => handleLoadDeck(deck)}>
											Load
										</button>
										<button
											type="button"
											className="Button"
											onClick={() => handleDeleteDeck(deck.id)}
											style={{marginLeft: '0.5rem'}}
										>
											Delete
										</button>
									</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>

			<div className="Box Box--full">
				<h2>Available Cards ({cards.length})</h2>
				<div className="Cards Cards--grid">
					{cards.map((card) => (
						<div
							key={card.name}
							role="button"
							tabIndex={0}
							onClick={() => addCardToDeck({...card, id: uuid()})}
							onKeyDown={(e) => e.key === 'Enter' && addCardToDeck({...card, id: uuid()})}
							style={{cursor: 'pointer'}}
							title="Click to add to deck"
						>
							<Card card={card} />
						</div>
					))}
				</div>
			</div>
		</div>
	)
}
