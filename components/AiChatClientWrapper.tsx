"use client";

import dynamic from "next/dynamic";

const AiChatWidget = dynamic(
  () => import("@/components/AiChatWidget").then((mod) => mod.AiChatWidget),
  { ssr: false }
);

export function AiChatClientWrapper() {
  return <AiChatWidget />;
}
