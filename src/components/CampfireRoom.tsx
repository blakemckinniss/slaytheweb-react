'use client'

import Image from 'next/image'
import {useRef, useState} from 'react'
import {isCurrRoomCompleted} from '@/game/utils-state'
import type {Card, State} from '@/types'
import {pick} from '@/utils'

interface CampfireRoomProps {
	gameState: State
	onChoose: (choice: string, reward?: Card | number) => void
	onContinue: () => void
}

const campfireIntroTexts = [
	"The fire's warmth beckons. Rest now, and reclaim your strength for what comes next.",
	"A glowing campfire invites you to rest. Your stamina's just as vital as your deck.",
	"The firelight shines on your cards. Perfect time to hone their power, don't you think?",
	"Campfire's blaze illuminates your deck. Could an upgrade tip the next battle in your favor?",
	"Sitting by the fire, you ponder your deck. Perhaps it's time to let go of a card?",
	'The fire flickers as you sift through your cards. Sometimes less is more.',
	'Campfire ahead. A rare moment of peace. How will you seize it?',
	'Firelight glows on your cards. Each choice here could be the edge you need.',
]

export function CampfireRoom({gameState, onChoose, onContinue}: CampfireRoomProps) {
	const [choice, setChoice] = useState<string | null>(null)
	const [isChoosingCard, setIsChoosingCard] = useState(false)
	const introText = useRef(pick(campfireIntroTexts))

	const upgradableCards = gameState.deck.filter((card) => !card.upgraded)

	// Already made a choice this room
	if (isCurrRoomCompleted(gameState)) {
		return (
			<div className="Container Container--center">
				<h1 className="center">You&apos;ve already made a choice</h1>
				<p className="center">
					<button type="button" className="Button" onClick={onContinue}>
						Continue to the next room
					</button>
				</p>
			</div>
		)
	}

	const handleRest = () => {
		onChoose('rest')
	}

	const handleChooseCard = (choiceType: string) => {
		setChoice(choiceType)
		setIsChoosingCard(true)
	}

	const handleCardSelect = (card: Card) => {
		if (choice) {
			onChoose(choice, card)
			setIsChoosingCard(false)
		}
	}

	const cardsToShow = choice === 'upgradeCard' ? upgradableCards : gameState.deck
	const label = choice === 'upgradeCard' ? 'Choose a card to upgrade' : 'Choose a card to remove'
	const buttonLabel = choice === 'upgradeCard' ? 'Upgrade card' : 'Remove card'

	return (
		<div className="Container Container--center">
			<h1 className="center">Campfire</h1>
			<p className="center">{introText.current}</p>

			{!isChoosingCard && (
				<div className="Box">
					<ul className="Options">
						<li>
							<button type="button" className="Button" onClick={handleRest}>
								Rest
							</button>
						</li>
						<li>
							<button type="button" className="Button" onClick={() => handleChooseCard('upgradeCard')}>
								Upgrade card
							</button>
						</li>
						<li>
							<button type="button" className="Button" onClick={() => handleChooseCard('removeCard')}>
								Remove card
							</button>
						</li>
					</ul>
				</div>
			)}

			{isChoosingCard && (
				<>
					<h2 className="center">{label}</h2>
					<article className="RewardsBox">
						<div className="Cards">
							{cardsToShow.map((card) => (
								<div
									key={card.id}
									className="CardBox"
									role="button"
									tabIndex={0}
									onClick={() => handleCardSelect(card)}
									onKeyDown={(e) => e.key === 'Enter' && handleCardSelect(card)}
								>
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
								</div>
							))}
						</div>
						<p className="center" style={{marginTop: '2rem'}}>
							<small>{buttonLabel}</small>
						</p>
					</article>
				</>
			)}

			<p className="center">
				{isChoosingCard ? (
					<button type="button" className="Button" onClick={() => setIsChoosingCard(false)}>
						Cancel
					</button>
				) : (
					<button type="button" className="Button" onClick={onContinue}>
						No thanks, I&apos;m good
					</button>
				)}
			</p>
		</div>
	)
}
