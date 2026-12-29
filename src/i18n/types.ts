/**
 * Types for message dictionaries (locale files). en.ts defines the shape (Messages = typeof en).
 * Other locales are declared as `export const xx: Messages = {...}`, so missing or extra keys are type errors.
 */
import type { SpecWarning } from '../lib/lint';

/** Message function for each spec warning code */
export type SpecWarningMessages = {
  [C in SpecWarning['code']]: (warning: SpecWarning & { code: C }) => string;
};
