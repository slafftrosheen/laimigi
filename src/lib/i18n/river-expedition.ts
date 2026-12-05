import type { Locale } from '#lib/types';

const en = {
	title: 'River expedition',
	age: 'Ages {band}',
	count: '{count} of {total} chapters complete',
	parts: '{count} of {total} supplies',
	locked: 'Locked',
	ready: 'Ready to visit',
	complete: 'Complete',
	begin: 'Start the river expedition',
	resume: 'Continue the river expedition',
	next: 'Next stop: {place}',
	replay: 'Play the workshop again',
	finished: 'The lighthouse keeper received your signal. Your expedition is complete.'
};

export const riverText: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Upes ekspedīcija',
		age: 'Vecums: {band} gadi',
		count: 'Pabeigtas {count} no {total} nodaļām',
		parts: 'Savākti {count} no {total} atradumiem',
		locked: 'Vēl slēgta',
		ready: 'Gatava apmeklējumam',
		complete: 'Pabeigta',
		begin: 'Sākt upes ekspedīciju',
		resume: 'Turpināt upes ekspedīciju',
		next: 'Nākamā pietura: {place}',
		replay: 'Spēlēt darbnīcā vēlreiz',
		finished: 'Bākas sargs saņēma tavu signālu. Ekspedīcija ir pabeigta.'
	},
	ru: {
		title: 'Речная экспедиция',
		age: 'Возраст: {band} лет',
		count: 'Пройдено глав: {count} из {total}',
		parts: 'Собрано находок: {count} из {total}',
		locked: 'Пока закрыта',
		ready: 'Можно посетить',
		complete: 'Пройдена',
		begin: 'Начать речную экспедицию',
		resume: 'Продолжить речную экспедицию',
		next: 'Следующая остановка: {place}',
		replay: 'Снова сыграть в мастерской',
		finished: 'Смотритель маяка получил твой сигнал. Экспедиция завершена.'
	}
};
