import assert from "node:assert/strict";
import test from "node:test";

import { exploreLanguageOptions, languageChoices } from "../src/lib/explore-languages.ts";

const codes = (options) => options.map((option) => option.value);

test("the viewer's own languages and the most common ones come first, the others fold away", () => {
  const all = exploreLanguageOptions();
  const { options, fold } = languageChoices(all, { content_language: "de-AT", metadata_language: "hr" });
  const first = ["en", "de", "hr", "es", "fr", "hi", "ja", "ko", "zh"];
  assert.deepEqual(codes(options.slice(0, fold.after)), first);
  assert.deepEqual(codes(options.slice(fold.after)), codes(all).filter((code) => !first.includes(code)));
});

test("without a profile only the common ones come first, and a few languages stay as they are", () => {
  const all = exploreLanguageOptions();
  assert.equal(languageChoices(all, null).fold.after, 7);
  assert.deepEqual(languageChoices(all.slice(0, 5), null), { options: all.slice(0, 5) });
});
