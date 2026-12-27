const assert = require("node:assert/strict");
const { test } = require("node:test");
const theme = require("../scripts/load-data.cjs")("@/constants/theme");

test("monochrome surfaces keep family and format accents and restore Original", () => {
  const tones = [...Object.keys(theme.HUE), "ladder", "combo"];
  const accents = tones.map(theme.cardGround);
  const snapshot = () => JSON.stringify([theme.colors, theme.CLAY_LOOK, theme.TEMPO, theme.CLAY_TONE,
    theme.MOVE, theme.PICTURE_WHITE, theme.CARD_PAPER, theme.CARD_DOCK, theme.CARD_BAND_OVER]);
  const original = snapshot();
  try {
    for (const name of ["black", "white", "black"]) {
      theme.applyAppearance(name);
      const { bg, text, muted, panel, ink, cloud } = theme.colors;
      for (const pair of [[text, bg], [text, panel], [muted, panel], [ink, cloud]]) {
        assert.ok(theme.contrast(...pair) >= 4.5);
      }
      // A grey card says its family with a mark, not a stripe.
      assert.equal(theme.familyMarked(), true);
      assert.equal(theme.profileColors().page, bg);
      assert.deepEqual(tones.map(theme.cardAccent), accents);
      for (const tone of tones) {
        assert.equal(theme.cardGround(tone), panel);
        assert.equal(theme.paperColors(tone).text, text);
      }
    }
  } finally {
    theme.applyAppearance("original");
  }
  assert.equal(snapshot(), original);
  assert.deepEqual(tones.map(theme.cardGround), accents);
  assert.equal(theme.familyMarked(), false);
});
