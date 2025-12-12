'use client'

import Link from 'next/link'
import {Monster} from '@/components/Player'
import {bosses, elites, monsters} from '@/content/monster-rooms'
import '@/styles/index.css'

const tiers = [
	{name: 'Monsters', data: monsters},
	{name: 'Elites', data: elites},
	{name: 'Bosses', data: bosses},
]

export default function MonstersPage() {
	return (
		<div className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>

			<div className="Box">
				<h2>Monsters</h2>
				<p>
					A list of all the <em>monster rooms</em> in the game grouped into &quot;Monsters&quot;, &quot;Elites&quot; and
					&quot;Boss&quot;.
				</p>
				<p>
					Also see <Link href="/sprites">sprites</Link>.
				</p>
			</div>

			<div className="MonsterRooms">
				{tiers.map((tier) => {
					const encounters = Object.entries(tier.data)
					return (
						<div key={tier.name}>
							<h2>{tier.name}</h2>
							<div>
								{encounters.map(([encounterName, roomFactory]) => {
									const room = roomFactory()
									return (
										<div key={encounterName}>
											<h3>{encounterName}</h3>
											<div style={{display: 'flex'}}>
												{room.monsters?.map((monster, index) => (
													<Monster key={`${encounterName}-${index}`} model={monster} index={index} />
												))}
											</div>
										</div>
									)
								})}
							</div>
						</div>
					)
				})}
			</div>
		</div>
	)
}
