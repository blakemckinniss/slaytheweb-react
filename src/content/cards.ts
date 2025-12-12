import type {CardDefinition} from '@/types'

// Import all cards
import adrenaline, {upgrade as upgradeAdrenaline} from './cards/adrenaline'
import bash, {upgrade as upgradeBash} from './cards/bash'
import bludgeon, {upgrade as upgradeBludgeon} from './cards/bludgeon'
import bodySlam, {upgrade as upgradeBodySlam} from './cards/body-slam'
import clash, {upgrade as upgradeClash} from './cards/clash'
import cleave, {upgrade as upgradeCleave} from './cards/cleave'
import defend, {upgrade as upgradeDefend} from './cards/defend'
import flourish, {upgrade as upgradeFlourish} from './cards/flourish'
import intimidate, {upgrade as upgradeIntimidate} from './cards/intimidate'
import ironWave, {upgrade as upgradeIronWave} from './cards/iron-wave'
import maskOfTheFaceless, {upgrade as upgradeMaskOfTheFaceless} from './cards/mask-of-the-faceless'
import pommelStrike, {upgrade as upgradePommelStrike} from './cards/pommel-strike'
import ritualRain, {upgrade as upgradeRitualRain} from './cards/ritual-rain'
import soulDrain, {upgrade as upgradeSoulDrain} from './cards/soul-drain'
import strike, {upgrade as upgradeStrike} from './cards/strike'
import succube, {upgrade as upgradeSuccube} from './cards/succube'
import suckerPunch, {upgrade as upgradeSuckerPunch} from './cards/sucker-punch'
import summerOfSam, {upgrade as upgradeSummerOfSam} from './cards/summer-of-sam'
import terror, {upgrade as upgradeTerror} from './cards/terror'
import thunderclap, {upgrade as upgradeThunderclap} from './cards/thunderclap'
import voodooGift, {upgrade as upgradeVoodooGift} from './cards/voodoo-gift'

/**
 * A collection of all existing cards in this game.
 */
export const cards: CardDefinition[] = [
	adrenaline,
	bash,
	bludgeon,
	bodySlam,
	clash,
	cleave,
	defend,
	flourish,
	intimidate,
	ironWave,
	maskOfTheFaceless,
	pommelStrike,
	ritualRain,
	soulDrain,
	strike,
	succube,
	suckerPunch,
	summerOfSam,
	terror,
	thunderclap,
	voodooGift,
]

/**
 * A map of card names to their upgrade function.
 */
export const cardUpgrades: Record<string, (card: CardDefinition) => CardDefinition> = {
	Adrenaline: upgradeAdrenaline,
	Bash: upgradeBash,
	Bludgeon: upgradeBludgeon,
	'Body Slam': upgradeBodySlam,
	Clash: upgradeClash,
	Cleave: upgradeCleave,
	Defend: upgradeDefend,
	Flourish: upgradeFlourish,
	Intimidate: upgradeIntimidate,
	'Iron Wave': upgradeIronWave,
	'Mask of the Faceless': upgradeMaskOfTheFaceless,
	'Pommel Strike': upgradePommelStrike,
	'Ritual Rain': upgradeRitualRain,
	'Soul Drain': upgradeSoulDrain,
	Strike: upgradeStrike,
	Succube: upgradeSuccube,
	'Sucker Punch': upgradeSuckerPunch,
	'Summer of Sam': upgradeSummerOfSam,
	Terror: upgradeTerror,
	Thunderclap: upgradeThunderclap,
	'Voodoo Gift': upgradeVoodooGift,
}
