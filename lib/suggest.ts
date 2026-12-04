// Server/test convenience wrappers over the data-free helpers in catalog.ts.
import { guides, type Guide } from "./guides.ts";
import { suggestFrom } from "./catalog.ts";
export { difficultyLevel, shortEffort } from "./catalog.ts";

export const suggest = (query: string, limit = 6): Guide[] => suggestFrom(guides, query, limit);
