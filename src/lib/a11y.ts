/**
 * "The one that's on", for a plain button (not a tab, radio or checkbox).
 * iOS reads `aria-selected` as "selected". On the web, aria-selected is not
 * allowed on a button, so a screen reader hears "pressed" instead.
 *
 * Use the `aria-*` props, never `accessibilityState` or `accessibilityValue`:
 * react-native-web drops those two objects, so the web build would say
 * nothing at all.
 *
 * The web is told apart by `document` rather than Platform, so this file needs
 * no React Native and loads as is in the tests.
 */
const WEB = typeof document !== "undefined";

export const selectedButton = (on: boolean): { "aria-selected"?: boolean } =>
  WEB ? ({ "aria-pressed": on } as {}) : { "aria-selected": on };

/**
 * Out of reach on the web: nothing inside can be focused or clicked, as with
 * a card under the top of the deck. `aria-hidden` alone hides it from a
 * screen reader but still lets Tab land on its buttons. iOS needs nothing:
 * `aria-hidden` already takes it out of VoiceOver's way.
 */
export const setInert = (node: unknown, inert: boolean) => {
  if (WEB && node instanceof HTMLElement) node.inert = inert;
};
