import type { Locale } from '#lib/types';
const words = {
	title: ['Jāņtārpiņu dīķis', 'Пруд светлячков', 'Firefly Pond'],
	intro: [
		'Aizved jāņtārpiņu līdz ziedam vai izveido laternu ritmu. Katrā spēlē ir trīs uzdevumi.',
		'Приведи светлячка к цветку или задай ритм фонарям. В каждой игре три задачи.',
		'Guide a firefly to a flower or program a lantern rhythm. Each game has three puzzles.'
	],
	enter: ['Uz dīķi', 'К пруду', 'Visit the pond'],
	flight: ['Jāņtārpiņa lidojums', 'Полёт светлячка', 'Firefly flight'],
	lanterns: ['Laternu ritms', 'Ритм фонарей', 'Lantern loops'],
	jumps: ['Lēcienu skaits', 'Число прыжков', 'Jumps'],
	stride: ['Soļi lēcienā', 'Шагов за прыжок', 'Steps per jump'],
	start: ['Sākums', 'Старт', 'Start'],
	via: ['Piezemējies arī šeit', 'Остановись и здесь', 'Land here too'],
	end: ['Zieds', 'Цветок', 'Flower'],
	land: [
		'Izvēlies lēcienu skaitu, lai nonāktu tieši pie zieda.',
		'Выбери число прыжков, чтобы попасть точно на цветок.',
		'Pick the number of jumps to land on the flower.'
	],
	leap: [
		'Visi lēcieni ir vienādi. Izvēlies to skaitu un garumu, lai nonāktu pie zieda.',
		'Все прыжки одинаковые. Подбери их число и длину, чтобы попасть на цветок.',
		'Make equal jumps. Choose the number and length to land on the flower.'
	],
	stop: [
		'Lec vienādiem lēcieniem. Pa ceļam uz ziedu piezemējies arī uz zvaigznes.',
		'Прыгай равными прыжками. По пути к цветку приземлись и на звезду.',
		'Make equal jumps. Land on the star on your way to the flower.'
	],
	copy: [
		'Iededz laternas pēc parauga. Zvaigzne spīd, aplītis ir tumšs.',
		'Повтори узор. Звезда светится, кружок не горит.',
		'Copy the pattern. A star shines and a circle stays dark.'
	],
	code: [
		'Ievēro paraugu un iegūsti vajadzīgo uzliesmojumu skaitu. Jautājuma zīmes izvēlies pats.',
		'Соблюдай узор и получи нужное число вспышек. На месте вопроса выбирай сам.',
		'Match the clues and reach the flash total. A question mark is your choice.'
	],
	palindrome: [
		'Ritmam abos virzienos jābūt vienādam.',
		'Ритм должен быть одинаковым в обоих направлениях.',
		'The pattern must read the same backwards.'
	],
	pattern: ['Paraugs', 'Узор', 'Pattern'],
	loops: ['Cik reizes', 'Повторы', 'Repeats'],
	flashes: ['Uzliesmojumi', 'Вспышки', 'Flashes'],
	position: ['Vieta', 'Позиция', 'Position'],
	beat: ['Sitiens', 'Доля', 'Beat'],
	on: ['Spīd', 'Горит', 'Lit'],
	off: ['Tumšs', 'Погашен', 'Dark'],
	any: ['Izvēle', 'На выбор', 'Either'],
	fly: ['Lidot', 'Лететь', 'Fly'],
	play: ['Atskaņot', 'Сыграть', 'Play sequence'],
	again: ['Spēlēt vēlreiz', 'Ещё раз', 'Play again'],
	next: ['Tālāk', 'Дальше', 'Next puzzle'],
	close: ['Atpakaļ', 'Назад', 'Back'],
	short: [
		'Līdz ziedam vēl jātiek. Kā lēkt tālāk?',
		'До цветка ещё далеко. Как прыгнуть дальше?',
		'Still short of the flower. How can you go farther?'
	],
	far: [
		'Zieds palika aiz muguras. Samazini attālumu.',
		'Цветок остался позади. Сократи путь.',
		'You flew past the flower. Try a shorter distance.'
	],
	miss: [
		'Zieds sasniegts, bet zvaigzne palika starp lēcieniem.',
		'До цветка добрались, но перепрыгнули звезду.',
		'You reached the flower but jumped over the star.'
	],
	clue: [
		'Salīdzini katru laternu ar paraugu.',
		'Сравни каждый фонарь с узором.',
		'Compare each lantern with its clue.'
	],
	mirror: [
		'Salīdzini abus galus, tad nākamo pāri.',
		'Сравни края, потом следующую пару.',
		'Check both ends, then the next pair.'
	],
	more: [
		'Par maz uzliesmojumu. Iededz vēl kādu laternu.',
		'Мало вспышек. Зажги ещё один фонарь.',
		'Too few flashes. Light another lantern.'
	],
	less: [
		'Par daudz uzliesmojumu. Nodzēs kādu laternu.',
		'Слишком много вспышек. Погаси один фонарь.',
		'Too many flashes. Switch a lantern off.'
	],
	win: ['Izdevās!', 'Получилось!', 'You did it!'],
	medal: ['Visi trīs uzdevumi izpildīti!', 'Все три задачи решены!', 'All three puzzles solved!'],
	record: ['Ieraksti rezultātu', 'Запиши результат', 'Record result'],
	tools: ['Dīķa izmēģinājumi', 'Опыты у пруда', 'Pond experiments'],
	high: ['Dod pieci!', 'Дай пять!', 'High five!'],
	pals: ['Mēs esam komanda!', 'Мы команда!', 'Teamwork!'],
	flightTip: [
		'Nosauc katru piezemēšanās vietu skaļi. Sāc ar sākuma skaitli.',
		'Называй каждую остановку вслух. Начни со стартового числа.',
		'Say each landing out loud, starting with the number you launch from.'
	],
	lanternTip: [
		'Saskaiti zvaigznes vienā rindā. Cik reižu rinda atkārtosies?',
		'Сосчитай звёзды в одном ряду. Сколько раз он повторится?',
		'Count the stars in one row. How many times will the row play?'
	]
} as const;
export function pondText(locale: Locale) {
	const i = locale === 'lv' ? 0 : locale === 'ru' ? 1 : 2;
	return Object.fromEntries(Object.entries(words).map(([key, row]) => [key, row[i]])) as Record<
		keyof typeof words,
		string
	>;
}
