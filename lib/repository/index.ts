import { localRepository } from "./local";
import type { DocumentsRepository } from "./types";

// only wiring point: swap in another DocumentsRepository (REST API, Supabase, S3 + db...)
// here and nothing else changes
export const repository: DocumentsRepository = localRepository;

export type { DocumentsRepository } from "./types";
