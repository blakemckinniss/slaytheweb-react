import Link from 'next/link'
import '@/styles/index.css'

export const metadata = {
	title: 'Manual - Slay the Web',
}

export default function ManualPage() {
	return (
		<div className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>
			<header className="Header">
				<h1>Slay the Web Manual</h1>
			</header>
			<div className="FlexGrid">
				<div className="Box Box--text">
					<p>
						Slay the Web is a single player card game where you fight monsters to reach the end of the web. It&apos;s a
						game of planning and knowing when to play which card.
					</p>
					<p>
						Every turn you draw 5 cards from your draw pile. Most cards cost energy to play. Energy is refreshed every
						turn.
					</p>
					<p>
						Cards may deal damage to monsters, block enemy attacks or make them weak or vulnerable. They can heal you
						and other things. You&apos;ll figure it out.
					</p>
					<p>
						Beware, whenever you end your turn, the monsters take turn. Above each target you&apos;ll get a hint which
						action it will take on it&apos;s upcoming turn.
					</p>
					<p>
						Should you manage to kill the monsters in a room before they end you, you&apos;ll proceed to the next room.
						Maybe there will be rewards. Can you reach the end?
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						All credit to the original{' '}
						<a href="https://www.megacrit.com" rel="noreferrer" target="_blank">
							Slay the Spire game
						</a>
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						<a href="https://github.com/oskarrough/slaytheweb" rel="noreferrer" target="_blank">
							This game is open source
						</a>
						. It&apos;d be wonderful with more contributors, it&apos;s (relatively) straight forward to for example, add
						new cards, monsters or fights.
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						Come chat on{' '}
						<a href="https://matrix.to/#/#slaytheweb:matrix.org" rel="noreferrer" target="_blank">
							#slaytheweb:matrix.org
						</a>
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						You can create your own deck (but not yet cards) using the <Link href="/deck-builder">deck builder</Link>.
						oh wait, you CAN create your own cards. Join the chat, find the repo, open an issue, write me, happy if we
						can get more original content.
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						You can inspect &mdash; and modify &mdash; pretty much anything in the game using the browser&apos;s
						developer tools. This can definitity cause weird and fun behaviours.
					</p>
					<p>
						Open the console and type <code>stw</code> or <code>stw.help()</code>.
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						Check the <Link href="/map-demo">map component demo</Link>!
					</p>
				</div>
				<div className="Box Box--text">
					<p>
						Read the <Link href="/changelog">changelog</Link>.
					</p>
				</div>
			</div>
		</div>
	)
}
