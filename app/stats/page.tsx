import Link from 'next/link'
import {getRuns} from '@/game/backend'
import '@/styles/index.css'

export const metadata = {
	title: 'Statistics & Highscores - Slay the Web',
}

function formatDuration(createdAt: number, endedAt?: number): string {
	if (!endedAt) return ''
	const ms = endedAt - createdAt
	const hours = Math.floor(ms / (1000 * 60 * 60))
	const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
	const seconds = Math.floor((ms / 1000) % 60)
	return `${hours > 0 ? `${hours}h ` : ''}${minutes}m ${seconds}s`
}

function formatDate(timestamp: number): string {
	return new Intl.DateTimeFormat('en', {
		dateStyle: 'medium',
		hour12: false,
	}).format(new Date(timestamp))
}

export default async function StatsPage() {
	const {runs, total} = await getRuns()

	return (
		<article className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>

			<header className="Header">
				<h1>Statistics & Highscores</h1>
			</header>

			<div className="Box Box--text Box--full">
				<p>
					A chronological list of <strong>{total}</strong> Slay the Web runs to explore.
					<br />
					Come{' '}
					<a href="https://matrix.to/#/#slaytheweb:matrix.org" rel="nofollow">
						chat on #slaytheweb:matrix.org
					</a>
				</p>
			</div>

			<table>
				<thead>
					<tr>
						<th>Id</th>
						<th>Player</th>
						<th>Win?</th>
						<th>Floor</th>
						<th style={{textAlign: 'right', minWidth: '5.5em'}}>Time</th>
						<th style={{textAlign: 'right', minWidth: '6em'}}>Date</th>
					</tr>
				</thead>
				<tbody>
					{runs?.length ? (
						runs.map((run) => (
							<tr key={run.id}>
								<td>{run.id}</td>
								<td>
									<Link href={`/stats/run?id=${run.id}`}>{run.player}</Link>
								</td>
								<td>{run.won ? 'WIN' : 'LOSS'}</td>
								<td>{run.floor}</td>
								<td style={{textAlign: 'right'}}>{run.createdAt && formatDuration(run.createdAt, run.endedAt)}</td>
								<td style={{textAlign: 'right'}}>{run.createdAt && formatDate(run.createdAt)}</td>
							</tr>
						))
					) : (
						<tr>
							<td colSpan={6}>Loading...</td>
						</tr>
					)}
				</tbody>
			</table>
			<p>
				If you want your run removed, <a href="https://matrix.to/#/#slaytheweb:matrix.org">let me know</a>.
			</p>

			<style>{`
				table {
					width: 100%;
					border-spacing: 0;
				}
				tbody {
					font-size: initial;
				}
				tbody tr:nth-child(odd) {
					background-color: hsla(0, 0%, 0%, 0.1);
				}
				th, td {
					text-align: left;
				}
			`}</style>
		</article>
	)
}
