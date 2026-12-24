const nextConfig = {
  async rewrites() {
    // Keep API calls on the frontend origin so browsers do not need to accept
    // a third-party authentication cookie from the Render API host.
    const configuredApiServer = process.env.API_SERVER_URL || 'http://localhost:4000';
    const apiServer = configuredApiServer.endsWith('/')
      ? configuredApiServer.slice(0, -1)
      : configuredApiServer;
    return [
      {
        source: '/api/:path*',
        destination: `${apiServer}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
    ];
  },
};
export default nextConfig;
