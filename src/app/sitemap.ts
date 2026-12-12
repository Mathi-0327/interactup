import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://interactup.in";
  const routes = [
    "",
    "/programs",
    "/programs/live-projects",
    "/events",
    "/immersion",
    "/speaker-studio",
    "/matchmaker",
    "/streak",
    "/colleges",
    "/partners",
    "/committee",
    "/startup",
    "/nutrients",
    "/updates",
    "/about",
    "/contact",
  ];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
}
