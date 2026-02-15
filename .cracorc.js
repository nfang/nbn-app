const path = require("path");

module.exports = {
  webpack: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@components": path.resolve(__dirname, "src/components"),
      "@pages": path.resolve(__dirname, "src/pages"),
      "@contexts": path.resolve(__dirname, "src/contexts"),
      "@hooks": path.resolve(__dirname, "src/hooks"),
      "@lib": path.resolve(__dirname, "src/lib"),
    },
    configure: (webpackConfig) => {
      // Ensure source maps are generated for better debugging
      webpackConfig.devtool =
        process.env.NODE_ENV === "development"
          ? "eval-source-map"
          : "source-map";

      return webpackConfig;
    },
  },
  style: {
    postcss: {
      mode: "file",
    },
  },
  devServer: {
    port: 3000,
    proxy: {
      "/api": {
        target: process.env.REACT_APP_API_URL || "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  babel: {
    plugins: [
      // Suppress the annoying private property warning from CRA
      ["@babel/plugin-proposal-private-property-in-object", { loose: true }],
    ],
  },
};
