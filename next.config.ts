import type { NextConfig } from "next";

/**
 * Until SITE_PUBLIC=1 is set, the live site is unlisted: reachable by anyone
 * with the link, but search engines are asked not to index any of it.
 */
const unlisted = process.env.SITE_PUBLIC !== "1";

const nextConfig: NextConfig = {
  // Content is read from data/content.json at request time; bundle it with
  // every server route so the deployed site has it (see scripts/publish.mjs).
  outputFileTracingIncludes: {
    "/*": ["./data/content.json"],
    "/**": ["./data/content.json"],
  },
  experimental: {
    // The admin proxy buffers request bodies; the default 10 MB would cut off
    // uploads of several large images or a video. Each file is still checked
    // against its own limit in saveUpload.
    proxyClientMaxBodySize: "100mb",
  },
  // Keep the admin (and, while unlisted, the whole site) out of search engines.
  async headers() {
    return [
      {
        source: unlisted ? "/:path*" : "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // Uploaded PDFs (the résumé) open in the browser with a readable name.
        source: "/uploads/:file(.+\\.pdf)",
        headers: [{ key: "Content-Disposition", value: 'inline; filename="Resume.pdf"' }],
      },
    ];
  },
};

export default nextConfig;
