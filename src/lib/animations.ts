'use client'

import gsap from 'gsap'
import {Draggable} from 'gsap/Draggable'
import {Flip} from 'gsap/Flip'

// This file contains some reusable animations/effects.
// https://greensock.com/cheatsheet/

// Don't forget to register plugins.
if (typeof window !== 'undefined') {
	gsap.registerPlugin(Draggable, Flip)

	// Fly in the cards from the left (draw pile) to your hand.
	gsap.registerEffect({
		name: 'dealCards',
		effect: (targets: gsap.TweenTarget, config: {duration: number; delay: number}) => {
			const x = window.innerWidth
			gsap.killTweensOf(targets)
			gsap.set(targets, {
				rotation: -25,
				x: -x,
				y: 100,
				scale: 0.5,
				opacity: 1,
			})
			return gsap.to(targets, {
				duration: config.duration,
				delay: config.delay,
				scale: 1,
				x: 0,
				y(index: number) {
					const offset = index - 2
					return offset * offset * 5
				},
				rotation(index: number) {
					const offset = index - 2
					return offset * 2
				},
				stagger: -0.1,
				ease: 'back.out(0.3)',
			})
		},
		defaults: {
			delay: 0.1,
			duration: 0.4,
		},
	})

	// Flies all cards in your hand to the right, towards discard pile.
	gsap.registerEffect({
		name: 'discardHand',
		effect: (targets: gsap.TweenTarget, config: {onComplete?: () => void}) => {
			gsap.killTweensOf(targets)
			const x = window.innerWidth
			return gsap.to(targets, {
				duration: 0.4,
				x,
				rotation: 25,
				stagger: -0.05,
				scale: 0.5,
				ease: 'power2.out',
				onComplete: config.onComplete,
			})
		},
	})

	// This throws the card out towards the discard pile in the bottom right corner.
	gsap.registerEffect({
		name: 'playCard',
		effect: (targets: gsap.TweenTarget, config: {onComplete?: () => void}) => {
			const tl = gsap.timeline()
			return tl
				.to(targets, {
					duration: 1.5,
					y: '-=80',
					rotation: 50,
					scale: 0.8,
					ease: 'power3.out',
				})
				.to(targets, {
					delay: -1.3,
					duration: 0.8,
					scale: 0.5,
					rotation: 80,
					x: window.innerWidth * 1.2,
					y: window.innerHeight,
					ease: 'power3.inOut',
					onComplete: config.onComplete,
				})
		},
	})

	// This throws the card out towards the discard pile in the bottom right corner.
	gsap.registerEffect({
		name: 'addCardToDeck',
		effect: (targets: gsap.TweenTarget, config: {onComplete?: () => void}) => {
			const tl = gsap.timeline()
			return tl.to(targets, {
				duration: 1,
				x: '+=80',
				y: '-=80',
				rotation: 50,
				scale: 0.4,
				ease: 'power3.out',
				onComplete: config.onComplete,
			})
		},
	})
}

export {gsap, Draggable, Flip}
export default gsap
