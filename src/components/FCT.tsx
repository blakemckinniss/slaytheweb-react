'use client'

import {useEffect, useState} from 'react'

export interface FCTMessage {
	id: string
	value: number
	type: 'damage' | 'block' | 'heal'
}

interface FCTProps {
	messages: FCTMessage[]
	onComplete?: (id: string) => void
}

/**
 * Floating Combat Text - shows animated damage/block/heal numbers
 */
export function FCT({messages, onComplete}: FCTProps) {
	return (
		<div className="Target-combatText">
			{messages.map((msg) => (
				<FCTItem key={msg.id} message={msg} onComplete={onComplete} />
			))}
		</div>
	)
}

interface FCTItemProps {
	message: FCTMessage
	onComplete?: (id: string) => void
}

function FCTItem({message, onComplete}: FCTItemProps) {
	const [visible, setVisible] = useState(true)

	useEffect(() => {
		// Remove after animation completes (3s as per CSS)
		const timer = setTimeout(() => {
			setVisible(false)
			onComplete?.(message.id)
		}, 3000)

		return () => clearTimeout(timer)
	}, [message.id, onComplete])

	if (!visible) return null

	const className = ['FCT', message.type === 'block' && 'FCT--block', message.type === 'heal' && 'FCT--heal']
		.filter(Boolean)
		.join(' ')

	const prefix = message.type === 'damage' ? '-' : message.type === 'heal' ? '+' : ''
	const color =
		message.type === 'damage' ? 'var(--red, #ff4444)' : message.type === 'heal' ? 'var(--green, #44ff44)' : undefined

	return (
		<p className={className} style={color ? {color} : undefined}>
			{prefix}
			{message.value}
		</p>
	)
}

// Helper to generate unique IDs
let fctIdCounter = 0
export function createFCTMessage(value: number, type: FCTMessage['type']): FCTMessage {
	return {
		id: `fct-${++fctIdCounter}`,
		value,
		type,
	}
}
