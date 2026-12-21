const { NextFederationPlugin } = require("@module-federation/nextjs-mf");

module.exports = {
  reactStrictMode: true,
  transpilePackages: ["@react-nx-poc/ui"],
  experimental: { externalDir: true },
  async redirects() {
    return [{ source: "/", destination: "/catalog", permanent: false }];
  },
  webpack(config, { isServer }) {
    const origin =
      process.env.NEXT_PUBLIC_CATALOG_REMOTE_ORIGIN ||
      "http://127.0.0.1:" + (process.env.NEXT_POC_REMOTE_PORT || "3401");
    const entryDirectory = isServer ? "ssr" : "chunks";

    config.plugins.push(
      new NextFederationPlugin({
        name: "catalogHost",
        filename: "static/chunks/remoteEntry.js",
        remotes: {
          catalogRemote:
            "catalogRemote@" +
            origin +
            "/_next/static/" +
            entryDirectory +
            "/remoteEntry.js",
        },
        dts: false,
      }),
    );
    return config;
  },
};
