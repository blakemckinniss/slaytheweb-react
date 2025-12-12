'use client'

import '@/styles/index.css'

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="description" content="A video card game for the web" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover" />
				<meta name="mobile-web-app-capable" content="yes" />
				<meta name="theme-color" content="#116f54" />
				<meta name="msapplication-TileColor" content="#116f54" />
				<link rel="icon" type="image/png" href="/images/favicons/favicon-512.png" sizes="512x512" />
				<link rel="shortcut icon" href="/images/favicons/favicon.ico" />
				<link rel="apple-touch-icon" href="/images/favicon-512.png" />
				<link
					rel="preload"
					href="https://assets.slaytheweb.cards/fonts/heliotrope/heliotrope_4_regular.woff2"
					as="font"
					type="font/woff2"
					crossOrigin="anonymous"
				/>
				<link
					rel="preload"
					href="https://assets.slaytheweb.cards/fonts/heliotrope/heliotrope_4_bold.woff2"
					as="font"
					type="font/woff2"
					crossOrigin="anonymous"
				/>
			</head>
			<body>{children}</body>
		</html>
	)
}
