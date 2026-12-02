import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Supabase Storage の公開画像
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  // HPBは KPI の下から独立した（/admin/hpb）。古いURL・通知のリンクを転送する
  async redirects() {
    return [
      { source: "/admin/kpi/hpb", destination: "/admin/hpb", permanent: false },
      { source: "/admin/kpi/hpb/:month", destination: "/admin/hpb/:month", permanent: false },
    ];
  },
};

export default nextConfig;
