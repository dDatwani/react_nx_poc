const { NextFederationPlugin } = require("@module-federation/nextjs-mf");

module.exports = {
  reactStrictMode: true,
  transpilePackages: ["@react-nx-poc/ui"],
  experimental: { externalDir: true },
  webpack(config) {
    config.plugins.push(
      new NextFederationPlugin({
        name: "catalogRemote",
        filename: "static/chunks/remoteEntry.js",
        exposes: {
          "./ProductList": "./src/components/ProductList.tsx",
          "./ReportPanel": "./src/components/ReportPanel.tsx",
        },
        dts: false,
      }),
    );
    return config;
  },
};
