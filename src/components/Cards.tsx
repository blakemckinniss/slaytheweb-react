'use client'

import Image from 'next/image'
import type {MouseEvent} from 'react'
import {canPlay} from '@/game'
import type {Card, CardDefinition, State} from '@/types'

interface CardsProps {
	cards: Card[]
	gameState: State
	onPlayCard?: (cardId: string, target: string, cardEl?: HTMLElement) => void
}

export function Cards({cards, gameState, onPlayCard}: CardsProps) {
	return (
		<div className="Cards">
			{cards.map((card) => (
				<CardComponent key={card.id} card={card} gameState={gameState} onPlay={onPlayCard} />
			))}
		</div>
	)
}

interface CardComponentProps {
	card: Card | CardDefinition
	gameState?: State
	onPlay?: (cardId: string, target: string, cardEl?: HTMLElement) => void
}

function CardComponent({card, gameState, onPlay}: CardComponentProps) {
	const playable = gameState ? canPlay(gameState, card as Card) : false
	const cardId = 'id' in card ? card.id : card.name
	const cardClasses = ['Card', card.type, playable ? 'is-playable' : '', card.upgraded ? 'is-upgraded' : '']
		.filter(Boolean)
		.join(' ')

	const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
		if (onPlay && playable && 'id' in card) {
			// Default target based on card target
			const target = card.target === 'player' ? 'player' : 'enemy0'
			onPlay(card.id, target, event.currentTarget)
		}
	}

	return (
		<button
			type="button"
			className={cardClasses}
			data-card-id={cardId}
			data-card-type={card.type}
			data-card-target={card.target}
			tabIndex={playable ? 0 : -1}
			onClick={handleClick}
			draggable={playable && !!onPlay}
			disabled={!playable}
		>
			<div className="Card-inner">
				{/* Energy badge - positioned top-left */}
				<span className="Card-energy">{card.energy}</span>
				{/* Type badge - positioned top-right */}
				<span className="Card-type">{card.type}</span>
				{/* Card artwork - takes ~55% of card */}
				{card.image && (
					<figure className="Card-media">
						<Image src={`/images/cards/${card.image}`} alt="" width={200} height={140} />
					</figure>
				)}
				{/* Name bar */}
				<h3 className="Card-name">{card.name}</h3>
				{/* Description text */}
				<p className="Card-description">{card.description}</p>
			</div>
		</button>
	)
}

export {CardComponent as Card}
