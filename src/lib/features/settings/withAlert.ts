import type { AlertType } from '#lib/model/alertType.ts';
import type { Settings } from '#lib/model/settings.ts';

export function withAlert(settings: Settings, type: AlertType, on: boolean): Settings {
	const others = settings.disabledAlerts.filter((disabled) => disabled !== type);

	return { ...settings, disabledAlerts: on ? others : [...others, type] };
}
