'use client'

import Image from 'next/image'
import {useEffect, useRef, useState} from 'react'
import type {Monster as MonsterType, Player as PlayerType} from '@/types'
import {createFCTMessage, FCT, type FCTMessage} from './FCT'

interface PlayerProps {
	model: PlayerType
	name: string
}

export function Player({model, name}: PlayerProps) {
	const healthPercentage = (model.currentHealth / model.maxHealth) * 100
	const hasBlock = model.block > 0
	const [fctMessages, setFctMessages] = useState<FCTMessage[]>([])
	const prevHealth = useRef(model.currentHealth)
	const prevBlock = useRef(model.block)

	// Detect health/block changes and show FCT
	useEffect(() => {
		const healthDiff = model.currentHealth - prevHealth.current
		const blockDiff = model.block - prevBlock.current

		if (healthDiff < 0) {
			// Took damage
			setFctMessages((msgs) => [...msgs, createFCTMessage(Math.abs(healthDiff), 'damage')])
		} else if (healthDiff > 0) {
			// Healed
			setFctMessages((msgs) => [...msgs, createFCTMessage(healthDiff, 'heal')])
		}

		if (blockDiff > 0) {
			// Gained block
			setFctMessages((msgs) => [...msgs, createFCTMessage(blockDiff, 'block')])
		}

		prevHealth.current = model.currentHealth
		prevBlock.current = model.block
	}, [model.currentHealth, model.block])

	const handleFCTComplete = (id: string) => {
		setFctMessages((msgs) => msgs.filter((m) => m.id !== id))
	}

	return (
		<div className="Target Player" data-type="player">
			<FCT messages={fctMessages} onComplete={handleFCTComplete} />
			<div className="Target-header">
				<div className="Target-intents" />
				<Powers powers={model.powers} />
			</div>
			<figure className="Target-sprite">
				<Image src="/images/characters/player.png" alt={name} width={64} height={64} priority />
			</figure>
			<div className={`Healthbar${hasBlock ? ' Healthbar--hasBlock' : ''}`}>
				<div className="Healthbar-bar" style={{width: `${healthPercentage}%`}} />
				{hasBlock && <div className="Healthbar-blockBar" style={{width: '100%'}} />}
				<p className="Healthbar-label">
					<span>
						{model.currentHealth}/{model.maxHealth}
					</span>
					{hasBlock && <span className="block"> 🛡️{model.block}</span>}
				</p>
			</div>
		</div>
	)
}

interface MonsterProps {
	model: MonsterType
	index?: number
}

export function Monster({model, index = 0}: MonsterProps) {
	const healthPercentage = (model.currentHealth / model.maxHealth) * 100
	const isDead = model.currentHealth < 1
	const intent = model.intents[model.nextIntent]
	const hasBlock = model.block > 0
	const [fctMessages, setFctMessages] = useState<FCTMessage[]>([])
	const prevHealth = useRef(model.currentHealth)
	const prevBlock = useRef(model.block)

	// Detect health/block changes and show FCT
	useEffect(() => {
		const healthDiff = model.currentHealth - prevHealth.current
		const blockDiff = model.block - prevBlock.current

		if (healthDiff < 0) {
			// Took damage
			setFctMessages((msgs) => [...msgs, createFCTMessage(Math.abs(healthDiff), 'damage')])
		} else if (healthDiff > 0) {
			// Healed
			setFctMessages((msgs) => [...msgs, createFCTMessage(healthDiff, 'heal')])
		}

		if (blockDiff > 0) {
			// Gained block
			setFctMessages((msgs) => [...msgs, createFCTMessage(blockDiff, 'block')])
		}

		prevHealth.current = model.currentHealth
		prevBlock.current = model.block
	}, [model.currentHealth, model.block])

	const handleFCTComplete = (id: string) => {
		setFctMessages((msgs) => msgs.filter((m) => m.id !== id))
	}

	if (isDead) return null

	return (
		<div className={`Target Monster${isDead ? ' Target--isDead' : ''}`} data-type="enemy" data-index={index}>
			<FCT messages={fctMessages} onComplete={handleFCTComplete} />
			<div className="Target-header">
				<div className="Target-intents">
					{intent && (
						<>
							{intent.damage && <span className="Target-intent">⚔️ {intent.damage}</span>}
							{intent.block && <span className="Target-intent">🛡️ {intent.block}</span>}
							{intent.vulnerable && <span className="Target-intent">💔</span>}
							{intent.weak && <span className="Target-intent">😵</span>}
						</>
					)}
				</div>
				<Powers powers={model.powers} />
			</div>
			<figure className="Target-sprite">
				{model.sprite ? (
					<div className="Sprite" data-sprite={model.sprite} />
				) : (
					<div className="Monster-placeholder">{model.name?.[0] ?? '?'}</div>
				)}
			</figure>
			<div className={`Healthbar${hasBlock ? ' Healthbar--hasBlock' : ''}`}>
				<div className="Healthbar-bar" style={{width: `${healthPercentage}%`}} />
				{hasBlock && <div className="Healthbar-blockBar" style={{width: '100%'}} />}
				<p className="Healthbar-label">
					<span>
						{model.currentHealth}/{model.maxHealth}
					</span>
					{hasBlock && <span className="block"> 🛡️{model.block}</span>}
				</p>
			</div>
		</div>
	)
}

interface PowersProps {
	powers: Record<string, number | undefined>
}

function Powers({powers}: PowersProps) {
	const activePowers = Object.entries(powers).filter(([_, value]) => value && value > 0)
	if (activePowers.length === 0) return null

	return (
		<div className="Powers">
			{activePowers.map(([name, stacks]) => (
				<span key={name} className={`Power Power--${name}`} title={name}>
					{getPowerIcon(name)} {stacks}
				</span>
			))}
		</div>
	)
}

function getPowerIcon(name: string): string {
	const icons: Record<string, string> = {
		vulnerable: '💔',
		weak: '😵',
		strength: '💪',
		regen: '💚',
		poison: '☠️',
	}
	return icons[name] ?? '✨'
}
