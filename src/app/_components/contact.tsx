import Link from "next/link";
import { getPublicSiteConfigs } from "~/server/public-cms";
import { socials } from "./socials";

const CONTACT_KEYS = [
  "contact.email",
  "contact.github",
  "contact.linkedin",
  "contact.location",
  "footer.availability",
];

const isUrl = (value?: string) => value?.startsWith("http");

/** The closing section of every public page. Reads its own links so no page can show stale ones. */
export async function Contact() {
  const configs = await getPublicSiteConfigs(CONTACT_KEYS);
  const cfg = Object.fromEntries(configs.map((c) => [c.key, c.value]));
  const email = cfg["contact.email"] ?? "aliabdullah3676@gmail.com";

  return (
    <footer className="contact" id="contact">
      <div className="contact-tiles" aria-hidden="true" />
      <div className="wrap">
        <h2>Want to talk about tech?</h2>
        <a className="contact-email" href={`mailto:${email}`}>
          {email}
        </a>
        <div className="contact-foot">
          <p>
            {cfg["footer.availability"] ?? "Available for collaboration"}
            <br />
            {cfg["contact.location"] ?? "Multan, Pakistan"}
          </p>
          <ul>
            {isUrl(cfg["contact.github"]) && (
              <li>
                <a href={cfg["contact.github"]}>GitHub</a>
              </li>
            )}
            {isUrl(cfg["contact.linkedin"]) && (
              <li>
                <a href={cfg["contact.linkedin"]}>LinkedIn</a>
              </li>
            )}
            <li>
              <a href={socials.instagram}>Instagram</a>
            </li>
            <li>
              <a href={socials.youtube}>YouTube</a>
            </li>
            <li>
              <a href={socials.leetcode}>LeetCode</a>
            </li>
            <li>
              <Link href="/chat">Ask the chat about my work</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
