import { LoginForm } from "./_components/login-form";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";
import { pageMetadata } from "~/lib/seo";

export const metadata = pageMetadata({
  title: "Sign in — Ali Abdullah",
  description: "Sign in to the Ali Abdullah dashboard.",
  path: "/login",
  robots: { index: false, follow: false },
});

export default function LoginPage() {
  return (
    <Shell>
      <div className="talk">
        <Smash
          className="smash-talk"
          lines={["Only", "Ali."]}
          agents={["kiro"]}
        />
        <LoginForm />
      </div>
    </Shell>
  );
}
