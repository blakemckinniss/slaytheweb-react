'use client'

import {getSpriteStyle} from '@/utils/sprites'

type SpriteSheet = 'monsters' | 'animals' | 'rogues' | 'items' | 'tiles'

interface ImgSpriteProps {
	/** Row index in spritesheet */
	row: number
	/** Column index in spritesheet */
	col: number
	/** Which spritesheet to use (default: monsters) */
	sheet?: SpriteSheet
	/** Scale multiplier - 1=32px, 2=64px (default: 2) */
	scale?: number
	/** Additional CSS class names */
	className?: string
}

/**
 * Renders a sprite from the 32rogues sprite pack.
 * Sprites are 32x32px in a grid layout.
 *
 * @example
 * <ImgSprite row={0} col={2} sheet="monsters" />
 * <ImgSprite row={6} col={2} scale={3} />
 */
export function ImgSprite({row, col, sheet = 'monsters', scale = 2, className = ''}: ImgSpriteProps) {
	const style = getSpriteStyle(row, col, sheet, scale)
	const classes = ['sprite', className].filter(Boolean).join(' ')

	return <span className={classes} style={style} role="img" aria-hidden="true" />
}
