'use client'

interface StartRoomProps {
	onContinue: () => void
}

export function StartRoom({onContinue}: StartRoomProps) {
	return (
		<div className="StartRoom">
			<h2>👣 The Journey Begins</h2>
			<p>You stand at the entrance of the dungeon. Prepare yourself for battle.</p>
			<button type="button" className="Button primary" onClick={onContinue}>
				Enter the Dungeon →
			</button>
		</div>
	)
}
