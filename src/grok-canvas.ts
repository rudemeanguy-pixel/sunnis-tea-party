// Small shim that replaces the "grok/canvas" module used by the Page version,
// so the game can run on its own in any browser. It re-exports React and
// provides the one extra helper the game uses, useGrokTheme.
export * from "react";

export interface GrokTheme {
  bg: { base: string };
}

const LIGHT_THEME: GrokTheme = { bg: { base: "#fff" } };

export function useGrokTheme(): GrokTheme {
  return LIGHT_THEME;
}
