import type { MessageConfig } from "@/config/messages";
import type { GameMessage } from "@/core/types/game";

export function createMessage(config: MessageConfig): GameMessage {
  return {
    id: crypto.randomUUID(),
    title: config.title,
    text: config.text,
    image: config.image,
    video: config.video,
    read: false,
    autoOpen: config.autoOpen !== false, // výchozí true
    createdAt: new Date().toISOString(),
  };
}

export function getMediaSrc(msg: GameMessage): { type: "video" | "image"; src: string; fallback: string } {
  if (msg.video) {
    return { type: "video", src: `/video/${msg.video}`, fallback: "/video/message.mp4" };
  }
  if (msg.image) {
    return { type: "image", src: `/pictures/${msg.image}`, fallback: "/pictures/message.png" };
  }
  return { type: "image", src: "/pictures/message.png", fallback: "/pictures/message.png" };
}
