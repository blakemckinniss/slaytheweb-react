'use client'

import {Draggable} from 'gsap/Draggable'
import {cardHasValidTarget, getTargetStringFromElement} from '@/game/utils-state'
import gsap from './animations'
import * as sounds from './sounds'

/** Class to add to the element we are dragging over */
const overClass = 'is-dragOver'
/** Class to add to the card being dragged (disables CSS transitions) */
const draggingClass = 'is-dragging'

/** Makes the card fly back into the hand */
function animateCardToHand(draggable: Draggable): gsap.core.Tween {
	return gsap.to(draggable.target, {x: draggable.startX, y: draggable.startY, zIndex: 0})
}

/**
 * This gets called continuously while dragging a card
 */
function canDropOnTarget(target: HTMLElement, targetEl: HTMLElement | null): boolean {
	if (!targetEl) return false
	const hasValidTarget = cardHasValidTarget(
		target.getAttribute('data-card-target') || '',
		getTargetStringFromElement(targetEl),
	)
	const targetIsDead = targetEl.classList.contains('Target--isDead')
	return hasValidTarget && !targetIsDead
}

export type AfterReleaseCallback = (cardId: string, targetString: string, cardEl: HTMLElement) => void

/**
 * Enables drag and drop for cards in a container
 */
export default function enableDragDrop(container: Element, afterRelease: AfterReleaseCallback): void {
	const targets = container.querySelectorAll<HTMLElement>('.Target')
	const cards = container.querySelectorAll<HTMLElement>('.Hand .Card')

	cards.forEach((card) => {
		Draggable.create(card, {
			onDragStart(this: Draggable) {
				const cardEl = this.target as HTMLElement
				// Kill any animations trying to move this card
				gsap.killTweensOf(this.target)
				// Add dragging class to disable CSS transitions (they fight GSAP)
				cardEl.classList.add(draggingClass)
				// Reset to proper hand position
				;(this as unknown as {startX: number}).startX = 0
				;(this as unknown as {startY: number}).startY = 0
				sounds.selectCard()
			},

			onDrag(this: Draggable) {
				const cardEl = this.target as HTMLElement

				if (cardEl.hasAttribute('disabled')) {
					;(this.endDrag as () => void)()
				}

				for (const targetEl of targets) {
					if (this.hitTest(targetEl, '40%') && canDropOnTarget(cardEl, targetEl)) {
						targetEl.classList.add(overClass)
					} else {
						targetEl.classList.remove(overClass)
					}
				}
			},

			onRelease(this: Draggable) {
				const cardEl = this.target as HTMLElement

				// Remove dragging class (re-enables CSS transitions)
				cardEl.classList.remove(draggingClass)

				// Find the (first) DOM element we dropped the card on.
				let targetEl: HTMLElement | undefined
				for (const t of targets) {
					if (this.hitTest(t, '40%')) {
						targetEl = t
						break
					}
				}

				// Either trigger the callback with valid target, or animate the card back.
				if (targetEl && canDropOnTarget(cardEl, targetEl)) {
					const targetString = getTargetStringFromElement(targetEl)
					const cardId = cardEl.dataset.cardId
					if (cardId) {
						afterRelease(cardId, targetString, cardEl)
					}
				} else {
					animateCardToHand(this)
					sounds.cardToHand()
				}

				// Remove active class from any other targets.
				targets.forEach((t) => {
					t.classList.remove(overClass)
				})
			},
		})
	})
}
