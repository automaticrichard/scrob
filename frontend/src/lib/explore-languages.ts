// Original languages offered by the Explore filters: [TMDB code, English name].
// "cn" is TMDB's code for Cantonese; Intl calls it "yue".
import { m } from "../paraglide/messages.js";
import { getLocale } from "../paraglide/runtime.js";
import type { UserPreferences } from "./api";
import { localizedLanguageName } from "./labels.ts";

const EXPLORE_LANGUAGES: [string, string][] = [
  ["ar", "Arabic"], ["bn", "Bengali"], ["bg", "Bulgarian"], ["cn", "Cantonese"],
  ["zh", "Chinese"], ["cs", "Czech"], ["da", "Danish"], ["nl", "Dutch"],
  ["en", "English"], ["fi", "Finnish"], ["fr", "French"], ["de", "German"],
  ["el", "Greek"], ["gu", "Gujarati"], ["he", "Hebrew"], ["hi", "Hindi"],
  ["hr", "Croatian"], ["hu", "Hungarian"], ["is", "Icelandic"], ["id", "Indonesian"], ["it", "Italian"],
  ["ja", "Japanese"], ["kn", "Kannada"], ["ko", "Korean"], ["ms", "Malay"],
  ["ml", "Malayalam"], ["mr", "Marathi"], ["no", "Norwegian"], ["fa", "Persian"],
  ["pl", "Polish"], ["pt", "Portuguese"], ["pa", "Punjabi"], ["ro", "Romanian"],
  ["ru", "Russian"], ["sr", "Serbian"], ["si", "Sinhala"], ["es", "Spanish"], ["sw", "Swahili"],
  ["sv", "Swedish"], ["tl", "Tagalog"], ["ta", "Tamil"], ["te", "Telugu"],
  ["th", "Thai"], ["tr", "Turkish"], ["uk", "Ukrainian"], ["ur", "Urdu"],
  ["vi", "Vietnamese"],
];

const COMMON_LANGUAGES = ["en", "es", "fr", "hi", "ja", "ko", "zh"];

/** The options of the filter panel's language section. Of many, only the viewer's own languages (interface,
 * content and metadata) and the most common ones are in view, and the others fold away. */
export function languageChoices(options: { value: string; label: string }[], profile: Pick<UserPreferences, "content_language" | "metadata_language"> | null) {
  if (options.length < 14) return { options };
  const own = [getLocale(), profile?.content_language, profile?.metadata_language].map((code) => code?.split("-")[0]);
  const first = [...new Set([...own, ...COMMON_LANGUAGES])].flatMap((code) => options.filter((o) => o.value === code));
  return {
    options: [...first, ...options.filter((o) => !first.includes(o))],
    fold: { after: first.length, label: m.filter_other_languages() },
  };
}

export function exploreLanguageOptions(): { value: string; label: string }[] {
  return EXPLORE_LANGUAGES.map(([value, english]) => ({
    value,
    label: localizedLanguageName(value === "cn" ? "yue" : value, english),
  }));
}
