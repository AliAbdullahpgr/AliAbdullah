export const dynamic = "force-dynamic";

import { ChatRoom } from "./_components/chat-room";
import { Shell } from "~/app/_components/shell";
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
      <TRPCReactProvider>
        <ChatRoom words={words} email={rows[0]?.value} />
      </TRPCReactProvider>
    </Shell>
  );
}
