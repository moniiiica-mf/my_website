import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the admin out of search engines even if someone finds the URL.
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
