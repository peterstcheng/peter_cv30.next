/** @type {import('next').NextConfig} */
const nodeExternals = require("webpack-node-externals");

const nextConfig = {
  // 設定 basePath 為 /competition
  // basePath: process.env.NEXT_PUBLIC_BASE_PATH || "/competition",

  // 開啟實驗性功能
  experimental: {
    appDir: true,
  },
  webpack: (config) => {
    config.experiments = {
      ...config.experiments,
      topLevelAwait: true, // 启用 top-level-await
    };

    // 如果你想排除外部模块，例如 Node.js 原生模块
    // config.externals = [nodeExternals()];

    return config;
  },
};

module.exports = nextConfig;
