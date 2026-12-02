# Klay's intro film

About a minute, made in code with [Remotion](https://remotion.dev). The body tells it in clay pictures; the app appears once, recorded from the real thing, with a finger tapping and swiping; there is a caption for every line, a voice, music and a few sounds. The app plays it at the start of the intro (`assets/video/intro.mp4`).

- `SCRIPT.md`: the words and pictures, scene by scene.
- `src/script.ts`: the same, as the film reads it: each line, its pictures, and the words they are cued to.
- `src/Onboarding.tsx`: how it looks and sounds.
- `public/voice/film.mp3` and `film.json`: the voice, in one take, with when every word is said.
- `public/clay/`: the clay pictures (`npm run pictures`, from `art/clay/`).
- `public/app/`: the app, recorded (`npm run app`).

## Making it

```sh
npm install
npm run voice          # record the script in one take (ElevenLabs)
npm run studio         # watch and scrub it in the browser
npm run render         # out/klay-onboarding.mp4
```

Then the app's copy, 720 wide and small:

```sh
ffmpeg -i out/klay-onboarding.mp4 -vf scale=720:1280 -c:v libx264 -preset slow -crf 27 \
  -maxrate 600k -bufsize 1200k -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  ../assets/video/intro.mp4
```

The ElevenLabs key is read from `.local.env` at the top of the project (`ELEVEN_API_KEY=…`) or `video/.env`; both are ignored by git. With no key, `npm run voice:scratch` uses the Mac's own voice so the scenes can still be timed. Shots are cued to words, not seconds, so a new take never breaks the timing.

## The app

When the app changes, record it again. The web build runs in headless Chrome as an iPhone, with a save made by the app's own store (`capture/save.cjs`), and is driven by touch (`capture/record.mjs`): Start tapped on Next up; on the bench press, the circles filled with one tapped down, then a swipe on to the next card, past it and back; and the ⋯ menu opened to swap for today. Your Metro, simulator and saves are never touched.

```sh
cd .. && npx expo export -p web --output-dir /tmp/klay-web && cd video
npm run app -- /tmp/klay-web
```

It prints when each clip is still and when it moves. The app shots in `src/script.ts` name moments by their time in the clip (`span`, `event`), so check those against what it printed.
