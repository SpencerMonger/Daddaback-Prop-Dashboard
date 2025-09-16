/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*', // Adjust this to match your API routes
        destination: 'http://localhost:3001/:path*', // Your Express backend URL
      },
    ];
  },
}

export default nextConfig
