import { getPublicSiteConfigs } from "~/server/public-cms";
import { LINKS } from "~/lib/portfolio";
import { Nap } from "./nap";
import { Smash } from "~/app/_stage/smash";
import type { AgentId } from "~/app/_stage/agents";

export async function Footer({
  agents = ["kiro", "codex"],
}: {
  agents?: AgentId[];
}) {
  const rows = await getPublicSiteConfigs([
    "contact.email",
    "contact.github",
    "contact.linkedin",
    "contact.location",
  ]);
  const cfg = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const email = cfg["contact.email"];
  const links: [string, string][] = [
    ["CV", "/Ali-Abdullah-CV.pdf"],
    ["GitHub", cfg["contact.github"] ?? LINKS.github],
    ["LinkedIn", cfg["contact.linkedin"] ?? LINKS.linkedin],
    ["Instagram", LINKS.instagram],
    ["YouTube", LINKS.youtube],
    ["LeetCode", LINKS.leetcode],
  ];

  return (
    <footer id="contact" className="reach">
      <Smash
        as="h2"
        className="smash-contact"
        lines={["Let’s", "talk."]}
        accent={1}
        agents={agents}
        floor={<span>{cfg["contact.location"] ?? "Multan, Pakistan"}</span>}
      >
        <Nap />
        <div className="contact-ways">
          {email && (
            <a className="mail" href={`mailto:${email}`}>
              {email}
            </a>
          )}
          <ul>
            {links.map(([name, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Smash>
    </footer>
  );
}
