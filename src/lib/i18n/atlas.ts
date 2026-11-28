import type { Locale } from './index';

const en = {
	atlas: 'Discovery atlas',
	heading: 'Follow your curiosity.',
	intro: 'Choose a landmark, try its experiment and collect a stamp for your field journal.',
	station: 'Field station',
	play: 'Start expedition',
	replay: 'Play again',
	next: 'Find the next station',
	stamped: 'Station stamp collected',
	complete: 'Open field journal',
	close: 'Close expedition',
	sound: 'Sound effects',
	off: 'Off',
	on: 'On',
	all: 'Show all lessons',
	lessons: 'Lessons here',
	age: 'Explorer age',
	world: 'Explorer world',
	local: 'Stamps are kept in this browser.',
	choose: 'Pick a place on the map.'
};

const lv: typeof en = {
	atlas: 'Atklājumu atlants',
	heading: 'Kurp tevi ved zinātkāre?',
	intro: 'Izvēlies vietu kartē, izmēģini uzdevumu un iegūsti zīmogu savai pētnieka dienasgrāmatai.',
	station: 'Pētniecības stacija',
	play: 'Sākt ekspedīciju',
	replay: 'Spēlēt vēlreiz',
	next: 'Atrast nākamo staciju',
	stamped: 'Stacijas zīmogs iegūts',
	complete: 'Atvērt pētnieka dienasgrāmatu',
	close: 'Aizvērt ekspedīciju',
	sound: 'Skaņas efekti',
	off: 'Izslēgti',
	on: 'Ieslēgti',
	all: 'Rādīt visas nodarbības',
	lessons: 'Nodarbības šeit',
	age: 'Pētnieka vecums',
	world: 'Pētnieku pasaule',
	local: 'Zīmogi glabājas šajā pārlūkā.',
	choose: 'Izvēlies vietu kartē.'
};

const ru: typeof en = {
	atlas: 'Атлас открытий',
	heading: 'Куда зовёт любопытство?',
	intro: 'Выбери место на карте, попробуй эксперимент и получи штамп в дневник исследователя.',
	station: 'Полевая станция',
	play: 'Начать экспедицию',
	replay: 'Сыграть ещё раз',
	next: 'Найти следующую станцию',
	stamped: 'Штамп станции получен',
	complete: 'Открыть дневник исследователя',
	close: 'Закрыть экспедицию',
	sound: 'Звуковые эффекты',
	off: 'Выкл.',
	on: 'Вкл.',
	all: 'Показать все занятия',
	lessons: 'Занятия на станции',
	age: 'Возраст исследователя',
	world: 'Мир исследователей',
	local: 'Штампы сохраняются в этом браузере.',
	choose: 'Выбери место на карте.'
};

export const atlasText: Record<Locale, typeof en> = { lv, ru, en };
