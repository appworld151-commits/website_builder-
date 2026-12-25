import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // GitHub Pages serves this project under /website_builder-.
  // Railway continues using the normal Next.js server build.
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath: "/website_builder-",
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
