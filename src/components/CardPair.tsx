'use client'

import {useState} from 'react'
import {createCard} from '@/game'
import type {Card as CardType, State} from '@/types'
import {Card} from './Cards'

interface CardPairProps {
	card: CardType
	gameState?: State
}

/**
 * Renders a card that can be clicked to flip and show its upgraded version
 */
export function CardPair({card, gameState}: CardPairProps) {
	const [flipped, setFlipped] = useState(false)
	const upgradedCard = createCard(card.name, true)

	return (
		<div
			className={`CardBox ${flipped ? 'is-flipped' : ''}`}
			onClick={() => setFlipped(!flipped)}
			onKeyDown={(e) => e.key === 'Enter' && setFlipped(!flipped)}
			role="button"
			tabIndex={0}
		>
			<Card card={card} gameState={gameState} />
			<Card card={upgradedCard} gameState={gameState} />
		</div>
	)
}
