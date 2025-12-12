import {produce} from 'immer'
import type {Card, CardAction, Dungeon, DungeonDeck, Position, Powers, State} from '@/types'
import {clamp, shuffle} from '@/utils'
import {CardTargets, createCard} from './cards'
import {conditionsAreValid} from './conditions'
import {
	clearSelectedRoom,
	createDungeonDeck,
	drawRoomChoices as drawDungeonRoomChoices,
	selectRoomCard,
} from './dungeon-deck'
import powers from './powers'
import {getCurrRoom, getRoomTargets, isDungeonCompleted} from './utils-state'

// Dungeon creator will be set by content module
let createDefaultDungeon: () => Dungeon = () => {
	throw new Error('Dungeon creator not initialized. Call initGame() first.')
}

export function setDungeonCreator(creator: () => Dungeon): void {
	console.log('[game] setDungeonCreator called')
	createDefaultDungeon = creator
}

/**
 * Everything starts here.
 */
function createNewState(): State {
	return {
		turn: 1,
		deck: [],
		drawPile: [],
		hand: [],
		discardPile: [],
		exhaustPile: [],
		player: {
			maxEnergy: 3,
			currentEnergy: 3,
			maxHealth: 72,
			currentHealth: 72,
			block: 0,
			powers: {},
		},
		dungeon: undefined,
		createdAt: Date.now(),
		endedAt: undefined,
		won: false,
		didCheat: false,
	}
}

/**
 * By default a new game doesn't come with a dungeon.
 */
function setDungeon(state: State, dungeon?: Dungeon): State {
	const d = dungeon ?? createDefaultDungeon()
	return {...state, dungeon: d}
}

/**
 * Draws a "starter" deck to your discard pile.
 */
function addStarterDeck(state: State): State {
	const deck = [
		createCard('Defend'),
		createCard('Defend'),
		createCard('Defend'),
		createCard('Defend'),
		createCard('Strike'),
		createCard('Strike'),
		createCard('Strike'),
		createCard('Strike'),
		createCard('Strike'),
		createCard('Bash'),
	]
	return produce(state, (draft) => {
		draft.deck = deck
		draft.drawPile = shuffle(deck)
	})
}

/**
 * Move X cards from deck to hand.
 */
function drawCards(state: State, options?: {amount?: number}): State {
	const amount = options?.amount ?? 5
	return produce(state, (draft) => {
		// When there aren't enough cards to draw, recycle all cards from discard pile
		if (state.drawPile.length < amount) {
			draft.drawPile = shuffle([...state.drawPile, ...state.discardPile])
			draft.discardPile = []
		}
		const newCards = draft.drawPile.slice(0, amount)
		draft.hand = [...draft.hand, ...newCards]
		draft.drawPile = draft.drawPile.slice(amount)
	})
}

/**
 * Adds a card (from nowhere) directly to your hand.
 */
function addCardToHand(state: State, {card}: {card: Card}): State {
	return produce(state, (draft) => {
		draft.hand = [...draft.hand, card]
	})
}

/**
 * Discard a single card from your hand.
 */
function discardCard(state: State, {card}: {card: Card}): State {
	return produce(state, (draft) => {
		draft.hand = state.hand.filter((c) => c.id !== card.id)
		if (card.exhaust) {
			draft.exhaustPile = [...draft.exhaustPile, card]
		} else {
			draft.discardPile = [...draft.discardPile, card]
		}
	})
}

/**
 * Discard all cards in your hand.
 */
function discardHand(state: State): State {
	return produce(state, (draft) => {
		draft.discardPile = [...draft.discardPile, ...draft.hand]
		draft.hand = []
	})
}

/**
 * Remove a card from deck.
 */
function removeCard(state: State, {card}: {card: Card}): State {
	return produce(state, (draft) => {
		draft.deck = state.deck.filter((c) => c.id !== card.id)
	})
}

/**
 * Upgrades a card (everywhere it exists)
 */
function upgradeCard(state: State, {card}: {card: Card}): State {
	return produce(state, (draft) => {
		const upgradedCard = createCard(card.name, true)
		const piles = [draft.deck, draft.hand, draft.drawPile, draft.discardPile, draft.exhaustPile]
		piles.forEach((pile) => {
			const index = pile.findIndex((c) => c.id === card.id)
			if (index !== -1) pile[index] = upgradedCard
		})
	})
}

/**
 * Play a card
 */
function playCard(state: State, {card, target}: {card: Card; target?: string}): State {
	if (!card) throw new Error('No card to play')
	const finalTarget = target ?? card.target
	if (typeof finalTarget !== 'string') throw new Error(`Wrong target to play card: ${finalTarget},${card.target}`)
	if (finalTarget === 'enemy') throw new Error('Wrong target, did you mean "enemy0" or "allEnemies"?')
	if (state.player.currentEnergy < card.energy) throw new Error('Not enough energy to play card')

	let newState = discardCard(state, {card})
	newState = produce(newState, (draft) => {
		draft.player.currentEnergy = newState.player.currentEnergy - card.energy
		if (card.block) {
			draft.player.block = newState.player.block + card.block
		}
	})

	if (card.type === 'attack' || card.damage) {
		const newTarget = card.target === CardTargets.allEnemies ? card.target : finalTarget
		let amount = card.damage ?? 0
		if (newState.player.powers.strength) {
			amount = amount + (powers.strength.use?.(newState.player.powers.strength) ?? 0)
		}
		if (newState.player.powers.weak) {
			amount = powers.weak.use?.(amount) ?? amount
		}
		newState = removeHealth(newState, {target: newTarget, amount})
	}

	if (card.powers) newState = applyCardPowers(newState, {target: finalTarget, card})
	newState = useCardActions(newState, {target: finalTarget, card})

	return newState
}

/**
 * Runs through a list of actions and return the updated state.
 */
export function useCardActions(state: State, {target, card}: {target: string; card: Card}): State {
	if (!card.actions) return state

	let nextState = state

	card.actions.forEach((action: CardAction) => {
		if (action.conditions && !conditionsAreValid(state, action.conditions)) {
			return
		}

		const parameter = {...(action.parameter ?? {}), target}
		const actionFn = allActions[action.type as keyof typeof allActions]
		if (actionFn) {
			nextState = (actionFn as (s: State, p: unknown) => State)(nextState, {...parameter, card})
		}
	})

	return nextState
}

/**
 * Adds health to a "target".
 */
function addHealth(state: State, {target, amount}: {target: string; amount: number}): State {
	return produce(state, (draft) => {
		const targets = getRoomTargets(draft, target)
		targets.forEach((t) => {
			t.currentHealth = clamp(t.currentHealth + amount, 0, t.maxHealth)
		})
	})
}

/**
 * Adds regen to the player equal to the amount of damage dealt to all enemies.
 */
function addRegenEqualToAllDamage(state: State, {card}: {card: Card}): State {
	if (!card) throw new Error('missing card!')
	return produce(state, (draft) => {
		const room = getCurrRoom(state)
		const aliveMonsters = room.monsters?.filter((monster) => monster.currentHealth > 0) ?? []
		const regen = state.player.powers.regen ?? 0
		const totalDamage = aliveMonsters.length * (card.damage ?? 0)
		draft.player.powers.regen = totalDamage + regen
	})
}

/**
 * Removes any weak or vulnerable powers from the player.
 */
function removePlayerDebuffs(state: State): State {
	return produce(state, (draft) => {
		draft.player.powers.weak = 0
		draft.player.powers.vulnerable = 0
	})
}

/**
 * Adds energy to the player
 */
function addEnergyToPlayer(state: State, props?: {amount?: number}): State {
	const amount = props?.amount ?? 1
	return produce(state, (draft) => {
		draft.player.currentEnergy = draft.player.currentEnergy + amount
	})
}

/**
 * Removes health from a target, respecting vulnerable and block.
 */
function removeHealth(state: State, {target, amount = 0}: {target: string; amount?: number}): State {
	return produce(state, (draft) => {
		let dmg = amount
		getRoomTargets(draft, target).forEach((t) => {
			if (t.powers.vulnerable) dmg = powers.vulnerable.use?.(dmg) ?? dmg
			const amountAfterBlock = t.block - dmg
			if (amountAfterBlock < 0) {
				t.block = 0
				t.currentHealth = t.currentHealth + amountAfterBlock
			} else {
				t.block = amountAfterBlock
			}
			if (target === 'player' && t.currentHealth < 1) {
				draft.endedAt = Date.now()
			}
		})
	})
}

/**
 * Sets the health of a target
 */
function setHealth(state: State, {target, amount}: {target: string; amount: number}): State {
	return produce(state, (draft) => {
		getRoomTargets(draft, target).forEach((t) => {
			t.currentHealth = amount
		})
	})
}

/**
 * Used by playCard. Applies each power on the card.
 */
function applyCardPowers(state: State, {card, target}: {card: Card; target: string}): State {
	if (!card.powers) return state
	return produce(state, (draft) => {
		Object.entries(card.powers!).forEach(([name, stacks]) => {
			if (stacks === undefined) return

			if (card.target === CardTargets.player) {
				draft.player.powers[name] = (draft.player.powers[name] ?? 0) + stacks
			} else if (card.target === CardTargets.allEnemies) {
				const room = getCurrRoom(draft)
				room.monsters?.forEach((monster) => {
					if (monster.currentHealth < 1) return
					monster.powers[name] = (monster.powers[name] ?? 0) + stacks
				})
			} else if (target) {
				const index = Number(target.split('enemy')[1])
				const room = getCurrRoom(draft)
				const monster = room.monsters?.[index]
				if (monster && monster.currentHealth >= 1) {
					monster.powers[name] = (monster.powers[name] ?? 0) + stacks
				}
			}
		})
	})
}

/**
 * Helper to decrease all power stacks by one.
 */
function decreasePowers(pwrs: Powers): void {
	Object.entries(pwrs).forEach(([name, stacks]) => {
		if (stacks && stacks > 0) pwrs[name] = stacks - 1
	})
}

/**
 * Decrease player's power stacks.
 */
function decreasePlayerPowerStacks(state: State): State {
	return produce(state, (draft) => {
		decreasePowers(draft.player.powers)
	})
}

/**
 * Decrease monster's power stacks.
 */
function decreaseMonsterPowerStacks(state: State): State {
	return produce(state, (draft) => {
		getCurrRoom(draft).monsters?.forEach((monster) => {
			decreasePowers(monster.powers)
		})
	})
}

/**
 * End the current turn.
 */
function endTurn(state: State): State {
	let newState = discardHand(state)

	if (state.player.powers.regen) {
		newState = produce(newState, (draft) => {
			const amount = powers.regen.use?.(newState.player.powers.regen ?? 0) ?? 0
			let newHealth: number
			if (newState.player.currentHealth + amount > newState.player.maxHealth) {
				newHealth = newState.player.maxHealth
			} else {
				newHealth = addHealth(newState, {target: 'player', amount}).player.currentHealth
			}
			draft.player.currentHealth = newHealth
		})
	}

	newState = playMonsterActions(newState)
	newState = decreasePlayerPowerStacks(newState)
	newState = decreaseMonsterPowerStacks(newState)

	const isDead = newState.player.currentHealth < 0
	const didWin = isDungeonCompleted(newState)
	const gameOver = isDead || didWin

	newState = produce(newState, (draft) => {
		if (didWin) draft.won = true
		if (gameOver) {
			draft.endedAt = Date.now()
		}
	})

	if (!gameOver) newState = newTurn(newState)
	return newState
}

/**
 * Draws new cards, reset energy, remove player block.
 */
function newTurn(state: State): State {
	const newState = drawCards(state)
	return produce(newState, (draft) => {
		draft.turn++
		draft.player.currentEnergy = 3
		draft.player.block = 0
	})
}

/**
 * Ends an encounter.
 */
function endEncounter(state: State): State {
	const nextState = produce(state, (draft) => {
		draft.hand = []
		draft.discardPile = []
		draft.exhaustPile = []
		draft.drawPile = shuffle(draft.deck)
	})
	return drawCards(nextState)
}

/**
 * Run all monster intents in current room.
 */
function playMonsterActions(state: State): State {
	const room = getCurrRoom(state)
	if (!room.monsters) return state
	let nextState = state
	room.monsters.forEach((_monster, index) => {
		nextState = takeMonsterTurn(nextState, index)
	})
	return nextState
}

/**
 * Runs the "intent" for a single monster in the current room.
 */
function takeMonsterTurn(state: State, monsterIndex: number): State {
	return produce(state, (draft) => {
		const room = getCurrRoom(draft)
		const monster = room.monsters?.[monsterIndex]
		if (!monster) return

		monster.block = 0
		if (monster.currentHealth < 1) return

		const intent = monster.intents[monster.nextIntent ?? 0]
		if (!intent) return

		if (monster.nextIntent === monster.intents.length - 1) {
			monster.nextIntent = 0
		} else {
			monster.nextIntent++
		}

		if (intent.block) {
			monster.block = monster.block + intent.block
		}

		if (intent.damage) {
			let amount = intent.damage
			if (monster.powers.weak) amount = powers.weak.use?.(amount) ?? amount
			const updatedPlayer = removeHealth(draft as State, {target: 'player', amount}).player
			draft.player.block = updatedPlayer.block
			draft.player.currentHealth = updatedPlayer.currentHealth
			if (updatedPlayer.currentHealth < 1) {
				draft.endedAt = Date.now()
			}
		}

		if (intent.vulnerable) {
			draft.player.powers.vulnerable = (draft.player.powers.vulnerable ?? 0) + intent.vulnerable + 1
		}

		if (intent.weak) {
			draft.player.powers.weak = (draft.player.powers.weak ?? 0) + intent.weak + 1
		}
	})
}

/**
 * Adds a card to the deck.
 */
function addCardToDeck(state: State, {card}: {card: Card}): State {
	return produce(state, (draft) => {
		draft.deck = [...draft.deck, card]
	})
}

/**
 * Records a move on the dungeon map.
 */
function move(state: State, {move}: {move: Position}): State {
	const nextState = endEncounter(state)
	return produce(nextState, (draft) => {
		if (!draft.dungeon) return
		draft.player.powers = {}
		draft.player.currentEnergy = 3
		draft.player.block = 0
		draft.dungeon.graph[move.y][move.x].didVisit = true
		draft.dungeon.pathTaken.push([move.x, move.y])
		draft.dungeon.x = move.x
		draft.dungeon.y = move.y
	})
}

/**
 * Deals damage to a target equal to the current player's block.
 */
function dealDamageEqualToBlock(state: State, {target}: {target: string}): State {
	if (state.player.block) {
		return removeHealth(state, {target, amount: state.player.block})
	}
	return state
}

/**
 * Deals damage equal to the amount of vulnerable on the target.
 */
function dealDamageEqualToVulnerable(state: State, {target}: {target: string}): State {
	return produce(state, (draft) => {
		getRoomTargets(draft, target).forEach((t) => {
			if (t.powers.vulnerable) {
				t.currentHealth = t.currentHealth - t.powers.vulnerable
			}
		})
	})
}

/**
 * Deals damage equal to the amount of weak on the target.
 */
function dealDamageEqualToWeak(state: State, {target}: {target: string}): State {
	return produce(state, (draft) => {
		getRoomTargets(draft, target).forEach((t) => {
			if (t.powers.weak) {
				t.currentHealth = t.currentHealth - t.powers.weak
			}
		})
	})
}

/**
 * Sets a single power on a specific target
 */
function setPower(state: State, {target, power, amount}: {target: string; power: string; amount: number}): State {
	return produce(state, (draft) => {
		getRoomTargets(draft, target).forEach((t) => {
			t.powers[power] = amount
		})
	})
}

/**
 * Stores a campfire choice on the room
 */
function makeCampfireChoice(state: State, {choice, reward}: {choice: string; reward?: Card}): State {
	return produce(state, (draft) => {
		const room = getCurrRoom(draft)
		room.choice = choice
		room.reward = reward
	})
}

/**
 * A cheat code. Sets the health of all monsters in the dungeon to 1.
 */
function iddqd(state: State): State {
	return produce(state, (draft) => {
		draft.dungeon?.graph.forEach((floor) => {
			floor.forEach((node) => {
				if (!node.room || !node.room.monsters) return
				node.room.monsters.forEach((monster) => {
					monster.currentHealth = 1
				})
			})
		})
	})
}

/**
 * Sets a custom deck of cards based on an array of card names.
 */
function setDeck(state: State, {cardNames}: {cardNames: string[]}): State {
	const deck = cardNames.map((name) => createCard(name))
	return produce(state, (draft) => {
		draft.deck = deck
		draft.drawPile = shuffle(deck)
	})
}

/**
 * Marks the game state as having used cheats.
 */
function setDidCheat(state: State): State {
	return produce(state, (draft) => {
		draft.didCheat = true
	})
}

// ============================================================================
// Dungeon Deck Actions (CYOA system)
// ============================================================================

/**
 * Initializes a new dungeon deck for the run.
 */
function initDungeonDeck(state: State, options?: {totalFloors?: number}): State {
	const dungeonDeck = createDungeonDeck(options?.totalFloors)
	return produce(state, (draft) => {
		draft.dungeonDeck = dungeonDeck
	})
}

/**
 * Draws room cards for the player to choose from.
 */
function drawRoomChoices(state: State): State {
	if (!state.dungeonDeck) return state
	const updatedDeck = drawDungeonRoomChoices(state.dungeonDeck)
	return produce(state, (draft) => {
		draft.dungeonDeck = updatedDeck
	})
}

/**
 * Selects a room card and enters it.
 */
function selectRoom(state: State, {cardId}: {cardId: string}): State {
	if (!state.dungeonDeck) return state
	const updatedDeck = selectRoomCard(state.dungeonDeck, cardId)
	let nextState = produce(state, (draft) => {
		draft.dungeonDeck = updatedDeck
	})
	// Reset player state for new room
	nextState = endEncounter(nextState)
	return produce(nextState, (draft) => {
		draft.player.powers = {}
		draft.player.currentEnergy = 3
		draft.player.block = 0
	})
}

/**
 * Clears the current room after completion, preparing for next choice.
 */
function clearCurrentRoom(state: State): State {
	if (!state.dungeonDeck) return state
	const updatedDeck = clearSelectedRoom(state.dungeonDeck)
	return produce(state, (draft) => {
		draft.dungeonDeck = updatedDeck
	})
}

/**
 * Gets whether the dungeon deck run is complete (boss defeated).
 */
function isDungeonDeckComplete(state: State): boolean {
	if (!state.dungeonDeck) return false
	const {dungeonDeck} = state
	return dungeonDeck.bossRevealed && dungeonDeck.selectedRoom === null && dungeonDeck.floor > dungeonDeck.totalFloors
}

const allActions = {
	addCardToDeck,
	addCardToHand,
	addEnergyToPlayer,
	addHealth,
	addRegenEqualToAllDamage,
	addStarterDeck,
	applyCardPowers,
	clearCurrentRoom,
	createNewState,
	dealDamageEqualToBlock,
	dealDamageEqualToVulnerable,
	dealDamageEqualToWeak,
	discardCard,
	discardHand,
	drawCards,
	drawRoomChoices,
	endEncounter,
	endTurn,
	iddqd,
	initDungeonDeck,
	makeCampfireChoice,
	move,
	playCard,
	removeCard,
	removeHealth,
	removePlayerDebuffs,
	selectRoom,
	setDeck,
	setDidCheat,
	setDungeon,
	setHealth,
	setPower,
	takeMonsterTurn,
	upgradeCard,
}

export {isDungeonDeckComplete}
export default allActions
