import type { NextConfig } from "next";

// cacheComponents sengaja tidak dipakai: halaman [code] harus menentukan
// status HTTP (307 atau 404) sebelum respons mulai dikirim.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
