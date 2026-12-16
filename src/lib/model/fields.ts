import { z } from 'zod';

export const idSchema = z.string().min(1, 'Id is required');

export const NAME_MAX_LENGTH = 60;

export const nameSchema = z
	.string()
	.trim()
	.min(1, 'Name is required')
	.max(NAME_MAX_LENGTH, `Name must be ${NAME_MAX_LENGTH} characters or fewer`);

export const loadKgSchema = z
	.number()
	.min(0, 'Load cannot be negative')
	.max(200, 'Load must be 200 kg or less');
