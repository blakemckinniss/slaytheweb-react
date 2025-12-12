/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// Disable x-powered-by header
	poweredByHeader: false,

	// Development: aggressive cache busting
	...(process.env.NODE_ENV === 'development' && {
		// Disable static optimization in dev for fresh builds
		generateEtags: false,
		// Add no-cache headers in dev
		async headers() {
			return [
				{
					source: '/:path*',
					headers: [
						{key: 'Cache-Control', value: 'no-store, must-revalidate'},
						{key: 'Pragma', value: 'no-cache'},
					],
				},
			]
		},
	}),

	// Clean up .next on build to prevent stale chunks
	cleanDistDir: true,
}

export default nextConfig
