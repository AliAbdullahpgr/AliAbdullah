import Link from "next/link";
import { type Metadata } from "next";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";

export const metadata: Metadata = {
  title: "Not found — Ali Abdullah",
  description: "Nothing lives at this address.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Shell>
      <Smash
        className="smash-hero smash-404"
        lines={["Already", "broken."]}
        agents={["claude", "codex", "kiro"]}
        loose={3}
      >
        <div className="hero-who">
          <p>Nothing lives at this address.</p>
          <Link className="go" href="/">
            Go home
          </Link>
        </div>
      </Smash>
    </Shell>
  );
}
