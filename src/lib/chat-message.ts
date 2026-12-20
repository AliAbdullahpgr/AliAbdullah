import type { UIMessage } from "ai";

export type Form = "message" | "meeting";

export interface ProjectCard {
  slug: string;
  title: string;
  line: string;
  image?: { src: string; alt: string };
}

/** A chat message as the page and the server both know it. */
export type ChatMessage = UIMessage<
  /** Seconds the answer took. */
  { took?: number },
  {
    projects: ProjectCard[];
    form: Form;
    /** Questions the visitor could ask next. */
    next: string[];
  }
>;

export const textOf = (message: ChatMessage) =>
  message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
