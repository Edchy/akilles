import { useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { Text } from "@/components/text";

import { useColors } from "@/components/field";
import { GuideVideo } from "@/components/guide-video";
import { Icon } from "@/components/icon";
import { hasIllustration, Illustration } from "@/components/illustration";
import { Sheet } from "@/components/sheet";
import { CLAY_LOOK, colors, fonts, PICTURE_WHITE, radii, font, space, dimmed } from "@/constants/theme";
import { guideFor } from "@/data/guides";
import { fullName } from "@/lib/exercise-name";

/**
 * The ⓘ beside a movement's name, and the sheet it opens: the picture, how to
 * do it in a few steps, and the one thing to watch for. The same round button
 * as swap beside it, so the two sit as a pair.
 */
export function GuideButton({
  id,
  name,
  cue,
  size = 44,
  onPicture,
}: {
  id: string;
  name: string;
  /** The movement's own one-liner, used where no guide has been written. */
  cue?: string;
  size?: number;
  /** Sitting on an illustration: a white disc so it stands off the picture. */
  onPicture?: boolean;
}) {
  const [open, setOpen] = useState(false);
  // On the lift screen this sits on the family's colour: a tint of it.
  const field = useColors();

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`How to do ${name}`}
        onPress={() => setOpen(true)}
        hitSlop={size < 44 ? (44 - size) / 2 : 0}
        style={({ pressed }) => ({
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radii.pill,
          // On a field, a tint of it; on white, a step darker than the grey
          // panels it usually sits in (a sheet's list), or it disappears.
          backgroundColor: onPicture ? colors.bg : field === colors ? colors.raised : field.surface,
          // Over a photo, a white circle can vanish into a white wall: ink it.
          boxShadow: onPicture ? CLAY_LOOK.bump : undefined,
          opacity: pressed ? dimmed.pressed : 1,
        })}
      >
        <Icon name="info" size={size * 0.5} color={onPicture ? colors.text : field.text} />
      </Pressable>

      <GuideSheet visible={open} id={id} name={name} cue={cue} onClose={() => setOpen(false)} />
    </>
  );
}


/** The how-to on its own, for opening from elsewhere: the lift screen's ⋯. */
export function GuideSheet({
  picture,
  visible,
  id,
  name,
  cue,
  onClose,
}: {
  visible: boolean;
  picture?: string;
  id: string;
  name: string;
  cue?: string;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title={fullName(name)} closeLabel="Done" onClose={onClose} background={PICTURE_WHITE}>
      <Guide id={id} picture={picture} cue={cue} onWhite />
    </Sheet>
  );
}

export function Guide({
  id,
  picture = id,
  cue,
  onWhite = false,
}: {
  picture?: string;
  id: string;
  cue?: string;
  /** On the pictures' own white (`PICTURE_WHITE`): the picture's box is that white too, with no edge. */
  onWhite?: boolean;
}) {
  const guide = guideFor(id);

  return (
    <View style={{ gap: space.xl, paddingTop: space.s, width: "100%", maxWidth: 640, alignSelf: "center" }}>
      {hasIllustration(picture) ? <Illustration
        id={picture}
        melt={onWhite ? PICTURE_WHITE : undefined}
        style={{ height: 240, borderRadius: radii.card, borderCurve: "continuous", ...(onWhite ? { backgroundColor: PICTURE_WHITE } : {}) }}
      /> : guide?.demonstration ? <ReferenceDemonstration key={`demo:${id}`} source={guide.demonstration} /> : null}

      <GuideVideo key={`video:${id}`} id={id} />

      {guide ? <GuideInstructions key={`steps:${id}`} id={id} /> : (
        <Text style={{ color: colors.muted, ...font.small }}>
          {cue ?? "No guide for this one yet."}
        </Text>
      )}
    </View>
  );
}

function ReferenceDemonstration({ source }: { source: { title: string; url: string } }) {
  const [failed, setFailed] = useState(false);
  return <View style={{ gap: space.s }}>
    <Pressable accessibilityRole="link" accessibilityLabel={`See the movement: ${source.title}. Opens in your browser.`}
      onPress={() => { setFailed(false); void Linking.openURL(source.url).catch(() => setFailed(true)); }}
      style={({ pressed }) => ({ minHeight: 64, padding: space.xl, borderRadius: radii.button, backgroundColor: colors.surface,
        flexDirection: "row", alignItems: "center", gap: space.l, opacity: pressed ? dimmed.pressed : 1 })}>
      <View style={{ flex: 1, gap: space.xs }}>
        <Text ui style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>See the movement</Text>
        <Text ui style={{ color: colors.muted, ...font.caption }}>{source.title} · Opens in browser</Text>
      </View>
      <Icon name="forward" size={20} color={colors.text} />
    </Pressable>
    {failed ? <Text ui accessibilityRole="alert" style={{ color: colors.danger, fontSize: font.caption.fontSize }}>Couldn’t open the demonstration. Please try again.</Text> : null}
  </View>;
}

/** Shared by the guide sheet and the mobility library, so advice reads consistently. */
export function GuideInstructions({ id }: { id: string }) {
  const guide = guideFor(id);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [sourceError, setSourceError] = useState(false);
  if (!guide) return null;
  return (
    <View style={{ gap: space.xl }}>
      {/* Each step a card of its own, like Own it below: one look for the whole guide. */}
      <View style={{ gap: space.m }}>
        {guide.steps.map((step, i) => (
          <View key={i} style={{ flexDirection: "row", gap: space.l, alignItems: "flex-start", padding: space.xl,
            borderRadius: radii.button, borderCurve: "continuous", backgroundColor: colors.surface }}>
            <Text aria-hidden style={{ width: 30, color: colors.text, fontFamily: fonts.bold, ...font.display }}>{i + 1}</Text>
            <View style={{ flex: 1, gap: space.xs }}>
              {guide.stepTitles?.[i] ? <Text ui style={{ color: colors.text, ...font.body, fontWeight: "700" }}>{guide.stepTitles[i]}</Text> : null}
              <Text style={{ color: colors.text, ...font.body, fontWeight: guide.stepTitles?.[i] ? "400" : "700" }}>{step}</Text>
            </View>
          </View>
        ))}
      </View>
      {guide.own ? (
        <View style={{ gap: space.s, padding: space.xl, borderRadius: radii.button, borderCurve: "continuous", backgroundColor: colors.surface }}>
          <Text ui accessibilityRole="header" style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>Own it</Text>
          <Text style={{ color: colors.text, ...font.body }}>{guide.own}</Text>
        </View>
      ) : null}
      <View style={{ gap: space.m, borderRadius: radii.button, borderCurve: "continuous", backgroundColor: colors.text, padding: space.xl }}>
        <Text ui accessibilityRole="header" style={{ color: colors.white, fontSize: font.body.fontSize, fontWeight: "700" }}>Watch out</Text>
        <Text style={{ color: colors.white, ...font.body }}>{guide.avoid}</Text>
      </View>
      {guide.sources?.length ? (
        <View style={{ gap: space.xs }}>
          <Pressable accessibilityRole="button" aria-expanded={sourcesOpen}
            onPress={() => setSourcesOpen((open) => !open)} style={{ minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m }}>
            <Text ui style={{ color: colors.muted, fontSize: font.small.fontSize, fontWeight: "600" }}>Technique sources</Text>
            <Icon name={sourcesOpen ? "minus" : "plus"} color={colors.muted} size={18} />
          </Pressable>
          {sourcesOpen ? <>
            {guide.own ? <Text ui style={{ color: colors.muted, ...font.caption }}>The pause and control cues are Klay’s coaching approach.</Text> : null}
            {guide.sources.map((source) => <Pressable key={source.url} accessibilityRole="link" accessibilityLabel={`Open ${source.title}`}
              onPress={() => { setSourceError(false); void Linking.openURL(source.url).catch(() => setSourceError(true)); }}
              style={{ minHeight: 44, justifyContent: "center", paddingVertical: space.s }}>
              <Text ui style={{ color: colors.rise, ...font.small, textDecorationLine: "underline" }}>{source.title}</Text>
            </Pressable>)}
            {sourceError ? <Text ui accessibilityRole="alert" style={{ color: colors.danger, fontSize: font.caption.fontSize }}>Couldn’t open the source. Please try again.</Text> : null}
          </> : null}
        </View>
      ) : null}
    </View>
  );
}
