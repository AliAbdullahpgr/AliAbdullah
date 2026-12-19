export const dynamic = "force-dynamic";

import { ChatInterface } from "./_components/chat-interface";
import { Shell } from "~/app/_components/shell";
import { Smash } from "~/app/_stage/smash";
import { getPublicChatConfig, getPublicSiteConfigs } from "~/server/public-cms";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata = {
  title: "Chat — Ali Abdullah",
  description: "Ask an AI about Ali and their work.",
};

export default async function ChatPage() {
  const [config, rows] = await Promise.all([
    getPublicChatConfig(),
    getPublicSiteConfigs(["contact.email"]),
  ]);
  const words = (config.pageTitle ?? "Ask Ali anything").split(" ");

  return (
    <Shell agents={["opencode", "claude"]}>
      <div className="talk">
        <Smash className="smash-talk" lines={words} agents={["claude"]}>
          <p className="talk-who">
            It&apos;s an AI ({config.modelName}), not me. It can get things
            wrong.
          </p>
        </Smash>
        <TRPCReactProvider>
          <ChatInterface email={rows[0]?.value} />
        </TRPCReactProvider>
      </div>
    </Shell>
  );
}
