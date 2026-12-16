import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

/** The putty page (`CLAY_LOOK.page`): the shell is the same colour as the app, so nothing flashes. */
const PAGE = "#EEF0F4";
const URL = "https://klay.expo.app";
const TITLE = "Klay. Get in shape.";
const DESCRIPTION = "The gym app for people who quit gym apps. No plan to make, no days to make up: one exercise at a time, with the weight and reps already decided.";

/**
 * Before the script has run, the page shows the clay K on putty, as the
 * phone's own splash does, instead of a blank page. The root layout takes it
 * away once the fonts and the saved training are in (`_layout.tsx`).
 */
const BOOT_CSS = `
body{background-color:${PAGE};}
#boot{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:${PAGE};font:16px/1.4 system-ui,sans-serif;color:#1C1D26;text-align:center;padding:24px}
#boot img{width:120px;height:120px}
`;

/**
 * The web page around the app, for the web version friends try. The
 * manifest and the Apple tags let "Add to Home Screen" give Klay its own
 * name and icon and open it full screen, without Safari's bars.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content={DESCRIPTION} />
        <meta name="theme-color" content={PAGE} />
        {/* A link sent in a chat shows the cast and what Klay is. */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Klay" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content={`${URL}/og.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="The word Klay over eight clay people of every age and shape, and the line: Get in shape." />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="manifest" href="/manifest.json" />
        {/* The clay K: black on paper, white on black when the system is dark. */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-light.png"
          media="(prefers-color-scheme: light)"
        />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-dark.png"
          media="(prefers-color-scheme: dark)"
        />
        <link rel="apple-touch-icon" href="/icon-180.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Klay" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: BOOT_CSS }} />
      </head>
      <body>
        <div id="boot">
          <img src="/boot.webp" alt="" width={120} height={120} fetchPriority="high" />
          <noscript>Klay needs JavaScript to run. Turn it on and reload the page.</noscript>
        </div>
        {children}
      </body>
    </html>
  );
}
