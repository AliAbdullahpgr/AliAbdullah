import { type MetadataRoute } from "next";
import { FIVE_MODELS, WORK } from "~/lib/portfolio";
import { canonicalUrl, isoDate } from "~/lib/seo";
import { getPublicArticles, getPublicProjects } from "~/server/public-cms";

export const revalidate = 3600;

const SITE_UPDATED = new Date("2026-12-26T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles] = await Promise.all([
    getPublicProjects(),
    getPublicArticles(),
  ]);
  const cms = new Set(projects.map((p) => p.slug));
  const latestCms = [...projects, ...articles]
    .map((item) => item.updatedAt)
    .sort((a, b) => b.getTime() - a.getTime())[0];
  const siteUpdated =
    latestCms && latestCms > SITE_UPDATED ? latestCms : SITE_UPDATED;

  return [
    {
      url: canonicalUrl("/"),
      lastModified: siteUpdated,
    },
    {
      url: canonicalUrl("/projects"),
      lastModified: siteUpdated,
    },
    {
      url: canonicalUrl("/writing"),
      lastModified: siteUpdated,
    },
    {
      url: canonicalUrl(`/writing/${FIVE_MODELS.slug}`),
      lastModified: new Date(isoDate(FIVE_MODELS.date) ?? SITE_UPDATED),
    },
    ...WORK.filter((w) => !cms.has(w.slug)).map((w) => ({
      url: canonicalUrl(`/projects/${w.slug}`),
      lastModified: siteUpdated,
    })),
    ...projects.map((p) => ({
      url: canonicalUrl(`/projects/${p.slug}`),
      lastModified: p.updatedAt,
    })),
    ...articles.map((a) => ({
      url: canonicalUrl(`/writing/${a.slug}`),
      lastModified: a.updatedAt,
    })),
  ];
}
