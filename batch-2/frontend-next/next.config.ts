import type { NextConfig } from "next";

// عنوان الخادم الحقيقي (FastAPI). يُستخدم فقط لمسارات الذكاء الاصطناعي /api/*
const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:8000";

const config: NextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [{ source: "/api/:path*", destination: BACKEND + "/api/:path*" }];
  },
};

export default config;
