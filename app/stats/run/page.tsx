'use client'

import Link from 'next/link'
import {useSearchParams} from 'next/navigation'
import {Suspense, useEffect, useState} from 'react'
import {getRun, type Run} from '@/game/backend'
import '@/styles/index.css'

function RunContent() {
	const searchParams = useSearchParams()
	const id = searchParams.get('id')
	const [run, setRun] = useState<Run | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (!id) {
			setError('No run ID provided')
			setLoading(false)
			return
		}

		getRun(id)
			.then((data) => {
				setRun(data)
				setLoading(false)
			})
			.catch((err) => {
				setError(err.message)
				setLoading(false)
			})
	}, [id])

	if (loading) {
		return <p>Loading...</p>
	}

	if (error) {
		return <p>Error: {error}</p>
	}

	if (!run) {
		return <p>Run not found</p>
	}

	const formatDate = (timestamp: number) => {
		return new Intl.DateTimeFormat('en', {
			dateStyle: 'full',
			timeStyle: 'medium',
			hour12: false,
		}).format(new Date(timestamp))
	}

	const formatDuration = (start: number, end: number) => {
		const ms = end - start
		const hours = Math.floor(ms / (1000 * 60 * 60))
		const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
		const seconds = Math.floor((ms / 1000) % 60)
		return `${hours > 0 ? `${hours}h ` : ''}${minutes}m ${seconds}s`
	}

	return (
		<>
			<h1>Run #{run.id}</h1>

			<div className="Box Box--text">
				<h2>Summary</h2>
				<ul>
					<li>
						<strong>Player:</strong> {run.player}
					</li>
					<li>
						<strong>Result:</strong> {run.won ? 'WIN' : 'LOSS'}
					</li>
					<li>
						<strong>Floor:</strong> {run.floor}
					</li>
					{run.createdAt && (
						<li>
							<strong>Started:</strong> {formatDate(run.createdAt)}
						</li>
					)}
					{run.createdAt && run.endedAt && (
						<li>
							<strong>Duration:</strong> {formatDuration(run.createdAt, run.endedAt)}
						</li>
					)}
				</ul>
			</div>

			{run.gameState && (
				<div className="Box Box--text">
					<h2>Final State</h2>
					<ul>
						<li>
							<strong>Turn:</strong> {run.gameState.turn}
						</li>
						<li>
							<strong>Health:</strong> {run.gameState.player?.currentHealth}/{run.gameState.player?.maxHealth}
						</li>
						<li>
							<strong>Deck Size:</strong> {run.gameState.deck?.length || 0} cards
						</li>
					</ul>

					{run.gameState.deck && run.gameState.deck.length > 0 && (
						<>
							<h3>Deck</h3>
							<p>{run.gameState.deck.join(', ')}</p>
						</>
					)}
				</div>
			)}

			{run.gamePast && run.gamePast.length > 0 && (
				<div className="Box Box--text">
					<h2>Action History ({run.gamePast.length} actions)</h2>
					<div style={{maxHeight: '400px', overflowY: 'auto'}}>
						<table style={{width: '100%', fontSize: 'smaller'}}>
							<thead>
								<tr>
									<th>Turn</th>
									<th>Action</th>
									<th>HP</th>
								</tr>
							</thead>
							<tbody>
								{run.gamePast.map((entry, index) => (
									<tr key={index}>
										<td>{entry.turn}</td>
										<td>
											<code>{JSON.stringify(entry.action)}</code>
										</td>
										<td>
											{entry.player?.currentHealth}/{entry.player?.maxHealth}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}
		</>
	)
}

export default function RunPage() {
	return (
		<div className="Container">
			<p>
				<Link className="Button" href="/stats">
					&larr; Back to Stats
				</Link>
			</p>
			<Suspense fallback={<p>Loading...</p>}>
				<RunContent />
			</Suspense>
		</div>
	)
}
