import type { LangCode } from "@contracts/languages";
import { en, type MessageKey } from "./en";

export type MessagePack = Partial<Record<MessageKey, string>>;

export function translate(pack: MessagePack | undefined, key: MessageKey, vars?: Record<string, string | number>): string {
  const template = pack?.[key] ?? en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (vars[name] != null ? String(vars[name]) : match));
}

export function packFor(lang: LangCode, packs: Partial<Record<LangCode, MessagePack>>): MessagePack | undefined {
  return lang === "en" ? undefined : packs[lang];
}
