export const dynamic = "force-dynamic";

import { ChatRoom } from "./_components/chat-room";
import { Shell } from "~/app/_components/shell";
import { PAGE_SEO, pageMetadata } from "~/lib/seo";
import { getPublicChatConfig, getPublicSiteConfigs } from "~/server/public-cms";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata = pageMetadata({
  title: PAGE_SEO.chat.title,
  description: PAGE_SEO.chat.description,
  path: PAGE_SEO.chat.path,
  robots: { index: false, follow: true },
});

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
