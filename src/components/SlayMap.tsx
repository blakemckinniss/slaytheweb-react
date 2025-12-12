'use client'

import {MapNodeTypes, nodeTypeToName} from '@/game'
import type {Dungeon, MapNode} from '@/types'

interface SlayMapProps {
	dungeon: Dungeon
	x: number
	y: number
	debug?: boolean
	freeNavigation?: boolean
	onSelect: (move: {x: number; y: number}) => void
}

export function SlayMap({dungeon, x, y, debug, freeNavigation, onSelect}: SlayMapProps) {
	const {graph} = dungeon

	const canMoveTo = (nodeY: number, nodeX: number): boolean => {
		if (freeNavigation) return true
		// Can only move to adjacent floors
		if (nodeY !== y + 1) return false
		// Check if current node has edge to target
		const currentNode = graph[y][x]
		const targetNode = graph[nodeY][nodeX]
		return currentNode.edges.includes(targetNode.id)
	}

	const handleNodeClick = (nodeY: number, nodeX: number, node: MapNode) => {
		if (!node.type) return // Empty node
		if (!canMoveTo(nodeY, nodeX) && !debug) return
		onSelect({x: nodeX, y: nodeY})
	}

	return (
		<div className="SlayMap">
			<div className="SlayMap-graph">
				{graph.map((floor, floorIndex) => (
					<div key={`floor-${floorIndex}`} className="SlayMap-floor" data-floor={floorIndex}>
						{floor.map((node, nodeIndex) => {
							if (!node.type) return <div key={node.id} className="SlayMap-node SlayMap-node--empty" />

							const isCurrent = floorIndex === y && nodeIndex === x
							const isVisited = node.didVisit
							const canMove = canMoveTo(floorIndex, nodeIndex)
							const emoji = MapNodeTypes[node.type as keyof typeof MapNodeTypes] ?? '?'

							return (
								<button
									type="button"
									key={node.id}
									className={[
										'SlayMap-node',
										`SlayMap-node--${node.type}`,
										isCurrent && 'is-current',
										isVisited && 'is-visited',
										canMove && 'is-selectable',
									]
										.filter(Boolean)
										.join(' ')}
									onClick={() => handleNodeClick(floorIndex, nodeIndex, node)}
									disabled={!canMove && !debug}
									title={nodeTypeToName(node.type)}
								>
									<span className="SlayMap-node-icon">{emoji}</span>
								</button>
							)
						})}
					</div>
				))}
			</div>
			<div className="SlayMap-legend">
				<span>{MapNodeTypes.start} Start</span>
				<span>{MapNodeTypes.M} Monster</span>
				<span>{MapNodeTypes.E} Elite</span>
				<span>{MapNodeTypes.C} Campfire</span>
				<span>{MapNodeTypes.boss} Boss</span>
			</div>
		</div>
	)
}
