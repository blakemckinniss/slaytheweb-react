import Link from 'next/link'
import '@/styles/index.css'

export const metadata = {
	title: 'Changelog - Slay the Web',
}

// In a real implementation, you'd use a markdown loader or fetch the changelog
// For now, we'll link to the GitHub page
export default function ChangelogPage() {
	return (
		<div className="Container">
			<p>
				<Link className="Button" href="/">
					&larr; Menu
				</Link>
			</p>
			<div className="Box">
				<p>
					The source for this game is{' '}
					<a href="https://github.com/oskarrough/slaytheweb" rel="noopener noreferrer" target="_blank">
						open source
					</a>
					.
				</p>
				<h2>Changelog</h2>
				<p>
					View the full changelog on{' '}
					<a
						href="https://github.com/oskarrough/slaytheweb/blob/main/CHANGELOG.md"
						rel="noopener noreferrer"
						target="_blank"
					>
						GitHub
					</a>
					.
				</p>
			</div>
		</div>
	)
}
