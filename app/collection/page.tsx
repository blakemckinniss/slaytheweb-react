import Link from 'next/link'
import {Card} from '@/components/Cards'
import {cards} from '@/content/cards'
import '@/styles/index.css'

export const metadata = {
	title: 'Collection - Slay the Web',
}

export default function CollectionPage() {
	return (
		<article className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>

			<header className="Header">
				<h1>Slay the Web</h1>
				<h2>{cards.length} Card Collection</h2>
			</header>

			<div className="Box Box--text">
				<p>Would you like to create your own card? Or tune an existing one?</p>
				<p>
					This game is{' '}
					<a href="https://github.com/oskarrough/slaytheweb" rel="noreferrer" target="_blank">
						is open source
					</a>
					. You can change any part of the game. If you like, there&apos;s a chat on{' '}
					<a href="https://matrix.to/#/#slaytheweb:matrix.org" rel="noreferrer" target="_blank">
						#slaytheweb:matrix.org
					</a>{' '}
					and I&apos;ll help you get started.
				</p>
			</div>

			<div className="Box Box--text Box--full">
				<div className="Cards Cards--grid Cards--withUpgrades">
					{cards.map((card) => (
						<Card key={card.name} card={card} />
					))}
				</div>
			</div>
		</article>
	)
}
