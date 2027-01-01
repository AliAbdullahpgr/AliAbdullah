"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Smash } from "~/app/_stage/smash";
import { SKINS, type Skin } from "./skins";

const ChatInterface = dynamic(
  () => import("./chat-interface").then((mod) => mod.ChatInterface),
  { ssr: false },
);

/** The chat and the panel beside it, which shows whichever agent is answering. */
export function ChatRoom({
  words,
  email,
}: {
  words: string[];
  email?: string;
}) {
  const [skin, setSkin] = useState<Skin>(SKINS[0]!);
  return (
    <div className="talk">
      <Smash
        key={skin.id}
        className="smash-talk"
        lines={words}
        agents={[skin.id]}
      >
        <p className="talk-who">
          It&apos;s an AI, not me. It can get things wrong.
        </p>
      </Smash>
      <ChatInterface email={email} onSkin={setSkin} />
    </div>
  );
}
