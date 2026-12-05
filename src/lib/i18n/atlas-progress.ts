import type { Locale } from '#lib/types';

const en = {
	label: 'Atlas progress',
	syncing: 'Syncing this hero’s atlas…',
	saved: 'Atlas progress saved to this hero.',
	local: 'Atlas progress is available on this device. Sync is temporarily unavailable.',
	retry: 'Retry sync',
	unavailable: 'Atlas progress is temporarily unavailable.',
	stations: '{count}/{total} stations',
	chapters: '{count}/{total} river chapters'
};

export const atlasProgressText: Record<Locale, typeof en> = {
	en,
	lv: {
		label: 'Atlanta progress',
		syncing: 'Sinhronizē varoņa atlantu…',
		saved: 'Atlanta progress ir saglabāts varoņa profilā.',
		local: 'Atlanta progress ir pieejams šajā ierīcē. Sinhronizācija pašlaik nav pieejama.',
		retry: 'Mēģināt vēlreiz',
		unavailable: 'Atlanta progress pašlaik nav pieejams.',
		stations: '{count}/{total} stacijas',
		chapters: '{count}/{total} upes ekspedīcijas nodaļas'
	},
	ru: {
		label: 'Прогресс в атласе',
		syncing: 'Синхронизация атласа героя…',
		saved: 'Прогресс в атласе сохранён в профиле героя.',
		local: 'Прогресс в атласе доступен на этом устройстве. Синхронизация временно недоступна.',
		retry: 'Повторить синхронизацию',
		unavailable: 'Прогресс в атласе временно недоступен.',
		stations: 'Станции: {count}/{total}',
		chapters: 'Главы речной экспедиции: {count}/{total}'
	}
};
