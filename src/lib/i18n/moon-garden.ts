import type { Locale } from '#lib/types';
import type { GardenTile } from '#lib/learning/moon-garden';

const en = {
	title: 'Lay the moonflower trail',
	instructions:
		'Start at the cart. Tap neighbouring squares to visit each marked bed, then finish at the gate. Tap an earlier square to change your route.',
	board: 'Greenhouse planting table',
	position: 'Row {row}, column {column}',
	beds: 'Beds on the route',
	keyboard: 'Use the arrow keys to move between squares. Press Enter or Space to choose a square.',
	hint: 'Show a hint',
	undo: 'Undo one tile',
	send: 'Send the seed cart',
	moving: 'The cart is planting.',
	skip: 'Finish the run',
	ready: 'The route is ready for the cart.',
	replay: 'Plant another garden',
	titleWon: 'The moonflowers are blooming!',
	discovery: 'Your route reached each bed once and left the ponds and seedlings undisturbed.',
	nextHint: 'Try {position}.',
	backHint: 'Return to {position} to change the end of the route.',
	blocked: 'Leave the pond and seedlings clear. Choose a patch of soil.',
	adjacent: 'Choose a square next to the end of your route.',
	missed: 'Your route still needs to reach every marked bed before the gate.',
	tiles: {
		path: 'Soil',
		bed: 'Planting bed',
		pond: 'Pond',
		seedling: 'Seedling',
		gate: 'Garden gate',
		start: 'Cart shed'
	} satisfies Record<GardenTile, string>
};

export const moonGardenCopy: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Iezīmē ceļu mēnesspuķēm',
		instructions:
			'Sāc pie ratiņiem. Pieskaries blakus esošajiem lauciņiem, lai ceļš vestu caur katru atzīmēto dobi līdz vārtiņiem. Lai mainītu maršrutu, pieskaries kādam agrāk izvēlētam lauciņam.',
		board: 'Siltumnīcas stādīšanas laukums',
		position: '{row}. rinda, {column}. kolonna',
		beds: 'Dobes maršrutā',
		keyboard:
			'Ar bulttaustiņiem pārvietojies starp lauciņiem. Nospied Enter vai atstarpes taustiņu, lai izvēlētos lauciņu.',
		hint: 'Saņemt mājienu',
		undo: 'Atcelt pēdējo soli',
		send: 'Palaist sējas ratiņus',
		moving: 'Ratiņi sēj sēklas.',
		skip: 'Pabeigt braucienu',
		ready: 'Ratiņu ceļš ir gatavs.',
		replay: 'Iestādīt citu dārzu',
		titleWon: 'Mēnesspuķes zied!',
		discovery: 'Tavs ceļš veda caur katru dobi tieši vienu reizi. Dīķi un dēsti palika neskarti.',
		nextHint: 'Izmēģini šo lauciņu: {position}.',
		backHint: 'Atgriezies šajā lauciņā, lai mainītu ceļa beigas: {position}.',
		blocked: 'Saudzē dīķi un dēstus. Izvēlies lauciņu ar augsni.',
		adjacent: 'Izvēlies lauciņu blakus sava ceļa galam.',
		missed: 'Pirms vārtiņiem ceļam jāved caur katru atzīmēto dobi.',
		tiles: {
			path: 'Augsne',
			bed: 'Puķu dobe',
			pond: 'Dīķis',
			seedling: 'Dēsts',
			gate: 'Dārza vārtiņi',
			start: 'Ratiņu šķūnītis'
		}
	},
	ru: {
		title: 'Проложи тропу для луноцветов',
		instructions:
			'Начни у тележки. Нажимай на соседние клетки, чтобы провести тропу через все отмеченные грядки к калитке. Чтобы изменить маршрут, нажми на одну из уже выбранных клеток.',
		board: 'Посадочный стол в оранжерее',
		position: 'ряд {row}, столбец {column}',
		beds: 'Грядки на маршруте',
		keyboard:
			'Переходи между клетками с помощью стрелок. Нажми Enter или пробел, чтобы выбрать клетку.',
		hint: 'Взять подсказку',
		undo: 'Отменить последний шаг',
		send: 'Отправить тележку',
		moving: 'Тележка сеет семена.',
		skip: 'Завершить поездку',
		ready: 'Маршрут для тележки готов.',
		replay: 'Посадить другой сад',
		titleWon: 'Луноцветы распустились!',
		discovery: 'Твоя тропа прошла через каждую грядку один раз. Пруды и ростки остались в целости.',
		nextHint: 'Попробуй эту клетку: {position}.',
		backHint: 'Вернись на клетку «{position}», чтобы изменить конец тропы.',
		blocked: 'Оставь пруд и ростки в покое. Выбери клетку с землёй.',
		adjacent: 'Выбери клетку рядом с концом тропы.',
		missed: 'Прежде чем идти к калитке, проведи тропу через все отмеченные грядки.',
		tiles: {
			path: 'Земля',
			bed: 'Грядка',
			pond: 'Пруд',
			seedling: 'Росток',
			gate: 'Калитка',
			start: 'Сарай для тележки'
		}
	}
};
