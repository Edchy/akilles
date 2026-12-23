import { useWindowDimensions } from "react-native";
import { WholeText } from "@/components/fit-text";
import { font, fonts } from "@/constants/theme";

/** Keep the same name and line breaks on both sides of the workout card. */
export function ExerciseTitle({ name, color }: { name: string; color: string }) {
  const { width, height } = useWindowDimensions();
  const compact = width < 350 || height < 680;
  const size = height <= 640 ? 24 : compact || name.length > 26 ? font.title.fontSize : 42;
  return (
    <WholeText
      ui
      style={{
        color,
        fontFamily: fonts.card,
        fontSize: size,
        lineHeight: Math.round(size * 1.06),
        letterSpacing: 0,
      }}
    >
      {name}
    </WholeText>
  );
}
