import { Button, LinkButton } from "@/components/buttons";
import { useEffect, useState } from "react";
import { Platform, Share, View } from "react-native";

import { Text } from "@/components/text";
import { colors, font, space } from "@/constants/theme";
import { clearSoundLog, onSoundLog, soundEvents, soundLogText } from "@/lib/sound-log";

/** How many of the latest moments are shown; the shared text has them all. */
const SHOWN = 80;

/**
 * Settings › Sound log, for the owner: what the voice and the chimes did
 * during the last workouts (`lib/sound-log.ts`), newest at the bottom, and a
 * way to send it all on as text.
 */
export function SoundLog() {
  const [, redraw] = useState(0);
  useEffect(() => onSoundLog(() => redraw((n) => n + 1)), []);
  const events = soundEvents();
  const shown = events.slice(-SHOWN);
  const mono = Platform.select({ ios: "Menlo", default: "monospace" });

  return (
    <View style={{ gap: space.m, paddingTop: space.s }}>
      <Text variant="caption" style={{ color: colors.muted }}>
        Everything the voice and the chimes did since the app was opened: {events.length} moments. Do a
        routine, then send it: Copy in the list that opens puts it on the clipboard. Closing the app clears it.
      </Text>
      <Button kind="primary"
        label="Send or copy the log"
        disabled={!events.length}
        onPress={() => Share.share({ message: soundLogText() }).catch(() => {})}
      />
      <LinkButton kind="quiet" label="Clear" disabled={!events.length} onPress={clearSoundLog} />
      {shown.length ? (
        <View style={{ gap: space.xs }}>
          {events.length > SHOWN ? (
            <Text variant="caption" style={{ color: colors.muted }}>
              … {events.length - SHOWN} earlier, in the shared text
            </Text>
          ) : null}
          {shown.map((e, i) => (
            <Text key={`${e.at}:${i}`} selectable style={{ fontFamily: mono, ...font.caption, color: colors.text }}>
              {new Date(e.at).toTimeString().slice(0, 8)} {e.what}
              {e.detail ? <Text style={{ fontFamily: mono, ...font.caption, color: colors.muted }}> {e.detail}</Text> : null}
            </Text>
          ))}
        </View>
      ) : (
        <Text variant="caption" style={{ color: colors.muted }}>Nothing yet. Start a routine with the voice on.</Text>
      )}
    </View>
  );
}
