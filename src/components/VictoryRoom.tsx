'use client'

import Image from 'next/image'
import {useEffect, useMemo, useRef, useState} from 'react'
import {createCard, getCardRewards} from '@/game'
import gsap from '@/lib/animations'
import type {Card, State} from '@/types'

interface VictoryRoomProps {
	gameState: State
	onSelectCard: (card: Card) => void
	onContinue: () => void
}

const victoryTexts = [
	'A win under your belt and new cards on the table. Pick wisely.',
	"Victory's sweet, but a new card? Sweeter.",
	'Monster down, morale up.',
	'Another battle won. Choose your reward.',
]

export function VictoryRoom({gameState: _gameState, onSelectCard, onContinue}: VictoryRoomProps) {
	const [rewards, setRewards] = useState<Card[]>([])
	const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
	const [cardAdded, setCardAdded] = useState(false)
	const containerRef = useRef<HTMLDivElement>(null)
	const introText = useRef(victoryTexts[Math.floor(Math.random() * victoryTexts.length)])

	// Check if any cards can be upgraded (for flip preview)
	const hasUpgrades = useMemo(() => rewards.some((card) => !card.upgraded), [rewards])

	useEffect(() => {
		setRewards(getCardRewards(3))
	}, [])

	// Animate cards on mount
	useEffect(() => {
		if (rewards.length && containerRef.current) {
			const cards = containerRef.current.querySelectorAll('.CardBox')
			if (cards.length) {
				gsap.effects.dealCards(cards)
			}
		}
	}, [rewards])

	const handleCardClick = (index: number) => {
		if (cardAdded) return
		setSelectedIndex(selectedIndex === index ? null : index)
	}

	const handleAddToDeck = () => {
		if (selectedIndex === null || cardAdded) return
		const card = rewards[selectedIndex]
		const cardEl = containerRef.current?.querySelector(`[data-card-id="${card.id}"]`)

		if (cardEl) {
			gsap.effects.addCardToDeck(cardEl, {
				onComplete: () => {
					onSelectCard(card)
					setCardAdded(true)
				},
			})
		} else {
			onSelectCard(card)
			setCardAdded(true)
		}
	}

	return (
		<div className="Container Container--center">
			<h1 className="center">Victory!</h1>
			<h2 className="center">{introText.current}</h2>

			{!cardAdded && (
				<article className="RewardsBox" ref={containerRef}>
					<div className={`Cards${hasUpgrades ? ' Cards--withUpgrades' : ''}`}>
						{rewards.map((card, index) => {
							const isFlipped = hasUpgrades && selectedIndex === index
							const upgradedCard = !card.upgraded ? createCard(card.name, true) : null

							return (
								<div
									key={card.id}
									className={`CardBox${selectedIndex === index ? ' is-selected' : ''}${isFlipped ? ' is-flipped' : ''}`}
									role="button"
									tabIndex={0}
									onClick={() => handleCardClick(index)}
									onKeyDown={(e) => e.key === 'Enter' && handleCardClick(index)}
								>
									{/* Base card */}
									<div className={`Card ${card.type}`} data-card-id={card.id} data-card-type={card.type}>
										<div className="Card-inner">
											<span className="Card-energy EnergyBadge">{card.energy}</span>
											{card.image && (
												<figure className="Card-media">
													<Image src={`/images/cards/${card.image}`} alt="" width={200} height={140} />
												</figure>
											)}
											<p className="Card-type">{card.type}</p>
											<h3 className="Card-name">{card.name}</h3>
											<p className="Card-description">{card.description}</p>
										</div>
									</div>

									{/* Upgraded card (shown when flipped) */}
									{hasUpgrades && upgradedCard && (
										<div
											className={`Card ${upgradedCard.type} is-upgraded`}
											data-card-id={upgradedCard.id}
											data-card-type={upgradedCard.type}
										>
											<div className="Card-inner">
												<span className="Card-energy EnergyBadge">{upgradedCard.energy}</span>
												{upgradedCard.image && (
													<figure className="Card-media">
														<Image src={`/images/cards/${upgradedCard.image}`} alt="" width={200} height={140} />
													</figure>
												)}
												<p className="Card-type">{upgradedCard.type}</p>
												<h3 className="Card-name">{upgradedCard.name}</h3>
												<p className="Card-description">{upgradedCard.description}</p>
											</div>
										</div>
									)}
								</div>
							)
						})}
					</div>

					<p className="center" style={{marginTop: '2rem'}}>
						<button
							type="button"
							className="Button Button--primary"
							disabled={selectedIndex === null}
							onClick={handleAddToDeck}
						>
							Add to deck
						</button>
					</p>
				</article>
			)}

			<ul className="Options">
				<button type="button" className="Button" onClick={onContinue}>
					Continue to the next room
				</button>
			</ul>
		</div>
	)
}
