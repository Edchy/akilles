import { ymoveMode } from "@/lib/exercise-media";
import { baseId } from "@/data/chains";
import { byId } from "@/data/exercises";
import { stretchById, cardioById } from "@/data/conditioning";
import { fallbackDemo } from "@/data/external-demos";
import { type ReactNode, useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { Text } from "@/components/text";

import { useColors } from "@/components/field";
import { canPreview, YMovePreview } from "@/components/ymove-preview";
import { GuideVideo } from "@/components/guide-video";
import { Icon } from "@/components/icon";
import { hasIllustration, Illustration } from "@/components/illustration";
import { Sheet } from "@/components/sheet";
import { CLAY_LOOK, colors, fonts, pictureList, PICTURE_WHITE, radii, font, space, dimmed, iconSize, touch, stroke, kicker } from "@/constants/theme";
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
    <Sheet visible={visible} title={fullName(name)} closeLabel="Done" onClose={onClose} background={pictureList()}>
      {visible ? <Guide key={id} id={id} picture={picture} cue={cue} onWhite /> : null}
    </Sheet>
  );
}

export function Guide({
  paused = false,
  id,
  picture = id,
  cue,
  onWhite = false,
}: {
  paused?: boolean;
  picture?: string;
  id: string;
  cue?: string;
  /** On the pictures' own white (`PICTURE_WHITE`): the picture's box is that white too, with no edge. */
  onWhite?: boolean;
}) {
  const guide = guideFor(id);
  return (
    <View style={{ gap: space.l, paddingTop: space.s, width: "100%", maxWidth: 640, alignSelf: "center" }}>
      <GuideMedia key={id} id={id} picture={picture} paused={paused} height={240} onWhite={onWhite} />

      {guide ? <GuideInstructions key={`steps:${id}`} id={id} plain={onWhite} /> : (
        <Text style={{ color: colors.muted, ...font.caption }}>
          {cue ?? "No guide for this one yet."}
        </Text>
      )}
    </View>
  );
}

/** Only this component chooses a demonstration. A missing or failed video
 * may offer an external demo, but never changes the app's visual style. */
export function GuideMedia({ id: named, picture = named, paused = false, height, onWhite = true, name, wrap = node => node }: {
  id: string; picture?: string; paused?: boolean; height: number; wrap?: (node: ReactNode) => ReactNode; onWhite?: boolean; name?: string;
}) {
  const id = baseId(named);
  const preview = canPreview(id);
  const [video, setVideo] = useState(preview);
  const art = !ymoveMode && hasIllustration(picture);
  const fallback = fallbackDemo(id, ymoveMode);
  const label = byId(id)?.name ?? stretchById(id)?.name ?? cardioById(id)?.name ?? name;
  const showAlternative = !preview || !video;
  const search = showAlternative && !art && !fallback && label && !byId(id)?.combo;
  return <>
    {(preview && video) || art ? wrap(preview ? (
      <View style={{ height, borderRadius: radii.corner, overflow: "hidden" }}>
        <YMovePreview key={id} move={id} paused={paused} onVisible={setVideo} />
      </View>
    ) : (
      <Illustration id={picture} melt={onWhite ? PICTURE_WHITE : undefined}
        style={{ height, borderRadius: radii.corner, borderCurve: "continuous", ...(onWhite ? { backgroundColor: PICTURE_WHITE } : {}) }} />
    )) : null}
    {showAlternative && <>
      {ymoveMode && !byId(id)?.combo && (preview || !fallback) ? <Text ui style={{ color: colors.muted, ...font.caption }}>
        {preview ? "Video unavailable. Follow the steps below." : "No matching demo linked for this variation."}
      </Text> : null}
      {fallback?.kind === "reference" ? <ReferenceDemonstration source={fallback} /> : null}
      {search ? <ReferenceDemonstration search source={{ title: "YouTube search", url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(fullName(label) + " exercise proper form") }} /> : null}
      {fallback?.kind === "youtube" ? <>
        {fallback.partial ? <Text ui style={{ color: colors.muted, ...font.caption }}>
          The video shows the forward stretch only.
        </Text> : null}
        <GuideVideo key={id} id={id} />
      </> : null}
    </>}
  </>;
}

function ReferenceDemonstration({ source, search = false }: { source: { title: string; url: string; partial?: boolean }; search?: boolean }) {
  const action = search ? "Find a demo on YouTube" : source.partial ? "See part of the movement" : "See the movement";
  const [failed, setFailed] = useState(false);
  return <View style={{ gap: space.s }}>
    <Pressable accessibilityRole="link" accessibilityLabel={`${action}: ${source.title}. Opens in your browser.`}
      onPress={() => { setFailed(false); void Linking.openURL(source.url).catch(() => setFailed(true)); }}
      style={({ pressed }) => ({ minHeight: touch.row, padding: space.l, borderRadius: radii.corner, backgroundColor: colors.surface,
        flexDirection: "row", alignItems: "center", gap: space.m, opacity: pressed ? dimmed.pressed : 1 })}>
      <View style={{ flex: 1, gap: space.xs }}>
        <Text ui style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>{action}</Text>
        <Text ui style={{ color: colors.muted, ...font.caption }}>{source.title} · Opens in browser</Text>
      </View>
      <Icon name="forward" size={iconSize.m} color={colors.text} />
    </Pressable>
    {failed ? <Text ui accessibilityRole="alert" style={{ color: colors.danger, ...font.caption }}>Couldn’t open the demonstration. Please try again.</Text> : null}
  </View>;
}

/** Shared by the guide sheet and the mobility library, so advice reads consistently. */
export function GuideInstructions({ id, plain = false }: {
  id: string;
  /**
   * On the back of a workout card (23 December 2026): a numbered list on
   * the paper, a hairline between the steps, and no boxes. In a sheet each
   * step is still a box of its own.
   */
  plain?: boolean;
}) {
  const guide = guideFor(id);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [sourceError, setSourceError] = useState(false);
  if (!guide) return null;
  const box = plain
    ? ({ paddingVertical: space.m, borderTopWidth: stroke.hair, borderTopColor: colors.line } as const)
    : ({ padding: space.l, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface } as const);
  return (
    <View style={{ gap: plain ? 0 : space.l }}>
      {/* Each step a card of its own, like Own it below: one look for the whole guide. */}
      <View style={{ gap: plain ? 0 : space.s }}>
        {guide.steps.map((step, i) => (
          <View key={i} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start", ...box }}>
            <Text aria-hidden style={{ width: 30, color: colors.text, fontFamily: fonts.card, ...font.display }}>{i + 1}</Text>
            <View style={{ flex: 1, gap: space.xs }}>
              {guide.stepTitles?.[i] ? <Text ui style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>{guide.stepTitles[i]}</Text> : null}
              <Text style={{ color: colors.text, ...font.body, fontFamily: guide.stepTitles?.[i] ? fonts.text : fonts.strong }}>{step}</Text>
            </View>
          </View>
        ))}
      </View>
      {guide.own ? (
        <View style={{ gap: space.s, ...box }}>
          <Text ui accessibilityRole="header" style={plain ? { color: colors.text, ...kicker } : { color: colors.text, ...font.body, fontFamily: fonts.strong }}>Own it</Text>
          <Text style={{ color: colors.text, ...font.body }}>{guide.own}</Text>
        </View>
      ) : null}
      {plain ? (
        <View style={{ gap: space.s, ...box }}>
          <Text ui accessibilityRole="header" style={{ color: colors.text, ...kicker }}>Watch out</Text>
          <Text style={{ color: colors.text, ...font.body }}>{guide.avoid}</Text>
        </View>
      ) : (
      <View style={{ gap: space.s, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.text, padding: space.l }}>
        <Text ui accessibilityRole="header" style={{ color: colors.ink, ...font.body, fontFamily: fonts.strong }}>Watch out</Text>
        <Text style={{ color: colors.ink, ...font.body }}>{guide.avoid}</Text>
      </View>
      )}
      {guide.sources?.length ? (
        <View style={{ gap: space.xs }}>
          <Pressable accessibilityRole="button" aria-expanded={sourcesOpen}
            onPress={() => setSourcesOpen((open) => !open)} style={{ minHeight: touch.min, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.s }}>
            <Text ui style={{ color: colors.muted, ...font.caption, fontFamily: fonts.strong }}>Technique sources</Text>
            <Icon name={sourcesOpen ? "minus" : "plus"} color={colors.muted} size={iconSize.m} />
          </Pressable>
          {sourcesOpen ? <>
            {guide.own ? <Text ui style={{ color: colors.muted, ...font.caption }}>The pause and control cues are Klay’s coaching approach.</Text> : null}
            {guide.sources.map((source) => <Pressable key={source.url} accessibilityRole="link" accessibilityLabel={`Open ${source.title}`}
              onPress={() => { setSourceError(false); void Linking.openURL(source.url).catch(() => setSourceError(true)); }}
              style={{ minHeight: touch.min, justifyContent: "center", paddingVertical: space.s }}>
              <Text ui style={{ color: colors.rise, ...font.caption, textDecorationLine: "underline" }}>{source.title}</Text>
            </Pressable>)}
            {sourceError ? <Text ui accessibilityRole="alert" style={{ color: colors.danger, ...font.caption }}>Couldn’t open the source. Please try again.</Text> : null}
          </> : null}
        </View>
      ) : null}
    </View>
  );
}
