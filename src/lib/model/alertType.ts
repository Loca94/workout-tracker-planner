export const ALERT_TYPES = ['announce', 'tick', 'go', 'switch', 'halfway', 'end'] as const;

export type AlertType = (typeof ALERT_TYPES)[number];
