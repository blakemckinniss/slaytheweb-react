'use client'

import type {Dungeon} from '@/types'

interface DungeonStatsProps {
	dungeon: Dungeon
}

export function DungeonStats({dungeon}: DungeonStatsProps) {
	const floorsVisited = dungeon.pathTaken.length
	const totalFloors = dungeon.graph.length

	return (
		<div className="DungeonStats">
			<h3>Run Statistics</h3>
			<ul>
				<li>
					Floors explored: {floorsVisited} / {totalFloors}
				</li>
				<li>Path taken: {dungeon.pathTaken.map(([x, y]) => `(${x},${y})`).join(' → ')}</li>
			</ul>
		</div>
	)
}
