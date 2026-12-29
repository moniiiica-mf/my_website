import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // The admin proxy buffers request bodies; the default 10 MB would cut off
    // uploads of several large images or a video. Each file is still checked
    // against its own limit in saveUpload.
    proxyClientMaxBodySize: "100mb",
  },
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
