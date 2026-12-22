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
import { dimmed, fonts, mix, profileColors, radii, font, space, screenEdge, TEMPO_ORANGE } from "@/constants/theme";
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
import { useSession, type SessionState } from "@/store/session";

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
        paddingHorizontal: space.xl,
        paddingBottom: barSpace + screenEdge.bottom,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        gap: space.m,
      }}
    >
      {/* No title: the tab bar already says Profile. A bento of dark cards:
          the week across the top, then the ways on — Exercises the biggest,
          every move there is to look up — then the numbers. Plans are changed
          on Plan, nowhere else. */}
      <Week state={state} />

      <View style={{ flexDirection: "row", gap: space.m }}>
        <Tile
          big
          title="Exercises"
          icon="stretch"
          value="Every move"
          detail="Lifts and stretches, with videos"
          onPress={() => router.push("/exercises")}
        />
        <View style={{ flex: 1, gap: space.m }}>
          <Tile
            title="History"
            icon="history"
            detail={latest ? `Last ${shortDay(latest.startedAt)}` : "Once you've trained"}
            label={latest && liftCount > 0 ? `${liftCount} ${liftCount === 1 ? "lift" : "lifts"} tracked` : undefined}
            onPress={() => router.push("/history")}
          />
          <Tile title="Settings" icon="settings" detail="Sound, look, backups" onPress={() => router.push("/settings")} />
        </View>
      </View>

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
  const P = profileColors();

  return (
    <Card
      title="This week"
      aside={count === 0 ? "No days yet" : `${count} ${count === 1 ? "day" : "days"}`}
      color={P.week}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space.xs }}>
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
              <Text ui style={{ color: P.muted, fontSize: font.caption.fontSize, fontWeight: isToday ? "700" : "400" }}>
                {["M", "T", "W", "T", "F", "S", "S"][index]}
              </Text>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: radii.pill,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: done ? P.weekDone : P.weekWell,
                  borderWidth: isToday ? 2 : 0,
                  borderColor: P.text,
                }}
              >
                {done ? (
                  <Icon name="check" size={16} color={P.text} />
                ) : (
                  <Text ui style={{ color: P.text, fontSize: font.caption.fontSize, fontWeight: isToday ? "700" : "400", fontVariant: ["tabular-nums"] }}>
                    {new Date(day).getDate()}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
      {streak > 1 ? (
        <Text ui style={{ color: P.muted, fontSize: font.small.fontSize }}>
          {`${streak} weeks in a row. Keep it going.`}
        </Text>
      ) : null}
    </Card>
  );
}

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
        gap: space.xxs,
        paddingHorizontal: space.xl,
        paddingTop: space.xl,
        paddingBottom: space.xl,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: P.card,
        overflow: "hidden",
      }}
    >
      <Text ui style={{ color: P.muted, fontSize: font.small.fontSize }}>Time under control</Text>
      <View
        accessible
        accessibilityLabel={`${hours > 0 ? `${hours} hours ` : ""}${minutes} minutes under control`}
        style={{ flexDirection: "row", alignItems: "baseline", gap: space.s }}
      >
        {hours > 0 ? (
          <>
            <Text style={{ color: P.text, fontFamily: fonts.display, ...font.numeral }}>{thousands(hours)}</Text>
            <Text style={{ color: P.text, fontFamily: fonts.display, fontSize: font.title.fontSize, marginRight: space.s }}>h</Text>
          </>
        ) : null}
        <Text style={{ color: P.text, fontFamily: fonts.display, ...font.numeral }}>{minutes}</Text>
        <Text style={{ color: P.text, fontFamily: fonts.display, fontSize: font.title.fontSize }}>min</Text>
      </View>
      <Text style={{ color: P.text, fontFamily: fonts.voice, fontSize: font.body.fontSize }}>{controlLike(seconds)}</Text>
      {kg > 0 ? (
        <Text ui style={{ color: P.muted, fontSize: font.small.fontSize, marginTop: space.xs }}>
          {`And ${thousands(kg)} kg moved along the way. ${liftedLike(kg)}`}
        </Text>
      ) : null}
      <View style={{ height: 1, backgroundColor: P.text, opacity: 0.12, marginTop: space.l, marginBottom: space.l }} />
      <View style={{ flexDirection: "row", gap: space.l }}>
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
    <View style={{ flex: 1, gap: space.xxs }}>
      <Text style={{ color: P.text, fontFamily: fonts.display, ...font.display }}>{value}</Text>
      <Text ui style={{ color: P.text, fontSize: font.small.fontSize, fontWeight: "700", lineHeight: font.small.lineHeight }}>{label}</Text>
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
        gap: space.m,
        padding: space.l,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: P.light,
        overflow: "hidden",
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      {/* The big one wears a wash of orange from its top, printed like a card. */}
      {big ? <TempoTop height={TILE_WASH} color={TEMPO_ORANGE} fade={P.light} /> : null}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Icon name={icon} size={big ? 28 : 22} color={ink} />
        <Icon name="forward" size={18} color={ink} />
      </View>
      <View style={{ gap: space.xxs }}>
        {big ? (
          <Text ui style={{ color: ink, ...font.caption, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 }}>{title}</Text>
        ) : (
          <Text style={{ color: ink, fontFamily: fonts.display, ...font.tile }}>{title}</Text>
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
          <Text ui style={{ color: P.muted, ...font.small, marginTop: -space.s }}>
            Sets you stopped short when your form went, and what they turned into.
          </Text>
          <View>
            {back.map((c, i) => (
              <View
                key={c.exerciseId}
                accessible
                accessibilityLabel={`${c.name}: ${c.before.replaceAll(" · ", ", ")}, then ${c.after.replaceAll(" · ", ", ")}. ${c.note}.`}
                style={{ flexDirection: "row", gap: space.m, paddingVertical: space.m, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: P.line }}
              >
                <View style={{ width: 18, alignItems: "center", paddingTop: space.xxs }}>
                  <Mark family={familyOf(byId(c.exerciseId))} size={16} color={P.text} />
                </View>
                <View style={{ flex: 1, gap: space.xxs }}>
                  <Text style={{ color: P.text, ...font.body }}>{c.name}</Text>
                  <Text style={{ color: P.text, fontFamily: fonts.displayBold, fontSize: font.body.fontSize, fontVariant: ["tabular-nums"] }}>
                    {`${c.before}  →  ${c.after}`}
                  </Text>
                  <Text ui style={{ color: P.muted, fontSize: font.caption.fontSize }}>{c.note}</Text>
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
        gap: space.l,
        paddingHorizontal: space.xl,
        paddingTop: space.l,
        paddingBottom: space.xl,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: color ?? P.card,
      }}
    >
      {color && tall > 0 ? <TempoTop height={tall} color={color} /> : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.m }}>
        {icon ? <Icon name={icon} size={24} color={P.text} /> : null}
        <Text accessibilityRole="header" style={{ flex: 1, color: P.text, fontFamily: fonts.display, ...font.title }}>
          {title}
        </Text>
        {aside ? <Text ui style={{ color: P.text, fontSize: font.small.fontSize, fontWeight: "700" }}>{aside}</Text> : null}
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
            gap: space.m,
            paddingVertical: space.m,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: P.line,
          }}
        >
          <View style={{ width: 18, alignItems: "center" }}>
            <Mark family={item.family} size={16} color={P.text} />
          </View>
          <Text style={{ flex: 1, color: P.text, ...font.body }}>{fullName(item.name)}</Text>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: P.text, fontFamily: fonts.displayBold, fontSize: font.body.fontSize }}>{value}</Text>
            <Text ui style={{ color: P.muted, fontSize: font.caption.fontSize }}>{note}</Text>
          </View>
        </View>
        );
      })}
    </View>
  );
}
