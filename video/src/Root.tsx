import { Composition, staticFile } from "remotion";

import { LOGO_FPS, LogoFilm, logoFrames } from "./LogoFilm";
import { Chapter, Onboarding, FPS, chapterFrames, filmFrames, recordedChapters } from "./Onboarding";

export const Root = () => (
  <>
    <Composition
      id="Onboarding"
      component={Onboarding}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={filmFrames()}
    />
    {/* The first run's chapters, each recorded one: `npx remotion render src/index.ts Chapter-split out/split.mp4`. */}
    {recordedChapters().map((id) => (
      <Composition
        key={id}
        id={`Chapter-${id}`}
        component={Chapter}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={chapterFrames(id)}
        defaultProps={{ id }}
      />
    ))}
    {/* Square, to sit anywhere. Its length follows the voice: public/voice/logo.json. */}
    <Composition
      id="Logo"
      component={LogoFilm}
      width={1080}
      height={1080}
      fps={LOGO_FPS}
      durationInFrames={logoFrames(2)}
      defaultProps={{ voice: 2 }}
      calculateMetadata={async () => {
        const res = await fetch(staticFile("voice/logo.json"));
        const voice = res.ok ? (await res.json()).seconds : 2;
        return { durationInFrames: logoFrames(voice), props: { voice } };
      }}
    />
  </>
);
