/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@lancedb/lancedb"],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.externals = [...(config.externals || []), "@lancedb/lancedb"];
    }
    return config;
  },
};

export default nextConfig;
