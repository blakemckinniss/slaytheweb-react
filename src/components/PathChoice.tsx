'use client'

import {useEffect, useRef, useState} from 'react'
import gsap from '@/lib/animations'
import type {DungeonDeck} from '@/types'
import {RoomCard} from './RoomCard'

interface PathChoiceProps {
	dungeonDeck: DungeonDeck
	onSelectRoom: (cardId: string) => void
}

const flavorTexts = [
	'The dungeon branches before you. Choose your fate.',
	'Multiple paths wind into darkness. Which calls to you?',
	'Destiny offers a choice. Where will you tread?',
	'The way forward splits. Trust your instincts.',
	'Shadows beckon from different directions. Pick your poison.',
]

const bossTexts = [
	'The final challenge awaits. There is no turning back.',
	'You stand before the heart of darkness.',
	"The dungeon's master has sensed your approach.",
]

export function PathChoice({dungeonDeck, onSelectRoom}: PathChoiceProps) {
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const containerRef = useRef<HTMLDivElement>(null)
	const flavorText = useRef(
		dungeonDeck.bossRevealed
			? bossTexts[Math.floor(Math.random() * bossTexts.length)]
			: flavorTexts[Math.floor(Math.random() * flavorTexts.length)],
	)

	// Animate cards on mount
	useEffect(() => {
		if (dungeonDeck.currentChoices.length && containerRef.current) {
			const cards = containerRef.current.querySelectorAll('.RoomCard')
			if (cards.length) {
				gsap.effects.dealCards(cards)
			}
		}
	}, [dungeonDeck.currentChoices])

	const handleCardClick = (cardId: string) => {
		setSelectedId(selectedId === cardId ? null : cardId)
	}

	const handleConfirm = () => {
		if (!selectedId) return

		const cardEl = containerRef.current?.querySelector(`[data-room-id="${selectedId}"]`)
		if (cardEl) {
			// Animate the selected card
			gsap.to(cardEl, {
				scale: 1.1,
				duration: 0.2,
				onComplete: () => {
					gsap.to(cardEl, {
						opacity: 0,
						y: -50,
						duration: 0.3,
						onComplete: () => onSelectRoom(selectedId),
					})
				},
			})
		} else {
			onSelectRoom(selectedId)
		}
	}

	const isFirstChoice = dungeonDeck.floor === 0

	return (
		<div className="Container Container--center">
			<h1 className="center">{isFirstChoice ? '⚔️ The Journey Begins' : '⚔️ Choose Your Path'}</h1>
			<h2 className="center">{flavorText.current}</h2>

			<article className="PathChoice" ref={containerRef}>
				<div className="RoomCards">
					{dungeonDeck.currentChoices.map((card) => (
						<RoomCard
							key={card.id}
							card={card}
							isSelected={selectedId === card.id}
							onClick={() => handleCardClick(card.id)}
						/>
					))}
				</div>

				<p className="center" style={{marginTop: '2rem'}}>
					<button
						type="button"
						className="Button Button--primary"
						disabled={selectedId === null}
						onClick={handleConfirm}
					>
						{dungeonDeck.bossRevealed ? 'Face the Boss' : 'Enter Room'}
					</button>
				</p>
			</article>

			<p className="PathChoice-status center">
				Floor {dungeonDeck.floor + 1} of {dungeonDeck.totalFloors + 1}
				{' · '}
				{dungeonDeck.drawPile.length} rooms remaining
			</p>
		</div>
	)
}
