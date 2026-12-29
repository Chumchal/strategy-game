import type { GameState, MessageConfig } from "@/core/types/game";
import { appendMessage } from "./stateHelpers";

export function addMessage(state: GameState, config: MessageConfig): GameState {
  return { ...state, messages: appendMessage(state.messages, config) };
}

export function deleteMessage(state: GameState, id: string): GameState {
  return { ...state, messages: state.messages?.filter((m) => m.id !== id) };
}

export function deleteReadMessages(state: GameState): GameState {
  if (!state.messages?.some((m) => m.read)) return state;
  return { ...state, messages: state.messages.filter((m) => !m.read) };
}

export function markMessageRead(state: GameState, id: string): GameState {
  const message = state.messages?.find((m) => m.id === id);
  if (!message || message.read) return state;
  return {
    ...state,
    messages: state.messages?.map((m) => (m.id === id ? { ...m, read: true } : m)),
  };
}
