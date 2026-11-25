/** `auto` lets each theme impose its own font. */
export type FontFamily = "auto" | "sans" | "display" | "serif" | "mono";
export type ViewMode = "list" | "grid";

export interface Preferences {
  fontFamily: FontFamily;
  viewMode: ViewMode;
  /** Member impersonated in the demo, decides the permissions. */
  currentMemberId: string;
}

export const DEFAULT_PREFERENCES: Preferences = {
  fontFamily: "auto",
  viewMode: "list",
  currentMemberId: "m_awa",
};
