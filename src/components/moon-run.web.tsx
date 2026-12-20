import { WithSkiaWeb } from "@shopify/react-native-skia/lib/module/web";

/**
 * The moon run on the web: Skia's CanvasKit is loaded first, from
 * public/canvaskit.wasm (copied there by `npm run postinstall`), and the run
 * drawn once it is in. Nothing shows until then: the card is whole without it.
 */
export function MoonRun(props: { playing: boolean; still?: number }) {
  return (
    <WithSkiaWeb
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() => import("@/components/moon-run-canvas")}
      componentProps={props}
      fallback={null}
    />
  );
}
