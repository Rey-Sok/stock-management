import type { NextConfig } from "next";
import path from "path";

// Work around rare resolver failures for this package on some Windows setups (webpack).
const reactHookFormPath = path.join(
  process.cwd(),
  "node_modules",
  "react-hook-form"
);

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "react-hook-form": reactHookFormPath,
    };
    return config;
  },
  // Turbopack does not support absolute Windows paths in resolveAlias ("windows imports").
  // A project-relative path is resolved from the app root.
  turbopack: {
    resolveAlias: {
      "react-hook-form": "./node_modules/react-hook-form",
    },
  },
};

export default nextConfig;
