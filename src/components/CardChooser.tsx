'use client'

import {useEffect, useRef, useState} from 'react'
import {createCard} from '@/game'
import gsap from '@/lib/animations'
import type {Card as CardType, State} from '@/types'
import {Card} from './Cards'

interface CardChooserProps {
	cards: CardType[]
	gameState?: State
	/** Whether to animate cards being dealt */
	animate?: boolean
	/** Whether to show upgrade on flip (default: true for non-upgraded cards) */
	showUpgrades?: boolean
	/** Label for the confirm button. If undefined, no button is shown */
	buttonLabel?: string
	/** Called when a card is selected and confirmed */
	didSelectCard: (card: CardType) => void
}

/**
 * Card selection UI with optional flip-to-show-upgrade animation.
 * Used for card rewards after combat.
 */
export function CardChooser({
	cards,
	gameState,
	animate = false,
	showUpgrades = true,
	buttonLabel,
	didSelectCard,
}: CardChooserProps) {
	const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
	const containerRef = useRef<HTMLDivElement>(null)

	const hasUpgrades = showUpgrades && cards.some((card) => !card.upgraded)
	const showButton = buttonLabel !== undefined

	useEffect(() => {
		if (animate && containerRef.current) {
			const cardEls = containerRef.current.querySelectorAll('.CardBox')
			if (cardEls.length) {
				gsap.effects.dealCards(cardEls)
			}
		}
	}, [animate])

	const handleCardClick = (index: number) => {
		setSelectedIndex(selectedIndex === index ? null : index)
	}

	const handleButtonClick = () => {
		if (selectedIndex === null) return

		const card = cards[selectedIndex]
		const cardEl = containerRef.current?.querySelector(`[data-id="${card.id}"]`)

		if (cardEl) {
			gsap.effects.addCardToDeck(cardEl)
		}

		setTimeout(() => {
			didSelectCard(card)
		}, 300)
	}

	return (
		<article className="RewardsBox" ref={containerRef}>
			<div className={`Cards ${hasUpgrades ? 'Cards--withUpgrades' : ''}`}>
				{cards.map((card, index) => (
					<div
						key={card.id}
						className={`CardBox ${selectedIndex === index ? 'is-selected' : ''} ${
							hasUpgrades && selectedIndex === index ? 'is-flipped' : ''
						}`}
						data-id={card.id}
						onClick={() => handleCardClick(index)}
						onKeyDown={(e) => e.key === 'Enter' && handleCardClick(index)}
						role="button"
						tabIndex={0}
					>
						<Card card={card} gameState={gameState} />
						{hasUpgrades && <Card card={createCard(card.name, true)} gameState={gameState} />}
					</div>
				))}
			</div>
			{showButton && (
				<p style={{textAlign: 'center'}}>
					<button
						type="button"
						className="Button Button--primary"
						disabled={selectedIndex === null}
						onClick={handleButtonClick}
					>
						{buttonLabel}
					</button>
				</p>
			)}
		</article>
	)
}
