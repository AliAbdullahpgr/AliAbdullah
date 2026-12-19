import Image from "next/image";
import type { Build } from "./builds";

export function BuildGrid({ builds }: { builds: Build[] }) {
  return (
    <ul className="builds">
      {builds.map((build) => (
        <li key={build.title}>
          <a href={build.href}>
            <div className="build-picture">
              {build.shot && (
                <Image
                  {...build.shot}
                  sizes="(min-width: 821px) 600px, 92vw"
                />
              )}
              {build.command && (
                <pre>
                  <code>{build.command.join("\n")}</code>
                </pre>
              )}
            </div>
            <h3>{build.title}</h3>
            <p>{build.desc}</p>
            <span className="build-link">{build.linkLabel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
