import { JsonLd, breadcrumbs } from "~/app/_components/json-ld";
import { Shell } from "~/app/_components/shell";
import { FIVE_MODELS } from "~/lib/portfolio";
import { PAGE_SEO, isoDate, pageMetadata } from "~/lib/seo";
import { SITE_URL } from "~/lib/site";
import { Picker } from "./picker";

const cover = {
  url: "/2026/cover.jpg",
  width: 1200,
  height: 630,
  alt: "Five versions of Ali Abdullah's 2026, one from each AI model",
};

export const metadata = pageMetadata({
  title: PAGE_SEO.writing2026.title,
  description: PAGE_SEO.writing2026.description,
  path: PAGE_SEO.writing2026.path,
  type: "article",
  image: cover,
});

export default function FiveModelsPage() {
  const published = isoDate(FIVE_MODELS.date);
  return (
    <Shell full>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: FIVE_MODELS.title,
          description: FIVE_MODELS.lede,
          datePublished: published,
          dateModified: published,
          image: `${SITE_URL}/2026/cover.jpg`,
          author: {
            "@type": "Person",
            name: "Ali Abdullah",
            url: `${SITE_URL}/`,
          },
          mainEntityOfPage: `${SITE_URL}/writing/2026`,
        }}
      />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Writing", path: "/writing" },
          { name: FIVE_MODELS.title, path: "/writing/2026" },
        ])}
      />
      <Picker />
    </Shell>
  );
}
