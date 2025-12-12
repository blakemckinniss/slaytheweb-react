'use client'

import type {RoomCard as RoomCardType} from '@/types'

interface RoomCardProps {
	card: RoomCardType
	isSelected?: boolean
	onClick?: () => void
}

/** Visual card representing a room/encounter choice */
export function RoomCard({card, isSelected, onClick}: RoomCardProps) {
	const typeLabels: Record<string, string> = {
		monster: 'Combat',
		campfire: 'Rest',
		elite: 'Elite Combat',
		boss: 'Boss',
	}

	return (
		<button
			type="button"
			className={`RoomCard RoomCard--${card.type}${isSelected ? ' is-selected' : ''}`}
			onClick={onClick}
			data-room-id={card.id}
		>
			<div className="RoomCard-inner">
				<span className="RoomCard-icon">{card.icon}</span>
				<span className="RoomCard-type">{typeLabels[card.type] ?? card.type}</span>
				<h3 className="RoomCard-name">{card.name}</h3>
				<p className="RoomCard-description">{card.description}</p>
			</div>
		</button>
	)
}
