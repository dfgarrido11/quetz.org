/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      { source: '/empresas', destination: '/firmengeschenk', permanent: false },
      { source: '/empresas/:path*', destination: '/csr-partner/:path*', permanent: true },
      // Dec 2026 story flow: legacy pages with unconfirmed figures (CO₂, school) point to the new flow.
      // Temporary (307) so they can come back once the figures are confirmed.
      { source: '/regalar', destination: '/#verschenken', permanent: false },
      { source: '/carrito', destination: '/#preise', permanent: false },
      { source: '/transparencia', destination: '/', permanent: false },
      // Both showed a school, a live dashboard and CO₂ figures without evidence.
      { source: '/csr-partner', destination: '/firmengeschenk', permanent: false },
      { source: '/unternehmen', destination: '/firmengeschenk', permanent: false },
      { source: '/certificado/:id', destination: '/baum/:id/urkunde', permanent: false },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.gelato-api.production' },
      { protocol: 'https', hostname: 'files.cdn.printful.com' },
      { protocol: 'https', hostname: 'product.gelatoapis.com' },
      { protocol: 'https', hostname: 'order.gelatoapis.com' },
      { protocol: 'https', hostname: 'ecommerce.gelatoapis.com' },
      { protocol: 'https', hostname: 'gelato-api-live.s3.eu-west-1.amazonaws.com' },
      { protocol: 'https', hostname: 'gelato-api-live.s3.amazonaws.com' },
      { protocol: 'https', hostname: '*.gelatocdn.com' },
      { protocol: 'https', hostname: 'gelatocdn.com' },
      { protocol: 'https', hostname: 'api.qrserver.com' },
      { protocol: 'https', hostname: 'www.quetz.org' },
    ],
  },
};
module.exports = nextConfig;
