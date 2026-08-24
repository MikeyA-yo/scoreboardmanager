import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Keep pptxgenjs out of the server webpack graph. The browser build still
  // needs the webpack plugin below because the ESM entry uses import("node:fs").
  serverExternalPackages: ["pptxgenjs"],
  webpack: (config, { isServer, webpack }) => {
    // pptxgenjs 4 lists "node:fs" / "node:https" in its package.json browser
    // field and dynamically imports those schemes. Webpack 5 does not handle
    // the node: protocol, which breaks Vercel production builds.
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
        resource.request = resource.request.replace(/^node:/, "");
      })
    );

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        "fs/promises": false,
        https: false,
        http: false,
        path: false,
        os: false,
        stream: false,
        crypto: false,
        child_process: false,
        net: false,
        tls: false,
        buffer: false,
        "image-size": false,
      };
    }

    return config;
  },
};

export default nextConfig;
