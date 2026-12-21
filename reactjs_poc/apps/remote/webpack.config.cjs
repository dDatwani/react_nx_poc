const path = require("node:path");
const webpack = require("webpack");
const { dependencies } = require("./package.json");

const exposes = {
  "./ProductList": "./src/components/ProductList.tsx",
  "./ReportPanel": "./src/components/ReportPanel.tsx",
};

function remoteConfig(server, output, development) {
  const target = server ? "server" : "browser";
  const shared = Object.fromEntries(
    ["react", "react-dom"].map((name) => [
      name,
      {
        singleton: true,
        strictVersion: true,
        requiredVersion: dependencies[name],
        ...(server ? { import: false } : {}),
      },
    ]),
  );
  const federation = new webpack.container.ModuleFederationPlugin({
    name: "catalogRemote",
    filename: "remoteEntry.js",
    library: server
      ? { type: "commonjs-module" }
      : { type: "var", name: "catalogRemote" },
    exposes,
    shared,
  });

  return {
    name: target,
    context: __dirname,
    target: server ? "node24" : "web",
    mode: development ? "development" : "production",
    devtool: development ? "inline-source-map" : false,
    optimization: { emitOnErrors: false },
    entry: server ? {} : { preview: "./src/bootstrap.ts" },
    output: {
      path: path.join(output, "federation", target),
      filename: server ? "remoteEntry.js" : "[name].js",
      chunkFilename: "[name].[contenthash].js",
      uniqueName: "reactPocCatalog_" + target,
      publicPath: server ? "" : "auto",
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          loader: "esbuild-loader",
          options: { loader: "tsx", target: "es2022", jsx: "automatic" },
        },
      ],
    },
    resolve: { extensions: [".ts", ".tsx", ".js"] },
    plugins: server
      ? // The Node federation runtime can load this complete container over HTTP.
        [
          federation,
          new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
        ]
      : [federation],
  };
}

module.exports = (output, development) => [
  remoteConfig(false, output, development),
  remoteConfig(true, output, development),
];
