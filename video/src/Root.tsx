import { Composition, staticFile } from "remotion";

import { FirstRun, FirstRunAll, RUN_FPS, allRecorded, recordedRuns, runAllFrames, runFrames } from "./FirstRun";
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
    {/* The first run's films, second making (src/first-run.ts): `npx remotion render src/index.ts Run-every out/run-every.mp4`. */}
    {/* The four as one film, as the app plays them: `npx remotion render src/index.ts Run out/run/run.mp4`. */}
    {allRecorded() ? <Composition id="Run" component={FirstRunAll} width={1080} height={1920} fps={RUN_FPS} durationInFrames={runAllFrames()} /> : null}
    {recordedRuns().map((id) => (
      <Composition key={id} id={`Run-${id}`} component={FirstRun} width={1080} height={1920} fps={RUN_FPS} durationInFrames={runFrames(id)} defaultProps={{ id }} />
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
