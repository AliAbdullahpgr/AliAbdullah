export const dynamic = "force-dynamic";

import { Site } from "~/app/_components/site";
import { ChatInterface } from "./_components/chat-interface";
import { getPublicChatConfig } from "~/server/public-cms";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata = {
  title: "Chat — Ali Abdullah",
};

export default async function ChatPage() {
  const config = await getPublicChatConfig();

  return (
    <Site>
      <main id="main" className="chat-page">
        <header className="chat-head">
          <h1>{config.pageTitle ?? "Ask Ali anything"}</h1>
          <p>
            Answers come from an AI model ({config.modelName}), not from Ali. It
            can also draft a message to him.
          </p>
        </header>
        <TRPCReactProvider>
          <ChatInterface />
        </TRPCReactProvider>
      </main>
    </Site>
  );
}
