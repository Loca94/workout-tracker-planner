import type { z } from 'zod';

/**
 * What a save or delete returns. A refusal (invalid data, a record still in use) is a
 * result with readable problems; only real failures, such as a broken database, throw.
 */
export type WriteResult = { ok: true } | { ok: false; problems: string[] };

export const OK: WriteResult = { ok: true };

export function refused(...problems: string[]): WriteResult {
	return { ok: false, problems };
}

export function schemaProblems(error: z.ZodError): WriteResult {
	return refused(...error.issues.map((issue) => issue.message));
}
