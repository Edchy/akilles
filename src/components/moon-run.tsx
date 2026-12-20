import MoonRunCanvas from "@/components/moon-run-canvas";

/** The moon run (see `MoonRunCanvas`); on the web, Skia is loaded first (moon-run.web.tsx). */
export function MoonRun(props: { playing: boolean; still?: number }) {
  return <MoonRunCanvas {...props} />;
}
