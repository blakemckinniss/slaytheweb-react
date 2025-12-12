'use client'

interface SelectedDeck {
	name: string
	cards: string[]
}

interface WinScreenProps {
	onNewGame: (deck?: SelectedDeck | null) => void
}

export function WinScreen({onNewGame}: WinScreenProps) {
	return (
		<article className="WinScreen Container Container--vcenter">
			<div className="Box">
				<h1 className="Title">Victory!</h1>
				<p>You have conquered the dungeon and emerged victorious.</p>
				<ul className="Options">
					<li>
						<button type="button" className="Button primary" onClick={() => onNewGame()}>
							Play Again
						</button>
					</li>
				</ul>
			</div>
		</article>
	)
}
