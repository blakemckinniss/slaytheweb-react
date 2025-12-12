'use client'

import {type KeyboardEvent, useCallback, useEffect, useRef, useState} from 'react'
import type {Game} from '@/game'
import {
	createNewGame,
	getCurrRoom,
	initGame,
	isCurrRoomCompleted,
	isDungeonCompleted,
	isDungeonDeckComplete,
} from '@/game'
import type {FutureAction} from '@/game/action-manager'
import gsap, {Flip} from '@/lib/animations'
import enableDragDrop from '@/lib/dragdrop'
import * as sounds from '@/lib/sounds'
import type {Card, Room, State} from '@/types'
import {CampfireRoom} from './CampfireRoom'
import {Cards} from './Cards'
import {Console} from './Console'
import {DungeonStats} from './DungeonStats'
import {Menu} from './Menu'
import {Overlay, OverlayWithButton} from './Overlays'
import {PathChoice} from './PathChoice'
import {Monster, Player} from './Player'
import {SlayMap} from './SlayMap'
import {VictoryRoom} from './VictoryRoom'

interface SelectedDeck {
	name: string
	cards: string[]
}

interface GameScreenProps {
	selectedDeck: SelectedDeck | null
	onWin: () => void
	onLose: () => void
}

export function GameScreen({selectedDeck, onWin, onLose}: GameScreenProps) {
	const [state, setState] = useState<State | null>(null)
	const [_didPickCard, setDidPickCard] = useState<Card | null>(null)
	const [_overlayIndex, setOverlayIndex] = useState(11)
	const [debugMode, setDebugMode] = useState(false)
	const [freeMapNav, setFreeMapNav] = useState(false)
	const gameRef = useRef<Game | null>(null)
	const containerRef = useRef<HTMLDivElement>(null)

	// Animate cards being dealt to hand
	const dealCards = useCallback(() => {
		const container = containerRef.current
		if (!container) return
		const cards = container.querySelectorAll('.Hand .Card')
		if (!cards?.length) return
		gsap.effects.dealCards(cards)
		sounds.startTurn()
	}, [])

	// Initialize game
	useEffect(() => {
		try {
			initGame() // Ensure game module is initialized
			sounds.init() // Initialize audio context
			const urlParams = new URLSearchParams(window.location.search)
			const game = createNewGame()
			gameRef.current = game

			// Set custom deck if selected
			if (selectedDeck) {
				game.enqueue({type: 'setDeck', cardNames: selectedDeck.cards})
				game.dequeue()
			}

			const isDebug = urlParams.has('debug')
			setDebugMode(isDebug)

			// Use legacy map mode if ?map is in URL, otherwise use dungeon deck
			const useLegacyMap = urlParams.has('map')
			if (useLegacyMap) {
				if (isDebug) {
					setFreeMapNav(true)
					const roomIndex = game.state.dungeon?.graph[1].findIndex((r) => r.room) ?? 0
					game.enqueue({type: 'move', move: {y: 1, x: roomIndex}})
					game.dequeue()
				}
			} else {
				// Initialize dungeon deck and draw first choices
				game.enqueue({type: 'initDungeonDeck'})
				game.dequeue()
				game.enqueue({type: 'drawRoomChoices'})
				game.dequeue()
			}

			if (urlParams.has('iddqd')) {
				game.enqueue({type: 'iddqd'})
				game.dequeue()
			}

			setState(game.state)
			sounds.startGame()
		} catch (err) {
			console.error('Failed to initialize game:', err)
		}
	}, [selectedDeck])

	const update = useCallback((callback?: () => void) => {
		if (!gameRef.current) return
		gameRef.current.dequeue()
		setState(gameRef.current.state)
		callback?.()
	}, [])

	const playCard = useCallback(
		(cardId: string, target: string, cardEl?: HTMLElement) => {
			if (!gameRef.current || !state) return
			const card = state.hand.find((c) => c.id === cardId)
			if (!card) return

			const container = containerRef.current
			gameRef.current.enqueue({type: 'playCard', card, target})

			// Get Flip state for hand animation
			const supportsFlip = typeof Flip !== 'undefined'
			let flipState: Flip.FlipState | undefined
			if (supportsFlip && container) {
				flipState = Flip.getState('.Hand .Card')
			}

			// Create animated clone if we have the card element
			if (cardEl && container) {
				const clone = cardEl.cloneNode(true) as HTMLElement
				const cardRect = cardEl.getBoundingClientRect()
				clone.style.position = 'absolute'
				clone.style.width = `${cardEl.offsetWidth}px`
				clone.style.height = `${cardEl.offsetHeight}px`
				clone.style.top = `${window.scrollY + cardRect.top}px`
				clone.style.left = `${window.scrollX + cardRect.left}px`
				clone.style.transform = ''
				clone.style.zIndex = '1000'
				container.appendChild(clone)

				// Animate clone away
				gsap.effects.playCard(clone, {
					onComplete: () => clone.parentNode?.removeChild(clone),
				})
			}

			sounds.playCard()
			update(() => {
				// Reposition remaining hand cards
				if (supportsFlip && flipState) {
					Flip.from(flipState, {
						duration: 0.3,
						ease: 'power3.inOut',
						absolute: true,
					})
				}
			})
		},
		[state, update],
	)

	// Enable drag-drop for cards in hand
	const setupDragDrop = useCallback(() => {
		const container = containerRef.current
		if (!container) return
		enableDragDrop(container, playCard)
	}, [playCard])

	// Deal cards animation after state updates with new hand
	useEffect(() => {
		if (state?.hand?.length) {
			// Small delay to ensure DOM is rendered, then animate and enable drag
			requestAnimationFrame(() => {
				dealCards()
				// Enable drag-drop after animation completes
				setTimeout(setupDragDrop, 500)
			})
		}
	}, [state?.hand?.length, dealCards, setupDragDrop])

	const endTurn = useCallback(() => {
		if (!gameRef.current || !state) return
		const room = getCurrRoom(state)
		const didWin = isCurrRoomCompleted(state)
		const didWinEntireGame = isDungeonCompleted(state)
		if (!didWinEntireGame && didWin && room.type === 'monster') return

		sounds.endTurn()

		// Animate cards flying to discard pile
		const container = containerRef.current
		if (container) {
			gsap.effects.discardHand('.Hand .Card', {
				onComplete: () => {
					gameRef.current?.enqueue({type: 'endTurn'})
					update(dealCards)
				},
			})
		} else {
			gameRef.current.enqueue({type: 'endTurn'})
			update(dealCards)
		}
	}, [state, update, dealCards])

	const toggleOverlay = useCallback((selector: string) => {
		const el = containerRef.current?.querySelector(selector) as HTMLElement
		if (el) {
			el.toggleAttribute('open')
			setOverlayIndex((i) => {
				el.style.zIndex = String(i)
				return i + 1
			})
		}
	}, [])

	const handleMapMove = useCallback(
		(move: {x: number; y: number}) => {
			if (!gameRef.current) return
			toggleOverlay('#Map')
			setDidPickCard(null)
			gameRef.current.enqueue({type: 'move', move})
			update()
		},
		[toggleOverlay, update],
	)

	const handlePlayerReward = useCallback(
		(_choice: string, card: Card) => {
			if (!gameRef.current) return
			gameRef.current.enqueue({type: 'addCardToDeck', card})
			setDidPickCard(card)
			update()
			toggleOverlay('#Map')
		},
		[update, toggleOverlay],
	)

	const handleCampfireChoice = useCallback(
		(choice: string, reward?: Card | number) => {
			if (!gameRef.current) return
			if (choice === 'rest') {
				const healAmount = Math.floor(gameRef.current.state.player.maxHealth * 0.3)
				gameRef.current.enqueue({type: 'addHealth', target: 'player', amount: healAmount})
			}
			if (choice === 'upgradeCard' && reward) {
				gameRef.current.enqueue({type: 'upgradeCard', card: reward as Card})
			}
			if (choice === 'removeCard' && reward) {
				gameRef.current.enqueue({type: 'removeCard', card: reward as Card})
			}
			gameRef.current.enqueue({type: 'makeCampfireChoice', choice, reward})
			update()
			update()
			// If using dungeon deck, draw next choices; otherwise show map
			if (gameRef.current.state.dungeonDeck) {
				gameRef.current.enqueue({type: 'clearCurrentRoom'})
				gameRef.current.dequeue()
				gameRef.current.enqueue({type: 'drawRoomChoices'})
				update()
			} else {
				toggleOverlay('#Map')
			}
		},
		[update, toggleOverlay],
	)

	const handleSelectRoom = useCallback(
		(cardId: string) => {
			if (!gameRef.current) return
			gameRef.current.enqueue({type: 'selectRoom', cardId})
			update()
		},
		[update],
	)

	const handleContinueAfterVictory = useCallback(() => {
		if (!gameRef.current) return
		// If using dungeon deck, draw next choices; otherwise show map
		if (gameRef.current.state.dungeonDeck) {
			gameRef.current.enqueue({type: 'clearCurrentRoom'})
			gameRef.current.dequeue()
			gameRef.current.enqueue({type: 'drawRoomChoices'})
			update()
		} else {
			toggleOverlay('#Map')
		}
	}, [update, toggleOverlay])

	const handleShortcuts = useCallback(
		(event: KeyboardEvent) => {
			const target = event.target as HTMLElement
			const isTyping = ['INPUT', 'TEXTAREA'].includes(target.nodeName)
			if (isTyping) return

			const {key} = event
			const keymap: Record<string, () => void> = {
				e: endTurn,
				Escape: () => {
					event.preventDefault()
					const container = containerRef.current
					if (!container) return
					const openOverlays = container.querySelectorAll(
						'#Deck[open], #DrawPile[open], #DiscardPile[open], #Map[open], #ExhaustPile[open], #Console[open]',
					)
					if (openOverlays.length > 0) {
						openOverlays.forEach((el) => el.removeAttribute('open'))
					} else {
						toggleOverlay('#Menu')
					}
				},
				d: () => toggleOverlay('#Deck'),
				a: () => toggleOverlay('#DrawPile'),
				s: () => toggleOverlay('#DiscardPile'),
				m: () => toggleOverlay('#Map'),
				x: () => toggleOverlay('#ExhaustPile'),
				'`': () => toggleOverlay('#Console'),
			}
			keymap[key]?.()
		},
		[endTurn, toggleOverlay],
	)

	const undo = useCallback(() => {
		if (!gameRef.current) return
		gameRef.current.undo()
		setState(gameRef.current.state)
	}, [])

	const redo = useCallback(() => {
		if (!gameRef.current) return
		gameRef.current.redo()
		setState(gameRef.current.state)
	}, [])

	const runAction = useCallback(
		(actionType: string, params?: Record<string, unknown>) => {
			if (!gameRef.current) return
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			gameRef.current.enqueue({type: actionType as any, ...params})
			update()
		},
		[update],
	)

	// Support both legacy dungeon and new dungeonDeck modes
	const useDungeonDeck = Boolean(state?.dungeonDeck)
	if (!state?.player || (!state.dungeon && !state.dungeonDeck)) return null

	// Get current room from either system
	const dungeonDeckRoom = state.dungeonDeck?.selectedRoom?.room
	const room: Room | null = useDungeonDeck ? (dungeonDeckRoom ?? null) : getCurrRoom(state)

	// Determine what to show
	const showPathChoice = useDungeonDeck && state.dungeonDeck?.currentChoices.length && !dungeonDeckRoom
	const showCombat = room?.type === 'monster' || room?.type === 'elite' || room?.type === 'boss'
	const isDead = state.player.currentHealth < 1
	const didWin = room ? isCurrRoomCompleted(state) : false
	const didWinEntireGame = useDungeonDeck ? isDungeonDeckComplete(state) : isDungeonCompleted(state)
	const floorIndex = useDungeonDeck ? (state.dungeonDeck?.floor ?? 0) : (state.dungeon?.y ?? 0)

	return (
		<div className="App" onKeyDown={handleShortcuts} ref={containerRef}>
			<figure className="App-background" data-room-index={floorIndex} />

			{isDead && (
				<Overlay middle>
					<div className="Container">
						<h1 style={{textAlign: 'center'}}>You are dead</h1>
						{state.dungeon && <DungeonStats dungeon={state.dungeon} />}
						{state.dungeonDeck && <p style={{textAlign: 'center'}}>Floor {state.dungeonDeck.floor}</p>}
						<button type="button" className="Button" onClick={onLose}>
							Try again?
						</button>
					</div>
				</Overlay>
			)}

			{state.won && (
				<Overlay middle>
					<div className="Container Container--center">
						<h1 style={{textAlign: 'center'}}>You won!</h1>
						{state.dungeon && <DungeonStats dungeon={state.dungeon} />}
						{state.dungeonDeck && <p style={{textAlign: 'center'}}>Completed in {state.dungeonDeck.floor} floors</p>}
						<p style={{textAlign: 'center'}}>
							<button type="button" className="Button" onClick={onWin}>
								Continue
							</button>
						</p>
					</div>
				</Overlay>
			)}

			{/* PathChoice: CYOA room selection (replaces StartRoom and map navigation) */}
			{showPathChoice && state.dungeonDeck && (
				<Overlay middle>
					<PathChoice dungeonDeck={state.dungeonDeck} onSelectRoom={handleSelectRoom} />
				</Overlay>
			)}

			{/* Legacy StartRoom (only for map mode) */}
			{!useDungeonDeck && room?.type === 'start' && (
				<Overlay middle>
					<div className="StartRoom">
						<h2>👣 The Journey Begins</h2>
						<p>You stand at the entrance of the dungeon. Prepare yourself for battle.</p>
						<button type="button" className="Button primary" onClick={() => toggleOverlay('#Map')}>
							Enter the Dungeon →
						</button>
					</div>
				</Overlay>
			)}

			{room?.type === 'campfire' && (
				<Overlay middle>
					<CampfireRoom
						gameState={state}
						onChoose={handleCampfireChoice}
						onContinue={useDungeonDeck ? handleContinueAfterVictory : () => toggleOverlay('#Map')}
					/>
				</Overlay>
			)}

			{!didWinEntireGame && didWin && showCombat && (
				<Overlay middle>
					<VictoryRoom
						gameState={state}
						onSelectCard={(card) => handlePlayerReward('addCard', card)}
						onContinue={handleContinueAfterVictory}
					/>
				</Overlay>
			)}

			{showCombat && room && (
				<>
					<div className="Targets Split">
						<div className="Targets-group">
							<Player model={state.player} name="Player" />
						</div>
						<div className="Targets-group">
							{room.monsters?.map((monster, i) => (
								<Monster key={i} model={monster} index={i} />
							))}
						</div>
					</div>

					<div className={`Split ${!state.player.currentEnergy ? 'no-energy' : ''}`}>
						<div className="EnergyBadge">
							<span
								className="tooltipped tooltipped-e tooltipped-multiline"
								aria-label="Cards cost energy and this badge shows how much you have left this turn."
							>
								{state.player.currentEnergy}/{state.player.maxEnergy}
							</span>
						</div>
						<p className="Actions">
							<button type="button" className="Button EndTurn" onClick={endTurn}>
								<u>E</u>nd turn
							</button>
						</p>
					</div>

					<div className="Hand">
						<Cards cards={state.hand} gameState={state} onPlayCard={playCard} />
					</div>
				</>
			)}

			<OverlayWithButton id="Menu" position="topleft">
				<button onClick={() => toggleOverlay('#Menu')}>
					<u>Esc</u>ape
				</button>
				<div className="Overlay-content">
					<Menu
						gameState={state}
						game={gameRef.current}
						onUndo={undo}
						onOpenConsole={() => toggleOverlay('#Console')}
					/>
				</div>
			</OverlayWithButton>

			{/* Map overlay - only for legacy dungeon mode */}
			{!useDungeonDeck && state.dungeon && (
				<OverlayWithButton id="Map" position="topright">
					<button onClick={() => toggleOverlay('#Map')}>
						<u>M</u>ap
					</button>
					<div className="Overlay-content">
						<SlayMap
							dungeon={state.dungeon}
							x={state.dungeon.x}
							y={state.dungeon.y}
							debug={debugMode}
							freeNavigation={freeMapNav}
							onSelect={handleMapMove}
						/>
					</div>
				</OverlayWithButton>
			)}

			<OverlayWithButton id="Deck" position="topright2">
				<button
					className="tooltipped tooltipped-se"
					aria-label="All the cards you own"
					onClick={() => toggleOverlay('#Deck')}
				>
					<u>D</u>eck {state.deck.length}
				</button>
				<div className="Overlay-content">
					<Cards cards={state.deck} gameState={state} />
				</div>
			</OverlayWithButton>

			<OverlayWithButton id="DrawPile" position="bottomleft">
				<button
					type="button"
					className="tooltipped tooltipped-ne"
					aria-label="The cards you'll draw next"
					onClick={() => toggleOverlay('#DrawPile')}
				>
					Dr<u>a</u>w pile {state.drawPile.length}
				</button>
				<div className="Overlay-content">
					<Cards cards={state.drawPile} gameState={state} />
				</div>
			</OverlayWithButton>

			<OverlayWithButton id="ExhaustPile" position="topleft2">
				<button
					type="button"
					className="tooltipped tooltipped-se"
					aria-label="Exhausted cards"
					onClick={() => toggleOverlay('#ExhaustPile')}
				>
					E<u>x</u>haust {state.exhaustPile.length}
				</button>
				<div className="Overlay-content">
					<Cards cards={state.exhaustPile} gameState={state} />
				</div>
			</OverlayWithButton>

			<OverlayWithButton id="DiscardPile" position="bottomright">
				<button
					type="button"
					className="tooltipped tooltipped-nw tooltipped-multiline"
					aria-label="Cards you've already played"
					onClick={() => toggleOverlay('#DiscardPile')}
				>
					Di<u>s</u>card {state.discardPile.length}
				</button>
				<div className="Overlay-content">
					<Cards cards={state.discardPile} gameState={state} />
				</div>
			</OverlayWithButton>

			<Overlay id="Console">
				<Console
					game={gameRef.current}
					gameState={state}
					onUndo={undo}
					onRedo={redo}
					onRunAction={runAction}
					freeMapNav={freeMapNav}
					onToggleFreeMapNav={() => setFreeMapNav((v) => !v)}
					onClose={() => toggleOverlay('#Console')}
				/>
			</Overlay>
		</div>
	)
}
