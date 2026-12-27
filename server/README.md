# Klay exercise media

The app starts in Klay mode unless a media service is configured. The normal Expo and static web builds work without a server. Klay mode uses the bundled illustrations where they exist and can still offer external demonstration links.

## Local trial

Use `npm run start:ymove` with `YMOVE_API_KEY` in the ignored `.local.env` file. This opts a development build into the existing Metro preview. The local preview takes priority over a hosted origin. Use `npm start` with no hosted origin for a local Klay session.

## Hosted service

1. Run `node server/media.cjs` with Node 22 or newer behind an HTTPS reverse proxy. The service needs `server/media.cjs`, `server/ymove.cjs` and `src/data/ymove-clips.json` in their repository locations. Refresh the JSON and restart the service when changing mappings.
2. Set `YMOVE_API_KEY` in the server's environment secrets. The hosted process does not load development env files. Keep this key out of Expo public variables, client app configuration and client code.
3. Set `KLAY_MEDIA=ymove` in the server environment. For browser access also set `KLAY_WEB_ORIGIN` to the exact origin of the Klay site, such as `https://klay.expo.app`, without a trailing slash. The default listener is `127.0.0.1:8787`. Set `HOST` and `PORT` to suit the server host.
4. Build the client once with the public HTTPS origin of that service, for example `EXPO_PUBLIC_KLAY_MEDIA_ORIGIN=https://media.example.org`. Use the origin only, with no route, credentials or query. This value is bundled into the app. Existing builds without it stay local.
5. Check `GET /v1/exercise-media` on the service. It returns only `{"mode":"ymove"}` or `{"mode":"klay"}`. This check never requests a video. A production clip request goes to `GET /v1/exercise-media/<klay-id>` with the header `X-Klay-Media: 1`. Opening a mapped demonstration can consume the subscription allowance.

Before cancelling the subscription, set `KLAY_MEDIA=klay` and restart the service. New sessions will use Klay without an app rebuild. Existing sessions keep their visual style until the app restarts or the browser reloads. The disabled server rejects new video requests. An already playing stream is not remotely revoked by this switch. See the [YMove subscription terms](https://ymove.app/terms-and-conditions).

## Availability and limits

- Hosted startup checks the [YMove account status](https://ymove.app/exercise-api/docs) through the service. Only active accounts and unexpired trials enable video. The service reuses a status result for up to one minute, bounded by the reported trial expiry. It retries failed checks after five seconds. A failed or slow launch check keeps the session local. Startup waits at most 1.5 seconds alongside fonts and workout restoration.
- In an active YMove session, a missing clip, exhausted allowance or video error leaves written guidance and available external demos. These conditions do not switch individual cards to clay imagery.
- The service accepts only mapped Klay exercise IDs. It shares concurrent lookups for the same clip and returns only a temporary stream URL. It does not persist responses. Keep proxy caching and response body logging disabled.
- The public service has no user sign-in. Its web origin check and request header do not authenticate native users. Use a gateway with per-client abuse controls and usage monitoring before public exposure. The server independently limits upstream video lookups to 30 per rolling minute per process. Set `KLAY_MEDIA_REQUESTS_PER_MINUTE` for a different ceiling. This ceiling does not enforce the account's monthly quota across replicas.
- Run `node --test tests/exercise-media.cjs tests/ymove-preview.cjs` for offline tests with simulated provider responses.
