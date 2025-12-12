/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      // 👇 TAMBAHIN INI BIAR GAMBAR BLOB MUNCUL
      {
        protocol: "https",
        hostname: "ie8jmxtqpqejlbek.public.blob.vercel-storage.com",
        port: "",
      },
    ],
  },
  // Config webpack yang tadi biar ga error node:
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        child_process: false,
        async_hooks: false,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
