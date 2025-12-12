export interface DeckDefinition {
	id: string
	name: string
	cards: string[]
	custom?: boolean
}

export const deck1: DeckDefinition = {
	id: 'classic',
	name: 'Classic',
	cards: ['Defend', 'Defend', 'Defend', 'Defend', 'Strike', 'Strike', 'Strike', 'Strike', 'Strike', 'Bash'],
}

export const deck2: DeckDefinition = {
	id: 'one-of-each',
	name: 'One of each',
	cards: [
		'Adrenaline',
		'Bash',
		'Bludgeon',
		'Body Slam',
		'Clash',
		'Cleave',
		'Defend',
		'Flourish',
		'Intimidate',
		'Iron Wave',
		'Mask of the Faceless',
		'Pommel Strike',
		'Ritual Rain',
		'Soul Drain',
		'Strike',
		'Succube',
		'Sucker Punch',
		'Summer of Sam',
		'Terror',
		'Thunderclap',
		'Voodoo Gift',
	],
}

export const defaultDecks: DeckDefinition[] = [deck1, deck2]
