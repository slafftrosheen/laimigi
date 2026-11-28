import type { Locale } from '#lib/types';
import type { Direction } from '#lib/learning/beacon';

type Copy = {
	title: string;
	instruction: string;
	turn: string;
	mirror: string;
	rising: string;
	falling: string;
	position: string;
	emitter: string;
	receiver: string;
	layout: string;
	travel: string;
	exit: string;
	path: string;
	lit: string;
	discovery: string;
	hint: string;
	hintText: string;
	replay: string;
	direction: Record<Direction, string>;
};

export const beaconCopy: Record<Locale, Copy> = {
	en: {
		title: 'Aim the light',
		instruction: 'Tap the round mirrors to bend the golden beam into the blue lens.',
		turn: 'Turn mirror',
		mirror: 'Mirror',
		rising: 'tilted up to the right',
		falling: 'tilted down to the right',
		position: 'row {y}, column {x}',
		emitter: 'Lamp',
		receiver: 'Blue lens',
		layout: 'Read the board',
		travel: 'The lamp shines {direction}.',
		exit: 'The beam leaves the board going {direction}.',
		path: 'Mirrors in the light path',
		lit: 'The river beacon is lit!',
		discovery:
			'Each mirror turned the light through a right angle. The lens sends it out over the Daugava.',
		hint: 'Show a hint',
		hintText: 'Try turning mirror {id}.',
		replay: 'Try another route',
		direction: { north: 'up', east: 'right', south: 'down', west: 'left' }
	},
	lv: {
		title: 'Virzi gaismu',
		instruction: 'Pagriez apaļos spoguļus un ievirzi zeltaino gaismas staru zilajā lēcā.',
		turn: 'Pagriezt spoguli',
		mirror: 'Spogulis',
		rising: 'vērsts slīpi augšup pa labi',
		falling: 'vērsts slīpi lejup pa labi',
		position: '{y}. rinda, {x}. kolonna',
		emitter: 'Lukturis',
		receiver: 'Zilā lēca',
		layout: 'Spēles laukuma apraksts',
		travel: 'Lukturis spīd {direction}.',
		exit: 'Stars iziet no laukuma {direction}.',
		path: 'Spoguļi stara ceļā',
		lit: 'Daugavas bāka ir iedegta!',
		discovery: 'Katrs spogulis pagrieza staru taisnā leņķī. Tagad lēca virza gaismu pāri Daugavai.',
		hint: 'Saņemt mājienu',
		hintText: 'Pamēģini pagriezt spoguli ar numuru {id}.',
		replay: 'Izmēģināt citu ceļu',
		direction: { north: 'uz augšu', east: 'pa labi', south: 'uz leju', west: 'pa kreisi' }
	},
	ru: {
		title: 'Направь свет',
		instruction: 'Поворачивай круглые зеркала, чтобы золотой луч попал в голубую линзу.',
		turn: 'Повернуть зеркало',
		mirror: 'Зеркало',
		rising: 'наклон вверх вправо',
		falling: 'наклон вниз вправо',
		position: 'строка {y}, столбец {x}',
		emitter: 'Фонарь',
		receiver: 'Голубая линза',
		layout: 'Описание игрового поля',
		travel: 'Фонарь светит {direction}.',
		exit: 'Луч уходит за край поля {direction}.',
		path: 'Зеркала на пути луча',
		lit: 'Маяк на Даугаве зажёгся!',
		discovery:
			'Каждое зеркало повернуло луч под прямым углом. Теперь линза направляет свет над Даугавой.',
		hint: 'Взять подсказку',
		hintText: 'Попробуй повернуть зеркало {id}.',
		replay: 'Попробовать другой путь',
		direction: { north: 'вверх', east: 'вправо', south: 'вниз', west: 'влево' }
	}
};
