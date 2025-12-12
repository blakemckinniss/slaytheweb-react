import type {Card} from '@/types'

export interface Deck {
	id: string
	name: string
	cards: Card[]
	custom?: boolean
}

const STORAGE_KEY = 'slaytheweb_custom_decks'

/**
 * Get all custom decks from localStorage
 */
export function getCustomDecks(): Deck[] {
	if (typeof window === 'undefined') return []
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Deck[]
	} catch (error) {
		console.error('Error loading custom decks:', error)
		return []
	}
}

/**
 * Save a custom deck to localStorage
 */
export function saveDeck(deck: Deck): Deck[] {
	if (!deck.cards || !deck.cards.length) {
		throw new Error('Cannot save deck without cards')
	}

	// Ensure the deck has a valid name and ID
	const deckToSave: Deck = {
		...deck,
		id: deck.id,
		name: deck.name.trim(),
		custom: true,
	}

	// Get existing decks
	const customDecks = getCustomDecks()

	// Check if a deck with this ID already exists
	const existingIndex = customDecks.findIndex((d) => d.id === deckToSave.id)

	if (existingIndex >= 0) {
		// Update existing deck
		customDecks[existingIndex] = deckToSave
	} else {
		// Add new deck
		customDecks.push(deckToSave)
	}

	// Save to localStorage
	localStorage.setItem(STORAGE_KEY, JSON.stringify(customDecks))

	return customDecks
}

/**
 * Delete a custom deck by id
 */
export function deleteDeck(deckId: string): Deck[] {
	const customDecks = getCustomDecks()
	const updatedDecks = customDecks.filter((deck) => deck.id !== deckId)

	// Save updated list to localStorage
	localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedDecks))

	return updatedDecks
}
