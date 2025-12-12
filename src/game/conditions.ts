import type {Card, CardCondition, State} from '@/types'
import {getPlayerHealthPercentage} from './utils-state'

/**
 * Conditions decide whether a card can be played or not.
 */

type ConditionFn = (state: State, condition: CardCondition) => boolean

/**
 * Returns true if all cards in your hand are of the same type as condition.cardType
 */
export function onlyType(state: State, condition: CardCondition): boolean {
	const cardType = condition.cardType as string | undefined
	return state.hand.every((card) => card.type === cardType)
}

/**
 * Returns true if player health is above condition.percentage
 */
export function healthPercentageAbove(state: State, condition: CardCondition): boolean {
	const percentage = condition.percentage as number | undefined
	return getPlayerHealthPercentage(state) > (percentage ?? 0)
}

/**
 * Returns true if player health is below condition.percentage
 */
export function healthPercentageBelow(state: State, condition: CardCondition): boolean {
	const percentage = condition.percentage as number | undefined
	return getPlayerHealthPercentage(state) < (percentage ?? 100)
}

const allConditions: Record<string, ConditionFn> = {
	onlyType,
	healthPercentageAbove,
	healthPercentageBelow,
}

/**
 * Returns true if all conditions are valid on a certain game state.
 */
export function conditionsAreValid(state: State, conditions?: CardCondition[]): boolean {
	if (!conditions) return true
	return conditions.every((condition) => {
		const cond = allConditions[condition.type]
		return cond ? cond(state, condition) : true
	})
}

/**
 * Returns true if the card can be played.
 * Checks whether the card is in hand, you have enough energy and any conditions are all valid.
 */
export function canPlay(state: State, card: Card): boolean {
	if (!state?.hand) return false
	const cardIsInHand = Boolean(state.hand.find((c) => c.id === card.id))
	const enoughEnergy = state.player.currentEnergy >= card.energy
	const allowedToPlay = conditionsAreValid(state, card.conditions)
	return cardIsInHand && enoughEnergy && allowedToPlay
}

export default allConditions
