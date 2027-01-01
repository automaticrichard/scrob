import { m } from "../paraglide/messages.js";
import { api, type UserPreferences } from "./api";
import { askedServices, isStreamingService, serviceNames } from "./streaming-services";

/** The filter panel's choice of where a title has to stream: anywhere the viewer can watch it, in their
 * collection, or on single services from their profile (TMDB's watch-provider ids). */
export async function serviceSection(url: URL, profile: UserPreferences | null, token: string) {
  const picked = profile?.streaming_services ?? [];
  // The best-known services have a name without asking TMDB.
  const services = picked.every(isStreamingService) ? []
    : await api.media.watchProviders(profile!.country ?? "US", token).then((r) => r.providers, () => []);
  const names = serviceNames(services);
  const options = [
    { value: "any", label: m.list_available_filter() },
    { value: "collection", label: m.filter_in_my_collection() },
    ...picked.map((id) => ({ value: id, label: names[id] ?? `#${id}` })),
  ];
  const selected = askedServices(url.searchParams, options.map((option) => option.value));
  return {
    key: "service",
    label: m.filter_my_services(),
    options,
    fold: picked.length ? { after: 2, label: m.filter_single_services() } : undefined,
    firstIsAny: true,
    selected,
  };
}
