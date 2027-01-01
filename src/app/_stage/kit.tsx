import { Globe, LockKeyhole, Network, type LucideIcon } from "lucide-react";
import { BRANDS } from "./brands";

function Brand({ name }: { name: keyof typeof BRANDS }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={BRANDS[name]} />
    </svg>
  );
}

const KIT: [string, [string, LucideIcon | keyof typeof BRANDS | null][]][] = [
  [
    "Its own checks",
    [
      ["security_headers", null],
      ["tls_certificate", null],
      ["cookie_flags", null],
      ["dns_email", null],
      ["tech_fingerprint", null],
      ["exposed_paths", null],
    ],
  ],
  [
    "In the sandbox",
    [
      ["openssl", LockKeyhole],
      ["curl", "curl"],
      ["dig", Network],
      ["python", "python"],
      ["browser", Globe],
    ],
  ],
  [
    "Off by default",
    [
      ["nmap", null],
      ["nuclei", null],
      ["sqlmap", null],
    ],
  ],
];

/** What the agent can reach for, set like the spec plate on a machine. */
export function Kit() {
  return (
    <dl className="pt-kit">
      {KIT.map(([title, tools]) => (
        <div key={title}>
          <dt>{title}</dt>
          {tools.map(([name, Icon]) => (
            <dd key={name}>
              {typeof Icon === "string" ? (
                <Brand name={Icon} />
              ) : (
                Icon && <Icon aria-hidden="true" />
              )}
              {name}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}
