// The filters of the list page. A list isn't paginated, so they work on the
// cards already on the page. They read the same query params as the filters of
// Explore and My Collection.
import type { MediaItem } from "./api";
import { readRange, RUNTIME_STOPS } from "./rangeFilters.ts";

/** What a card can be filtered by; null where it isn't known. */
export interface FilterValues {
  type: string;
  runtime: number | null;
  year: number | null;
  rating: number | null;
  myRating: number | null;
  genres: string[];
  status: string | null;
  language: string | null;
  services?: string[]; // ids, and "collection"; the page adds them once they are looked up
}

// TMDB files shows under combined genres; split, one choice finds movies and shows alike.
const COMBINED_GENRES: Record<string, string[]> = {
  "Action & Adventure": ["Action", "Adventure"],
  "Sci-Fi & Fantasy": ["Science Fiction", "Fantasy"],
};

export function filterValues(media: MediaItem): FilterValues {
  return {
    type: media.type,
    runtime: media.runtime || null,
    year: Number(media.release_date?.slice(0, 4)) || null,
    // With one decimal, like the card shows it.
    rating: media.tmdb_rating ? Math.round(media.tmdb_rating * 10) / 10 : null,
    // A whole number, like the filter of the other pages compares it.
    myRating: media.user_rating ? Math.round(media.user_rating) : null,
    genres: [...new Set((media.genres ?? []).flatMap((genre) => (Object.hasOwn(COMBINED_GENRES, genre) ? COMBINED_GENRES[genre] : [genre])))],
    status: media.status ?? null,
    language: media.original_language ?? null,
  };
}

const RANGES = ["runtime", "year", "rating", "my_rating"];
const CHOICES: Record<string, (card: FilterValues, watched: boolean) => (string | null)[]> = {
  genre: (card) => card.genres,
  status: (card) => [card.status],
  lang: (card) => [card.language],
  watched: (_, watched) => [watched ? "watched" : "unwatched"],
  service: (card) => card.services ?? [],
};

/** Every query param the filters use. */
export const FILTER_PARAMS = [
  ...RANGES.flatMap((name) => [`${name}_from`, `${name}_to`]),
  ...Object.keys(CHOICES).flatMap((key) => [key, `exclude_${key}`]),
];

/** Whether a card passes the filters in the page's query params. */
export function listFilter(params: URLSearchParams): (card: FilterValues, watched: boolean) => boolean {
  const range = (name: string) => {
    // Read like the slider and the backend do: a reversed pair the other way
    // round, and nothing beyond the last stop of the runtime.
    const most = name === "runtime" ? RUNTIME_STOPS.movie.at(-1)! : Infinity;
    const asked = readRange(params, `${name}_from`, `${name}_to`);
    let [from, to] = [asked.from, asked.to].map((end) => (end === undefined ? end : Math.min(end, most)));
    if (from !== undefined && to !== undefined && from > to) [from, to] = [to, from];
    // An active range never matches a title without a value.
    return (value: number | null) =>
      (from === undefined && to === undefined) || (value !== null && value >= (from ?? -Infinity) && value <= (to ?? Infinity));
  };
  const choice = (key: string) => {
    const wanted = params.getAll(key);
    const unwanted = params.getAll(`exclude_${key}`);
    return (card: FilterValues, watched: boolean) => {
      const values = CHOICES[key](card, watched).map((value) => value ?? "");
      return (!wanted.length || values.some((value) => wanted.includes(value))) && !values.some((value) => unwanted.includes(value));
    };
  };
  const [runtime, year, rating, myRating] = RANGES.map(range);
  const [genre, status, language, watchedState, service] = ["genre", "status", "lang", "watched", "service"].map(choice);
  return (card, watched) =>
    // Runtime is about movies and status about shows: each leaves the other type alone.
    (card.type !== "movie" || runtime(card.runtime)) &&
    (card.type !== "series" || status(card, watched)) &&
    year(card.year) && rating(card.rating) && myRating(card.myRating) &&
    genre(card, watched) && language(card, watched) && service(card, watched) &&
    (card.type === "person" ? !params.has("watched") : watchedState(card, watched));
}

/** The options of each choice that would still find something, with all the other filters as they are. */
export function usefulChoices(params: URLSearchParams, cards: { values: FilterValues; watched: boolean }[]): Record<string, Set<string>> {
  return Object.fromEntries(Object.entries(CHOICES).map(([key, read]) => {
    const others = new URLSearchParams(params);
    others.delete(key);
    others.delete(`exclude_${key}`);
    const matches = listFilter(others);
    return [key, new Set(cards.filter((c) => matches(c.values, c.watched)).flatMap((c) => read(c.values, c.watched).map((value) => value ?? "")))];
  }));
}
