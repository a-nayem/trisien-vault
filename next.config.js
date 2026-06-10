/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Allow all origins in production — Vercel assigns dynamic hostnames
      allowedOrigins: process.env.NODE_ENV === 'production'
        ? ['*']
        : ['localhost:3000'],
    },
  },
}

module.exports = nextConfig
