export interface Reference {
  book: string; osisBook: string; bookNumber: number;
  chapter: number; verse: number | null; endChapter: number | null; endVerse: number | null;
}
export interface Topic { slug: string; topic: string; question: string; answer: string; references: string[]; url: string; }
export interface Meaning { reference: string; meaning: string; takeaway: string; url: string; }
export function parseReference(input: string): Reference | null;
export function formatReference(ref: Reference | null, opts?: { singularPsalm?: boolean }): string | null;
export function normalizeReference(input: string): string | null;
export function toOsis(input: string | Reference): string | null;
export function verseExists(input: string | Reference | null): boolean;
export function topics(): Topic[];
export function topic(nameOrSlug: string): Topic | null;
export function versesFor(nameOrSlug: string): string[];
export function topicsFor(reference: string): string[];
export function meaning(reference: string): Meaning | null;
export function books(): { name: string; osis: string; chapters: number; order: number }[];
export const SOURCE: { name: string; url: string; doi: string; license: string };
