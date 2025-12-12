'use client'

import type {ReactNode} from 'react'

interface OverlayProps {
	id?: string
	children: ReactNode
	middle?: boolean
}

export function Overlay({id, children, middle}: OverlayProps) {
	return (
		<div id={id} className={`Overlay ${middle ? 'Overlay--middle' : ''}`}>
			<div className="Overlay-content">{children}</div>
			<figure className="Overlay-bg" />
		</div>
	)
}

type Position = 'topleft' | 'topleft2' | 'topright' | 'topright2' | 'bottomleft' | 'bottomright'

interface OverlayWithButtonProps {
	id: string
	position: Position
	children: ReactNode
}

export function OverlayWithButton({id, position, children}: OverlayWithButtonProps) {
	return (
		<div id={id} className={`Overlay Overlay--${position}`}>
			{children}
			<figure className="Overlay-bg" />
		</div>
	)
}
