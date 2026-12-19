import { LoginForm } from "./_components/login-form";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";

export const metadata = {
  title: "Sign in — Ali Abdullah",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <Shell>
      <div className="talk">
        <Smash
          className="smash-talk"
          lines={["Only", "Ali."]}
          agents={["plain"]}
        />
        <LoginForm />
      </div>
    </Shell>
  );
}
