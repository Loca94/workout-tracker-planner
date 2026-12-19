import type { z } from 'zod';

export type WriteResult = { ok: true } | { ok: false; problems: string[] };

export const OK: WriteResult = { ok: true };

export function refused(...problems: string[]): WriteResult {
	return { ok: false, problems };
}

export function schemaProblems(error: z.ZodError): WriteResult {
	return refused(...error.issues.map((issue) => issue.message));
}
