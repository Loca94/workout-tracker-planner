import { z } from 'zod';
import { ALERT_TYPES } from './alertType';

export const PREP_SEC_CHOICES = [5, 10, 15] as const;

export const settingsSchema = z.object({
	prepSec: z.union([z.literal(5), z.literal(10), z.literal(15)]),
	disabledAlerts: z.array(z.enum(ALERT_TYPES))
});

export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = { prepSec: 10, disabledAlerts: [] };
