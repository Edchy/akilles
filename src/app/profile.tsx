import { fullName } from "@/lib/exercise-name";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { Icon, type IconName } from "@/components/icon";
import { Mark } from "@/components/mark";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { familyEdge, CARD_BAND_OVER, cardGround, cardLines, dimmed, fonts, mix, profileColors, radii, font, space, screenEdge, stroke, TEMPO, TEMPO_ORANGE, touch, iconSize, kicker } from "@/constants/theme";
import { Button } from "@/components/buttons";
import { FootPrint } from "@/components/card-pattern";
import { Lane } from "@/components/lane";
import { Numeral } from "@/components/numeral";
import { dayName } from "@/lib/day-name";
import { TempoTop } from "@/components/tempo-top";
import { byId } from "@/data/exercises";
import { familyOf, type Family } from "@/data/families";
import {
  cardioGains,
  comebacks,
  controlLike,
  controlTime,
  honestSets,
  liftedLike,
  monthSessions,
  records,
  secondsUnderControl,
  strengthGains,
  totalLifted,
  weekStreak,
} from "@/lib/insights";
import { useSession, workoutFamily, type SessionState } from "@/store/session";

/** How many of each kind of good news: the best few, the rest is in Lifts. */
const SHOWN = 3;

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const { state } = useSession();
  const P = profileColors();
  const { log } = state;
  const latest = log.at(-1);
  const liftCount = new Set(log.flatMap((s) => s.entries.flatMap((e) => (e.kind === "lift" ? [e.exerciseId] : [])))).size;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: P.page }}
      contentContainerStyle={{
        paddingTop: insets.top + screenEdge.top,
        paddingHorizontal: space.l,
        paddingBottom: barSpace + screenEdge.bottom,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        gap: space.s,
      }}
    >
      {/* No title: the tab bar already says Profile. A bento of dark cards:
          the week across the top, then the ways on — Exercises the biggest,
          every move there is to look up — then the numbers. Plans are changed
          on Plan, nowhere else. */}
      <Week state={state} />

      {/* The ways on: three bars of ink, each a whole row to press. (They were three tiles.) */}
      <Button kind="primary" size="large" label="Exercises" trailingIcon="forward" accessibilityLabel="Exercises. Every move, with videos" onPress={() => router.push("/exercises")} />
      <Button kind="primary" size="large" label="History" trailingIcon="forward" accessibilityLabel={latest ? `History. Last ${shortDay(latest.startedAt)}${liftCount > 0 ? `. ${liftCount} ${liftCount === 1 ? "lift" : "lifts"} tracked` : ""}` : "History"} onPress={() => router.push("/history")} />
      <Button kind="primary" size="large" label="Settings" trailingIcon="forward" accessibilityLabel="Settings. Sound, pictures, backups" onPress={() => router.push("/settings")} />

      {log.length > 0 ? <Totals state={state} /> : null}

      {log.length === 0 ? (
        <Card title="Your results" icon="progress">
          <Text style={{ color: P.text, ...font.body }}>
            Finish a workout and this fills in: your time under control, how much stronger you are,
            and every record you set.
          </Text>
        </Card>
      ) : (
        <News state={state} />
      )}
    </ScrollView>
  );
}

// ---- the week ----

const dayStart = (time: number) => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** "Thu 19 Nov". */
const shortDay = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** Monday to Sunday, the days you trained filled in. Calendar days keep daylight-saving weeks whole. */
function Week({ state }: { state: SessionState }) {
  const today = dayStart(Date.now());
  const monday = new Date(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const trained = new Set([
    ...state.log.map((session) => dayStart(session.startedAt)),
    ...Object.values(state.history).flatMap((entry) => (entry.lastTrainedAt ? [dayStart(entry.lastTrainedAt)] : [])),
  ]);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    return date.getTime();
  });
  const count = days.filter((day) => trained.has(day)).length;
  const streak = weekStreak(state.log);
  // The week as the hero (23 December 2026; the user's choice from the
  // board): one card like Today's, in the colour of the workout you did
  // last. The days trained as a giant outlined numeral, the week's days as
  // lanes on the band. (It was a brown block with seven day circles.)
  const last = state.log.at(-1);
  const lastWorkout = last ? state.workouts.find((w) => w.id === last.workoutId) : undefined;
  const family: Family = lastWorkout ? workoutFamily(state, lastWorkout) : "goal";
  const ink = TEMPO.ink;
  const range = `${new Date(days[0]).getDate()}–${new Date(days[6]).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
  const line = count === 0 ? "No days yet. The first one is the hardest." : streak > 1 ? `${count === 1 ? "day" : "days"} trained. ${streak} weeks in a row.` : `${count === 1 ? "day" : "days"} trained this week.`;
  return (
    <View style={{ borderWidth: stroke.ink, borderColor: ink, borderRadius: radii.corner, overflow: "hidden", backgroundColor: cardGround(family), ...familyEdge(family) }}>
      <FootPrint family={family} color={cardLines(family)} />
      <View style={{ paddingHorizontal: space.m, paddingTop: space.m }}>
        <Text accessibilityRole="header" style={{ color: ink, fontFamily: fonts.card, ...font.display }}>This week</Text>
        <View style={{ marginTop: space.s, minHeight: touch.min, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m, borderTopWidth: stroke.ink, borderBottomWidth: stroke.ink, borderColor: ink }}>
          <Text ui style={{ color: ink, ...kicker }}>{range}</Text>
          {lastWorkout ? <Text ui style={{ flexShrink: 1, color: ink, ...kicker }}>{`${dayName(lastWorkout.name)} last`}</Text> : null}
        </View>
        <View accessible accessibilityLabel={count === 0 ? "No days trained yet this week" : `${count} ${line}`} style={{ flexDirection: "row", alignItems: "center", gap: space.m, paddingVertical: space.m }}>
          <Numeral value={count} width={COUNT.wide} height={COUNT.high} figures={1} on={count > 0} ink={ink} ground={cardGround(family)} />
          <Text style={{ flex: 1, color: ink, fontFamily: fonts.band, ...font.title }}>{line}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.xs, paddingHorizontal: space.m, paddingVertical: space.m, backgroundColor: CARD_BAND_OVER }}>
        {days.map((day, index) => {
          const done = trained.has(day);
          const isToday = day === today;
          return (
            <View
              key={day}
              accessible
              accessibilityLabel={`${new Date(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${isToday ? ", today" : ""}, ${done ? "trained" : day > today ? "still to come" : "no workout"}`}
              style={{ flex: 1, alignItems: "center", gap: space.s }}
            >
              {/* A lane a day: solid once trained, an outline until then. */}
              <Lane color={done ? ink : undefined} line={ink} style={{ alignSelf: "stretch", height: space.m }} />
              <Text ui style={{ color: ink, ...kicker, opacity: isToday ? 1 : dimmed.quiet }}>
                {["M", "T", "W", "T", "F", "S", "S"][index]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** The week's big numeral: its box. */
const COUNT = { wide: 96, high: 132 };

// ---- what it adds up to ----

/** "12,400" — by hand, so it reads the same whatever the phone's locale support. */
const thousands = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * The one big number, on a card of ink, and two plain ones under it. Not the
 * kilos — a heavy swung rep would count for more than a light slow one —
 * but the time under control: every rep owned, light or heavy, counted the
 * same. And not a hit rate to push to 100%, but the honest sets: each time
 * you stopped when your form did, counted up as something to be proud of.
 */
function Totals({ state }: { state: SessionState }) {
  const kg = totalLifted(state.log);
  const seconds = secondsUnderControl(state.log);
  const { hours, minutes } = controlTime(seconds);
  const month = monthSessions(state.log);
  const honest = honestSets(state.log);
  const monthDelta = month.now - month.before;
  const P = profileColors();

  return (
    <View
      style={{
        gap: space.xs,
        paddingHorizontal: space.l,
        paddingTop: space.l,
        paddingBottom: space.l,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: P.card,
        overflow: "hidden",
      }}
    >
      <Text style={{ color: P.muted, ...kicker }}>Time under control</Text>
      <View
        accessible
        accessibilityLabel={`${hours > 0 ? `${hours} hours ` : ""}${minutes} minutes under control`}
        style={{ flexDirection: "row", alignItems: "baseline", gap: space.s }}
      >
        {hours > 0 ? (
          <>
            <Text style={{ color: P.text, fontFamily: fonts.display, ...font.numeral }}>{thousands(hours)}</Text>
            <Text style={{ color: P.text, fontFamily: fonts.display, ...font.title, marginRight: space.s }}>h</Text>
          </>
        ) : null}
        <Text style={{ color: P.text, fontFamily: fonts.display, ...font.numeral }}>{minutes}</Text>
        <Text style={{ color: P.text, fontFamily: fonts.display, ...font.title }}>min</Text>
      </View>
      <Text style={{ color: P.text, fontFamily: fonts.text, ...font.body }}>{controlLike(seconds)}</Text>
      {kg > 0 ? (
        <Text ui style={{ color: P.muted, ...font.caption, marginTop: space.xs }}>
          {`And ${thousands(kg)} kg moved along the way. ${liftedLike(kg)}`}
        </Text>
      ) : null}
      <View style={{ height: 1, backgroundColor: P.text, opacity: 0.12, marginTop: space.m, marginBottom: space.m }} />
      <View style={{ flexDirection: "row", gap: space.m }}>
        <Stat
          value={String(month.now)}
          label={month.now === 1 ? "Workout this month" : "Workouts this month"}
          delta={month.before > 0 && monthDelta > 0 ? `${monthDelta} more than last month` : null}
        />
        <Stat
          value={thousands(honest)}
          label={honest === 1 ? "Honest set" : "Honest sets"}
          delta="Each time you stopped when your form did"
        />
      </View>
    </View>
  );
}

function Stat({ value, label, delta }: { value: string; label: string; delta: string | null }) {
  const P = profileColors();
  return (
    <View style={{ flex: 1, gap: space.xs }}>
      <Text style={{ color: P.text, fontFamily: fonts.display, ...font.display }}>{value}</Text>
      <Text ui style={{ color: P.text, fontSize: font.caption.fontSize, fontFamily: fonts.strong, lineHeight: font.caption.lineHeight }}>{label}</Text>
      {delta ? <Text ui style={{ color: P.muted, ...font.caption }}>{delta}</Text> : null}
    </View>
  );
}

// ---- the ways in ----

/**
 * A way on, as a card of the bento: its icon, its name, and what it holds
 * now. `big` is the tall one, Plans, with the plan's name large.
 */
function Tile({
  title,
  icon,
  value,
  detail,
  label,
  big = false,
  onPress,
}: {
  title: string;
  icon: IconName;
  /** Big tiles only: what it holds, large — the plan's name. */
  value?: string;
  detail: string;
  /** More for a screen reader than fits on the tile. */
  label?: string;
  big?: boolean;
  onPress: () => void;
}) {
  const P = profileColors();
  // Light, outlined in ink like every button: the dark cards are to read,
  // these are to tap (14 Dec 2026: all one navy, nobody could tell).
  const ink = P.onLight;
  const muted = mix(P.onLight, P.light, 0.35);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, value, detail, label].filter(Boolean).join(". ")}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: big ? 200 : 94,
        justifyContent: "space-between",
        gap: space.s,
        padding: space.m,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: P.light,
        overflow: "hidden",
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      {/* The big one wears a wash of orange from its top, printed like a card. */}
      {big ? <TempoTop height={TILE_WASH} color={TEMPO_ORANGE} fade={P.light} /> : null}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Icon name={icon} size={big ? iconSize.l : iconSize.m} color={ink} />
        <Icon name="forward" size={iconSize.m} color={ink} />
      </View>
      <View style={{ gap: space.xs }}>
        {big ? (
          <Text ui style={{ color: ink, ...kicker }}>{title}</Text>
        ) : (
          <Text style={{ color: ink, fontFamily: fonts.display, ...font.heading }}>{title}</Text>
        )}
        {value ? (
          <Text style={{ color: ink, fontFamily: fonts.display, ...font.title }}>{value}</Text>
        ) : null}
        <Text ui style={{ color: muted, ...font.caption }}>{detail}</Text>
      </View>
    </Pressable>
  );
}

/** How far down the big tile its orange wash runs. */
const TILE_WASH = 140;

// ---- the good news ----

/** The lifts that went up, the records, the cardio: the best few of each, nothing else. */
function News({ state }: { state: SessionState }) {
  const P = profileColors();
  const gains = strengthGains(state).slice(0, SHOWN);
  const prs = records(state.log).slice(0, SHOWN);
  const cardio = cardioGains(state.log).slice(0, SHOWN);
  const back = comebacks(state.log).slice(0, SHOWN);

  if (gains.length + prs.length + cardio.length + back.length === 0) {
    return (
        <Card title="Your results" icon="progress">
        <Text style={{ color: P.text, ...font.body }}>
          Early days. Once you add weight to a lift, it shows up here.
        </Text>
      </Card>
    );
  }

  return (
    <>
      {back.length > 0 ? (
        <Card title="Came back stronger" icon="progress">
          <Text ui style={{ color: P.muted, ...font.caption, marginTop: -space.s }}>
            Sets you stopped short when your form went, and what they turned into.
          </Text>
          <View>
            {back.map((c, i) => (
              <View
                key={c.exerciseId}
                accessible
                accessibilityLabel={`${c.name}: ${c.before.replaceAll(" · ", ", ")}, then ${c.after.replaceAll(" · ", ", ")}. ${c.note}.`}
                style={{ flexDirection: "row", gap: space.s, paddingVertical: space.m, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: P.line }}
              >
                <View style={{ width: 18, alignItems: "center", paddingTop: space.xs }}>
                  <Mark family={familyOf(byId(c.exerciseId))} size={iconSize.s} color={P.text} />
                </View>
                <View style={{ flex: 1, gap: space.xs }}>
                  <Text style={{ color: P.text, ...font.body }}>{c.name}</Text>
                  <Text style={{ color: P.text, fontFamily: fonts.display, ...font.body, fontVariant: ["tabular-nums"] }}>
                    {`${c.before}  →  ${c.after}`}
                  </Text>
                  <Text ui style={{ color: P.muted, ...font.caption }}>{c.note}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
      {gains.length > 0 ? (
        <Card title="Getting stronger" icon="progress">
          <Lines items={gains.map((g) => ({ key: g.exerciseId, family: familyOf(byId(g.exerciseId)), name: g.name, value: g.label, note: g.since }))} />
        </Card>
      ) : null}
      {prs.length > 0 ? (
        <Card title="Records" icon="progress">
          <Lines items={prs.map((r) => ({ key: `${r.exerciseId}:${r.at}`, family: familyOf(byId(r.exerciseId)), name: r.name, value: r.weight, note: r.date }))} />
        </Card>
      ) : null}
      {cardio.length > 0 ? (
        <Card title="Faster, further" icon="progress">
          <Lines items={cardio.map((c) => ({ key: c.key, family: "cardio" as Family, name: c.name, value: c.label, note: c.since }))} />
        </Card>
      ) : null}
    </>
  );
}

/** A heading and what goes under it, on a card of cream clay. */
function Card({ title, aside, icon, color, children }: { title: string; aside?: string; icon?: IconName; /** A coloured card, printed with track lines; ink if not given. */ color?: string; children: ReactNode }) {
  const P = profileColors();
  const [tall, setTall] = useState(0);
  return (
    <View
      onLayout={color ? (e) => setTall(e.nativeEvent.layout.height) : undefined}
      style={{
        overflow: "hidden",
        gap: space.m,
        paddingHorizontal: space.l,
        paddingTop: space.m,
        paddingBottom: space.l,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: color ?? P.card,
      }}
    >
      {color && tall > 0 ? <TempoTop height={tall} color={color} /> : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
        {icon ? <Icon name={icon} size={iconSize.l} color={P.text} /> : null}
        <Text accessibilityRole="header" style={{ flex: 1, color: P.text, fontFamily: fonts.display, ...font.title }}>
          {title}
        </Text>
        {aside ? <Text ui style={{ color: P.text, ...font.caption, fontFamily: fonts.strong }}>{aside}</Text> : null}
      </View>
      {children}
    </View>
  );
}

type Item = { key: string; family: Family; name: string; value: string; note: string };

/** Each lift with its family's shape, as in a workout, and what it gained. */
function Lines({ items }: { items: Item[] }) {
  const P = profileColors();
  return (
    <View>
      {items.map((item, i) => {
        // "per hand" goes under the weight, so the lift's name keeps its line.
        const perHand = item.value.endsWith(" per hand");
        const value = perHand ? item.value.slice(0, -" per hand".length) : item.value;
        const note = perHand ? `per hand, ${item.note}` : item.note;
        return (
        <View
          key={item.key}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: space.s,
            paddingVertical: space.m,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: P.line,
          }}
        >
          <View style={{ width: 18, alignItems: "center" }}>
            <Mark family={item.family} size={iconSize.s} color={P.text} />
          </View>
          <Text style={{ flex: 1, color: P.text, ...font.body }}>{fullName(item.name)}</Text>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: P.text, fontFamily: fonts.display, ...font.body }}>{value}</Text>
            <Text ui style={{ color: P.muted, ...font.caption }}>{note}</Text>
          </View>
        </View>
        );
      })}
    </View>
  );
}
