/** Look of one choice in the filter panel: blue when included, red and struck through when excluded. */
export const filterChipClass = [
  "relative px-3 py-1.5 text-xs font-bold rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer select-none",
  "has-[:checked]:bg-blue-600 has-[:checked]:border-blue-500 has-[:checked]:text-white",
  "has-[[data-excluded=true]]:border-red-500/50 has-[[data-excluded=true]]:text-red-400 has-[[data-excluded=true]]:line-through",
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-400",
  "has-[:disabled]:opacity-35 has-[:disabled]:pointer-events-none",
].join(" ");
