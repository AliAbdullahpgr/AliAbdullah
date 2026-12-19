export interface ProjectArt {
  word: string;
  gloss: string;
  layout: "phones" | "windows" | "score";
  shots: { src: string; alt: string; width: number; height: number }[];
}

/** Inscriptions and app screens for projects, by CMS slug. Other projects show their CMS cover image. */
const art: Record<string, ProjectArt> = {
  maslasolve: {
    word: "مسئلہ",
    gloss: "Masla is Urdu for problem.",
    layout: "phones",
    shots: [
      {
        src: "/work/maslasolve-lahore.webp",
        alt: "MaslaSolve on a phone: a map of Lahore with pins for reported potholes and a Report Issue button",
        width: 892,
        height: 1800,
      },
      {
        src: "/work/maslasolve-report.webp",
        alt: "The MaslaSolve report form: upload a photo, record a voice report, or move a pin on the map",
        width: 780,
        height: 1688,
      },
    ],
  },
  "raf-sp-platform": {
    word: "زراعت",
    gloss: "Zaraat is Urdu for agriculture.",
    layout: "windows",
    shots: [
      {
        src: "/work/raf-sp-staff.webp",
        alt: "A RAF-SP department page: 51 posts, 33 filled and 18 vacant, with a chart and a list by designation",
        width: 1920,
        height: 1200,
      },
      {
        src: "/work/raf-sp-home.webp",
        alt: "The RAF-SP home page, headed Regional Agriculture Forum",
        width: 1920,
        height: 1200,
      },
    ],
  },
  hisaabscore: {
    word: "حساب",
    gloss: "Hisaab is Urdu for accounts.",
    layout: "score",
    shots: [],
  },
};

export const getProjectArt = (slug: string) => art[slug];
