import { type MetadataRoute } from "next";
import { FIVE_MODELS, WORK } from "~/lib/portfolio";
import { SITE_URL } from "~/lib/site";
import { getPublicArticles, getPublicProjects } from "~/server/public-cms";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles] = await Promise.all([
    getPublicProjects(),
    getPublicArticles(),
  ]);
  const cms = new Set(projects.map((p) => p.slug));

  return [
    ...["", "/projects", "/writing", `/writing/${FIVE_MODELS.slug}`, "/chat"].map((path) => ({
      url: `${SITE_URL}${path}`,
    })),
    ...WORK.filter((w) => !cms.has(w.slug)).map((w) => ({
      url: `${SITE_URL}/projects/${w.slug}`,
    })),
    ...projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: p.updatedAt,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/writing/${a.slug}`,
      lastModified: a.updatedAt,
    })),
  ];
}
