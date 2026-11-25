// Plain module so the registry test can read it without a bundler.
export const MODULE_IDS = ["workflow", "versions", "sharing", "roles", "activity", "dashboard"] as const;

export type ModuleId = (typeof MODULE_IDS)[number];
