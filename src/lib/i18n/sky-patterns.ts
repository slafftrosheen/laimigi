import type { Locale } from '#lib/types';
import { fieldActivities } from './field-activities';

const en = {
	countTrail:
		'Follow the number trail. Look at the starting number and count in the direction shown.',
	forward: 'Count up from 1.',
	backward: 'Count back from 4.',
	coordinate: {
		title: 'The star survey',
		instruction:
			'Plot the four observations in order. The letter gives the column and the number gives the row.',
		discovery: 'You drew a constellation from a survey. A coordinate names one exact spot on a map.'
	},
	bearing: {
		title: 'Navigate by starlight',
		instruction:
			'Find the first coordinate. For every new sighting, start at the last gold star and combine both compass moves before touching the chart. North is up.',
		discovery:
			'You plotted a route using relative positions. Each bearing depended on where the last sighting ended.'
	},
	one: {
		title: 'The mystery number press',
		instruction:
			'Read the three test strips. The press always adds the same number or multiplies by the same number. Find the rule and fill in each missing reading.',
		discovery: 'You tested a rule on new numbers and worked backwards to recover a missing input.'
	},
	two: {
		title: 'Crack the two-gear press',
		instruction:
			'The first gear multiplies. The second adds or subtracts. Compare the test strips to work out both settings, then solve the three missing readings.',
		discovery:
			'You found a two-step rule. To reverse it, you undid the second gear before the first.'
	},
	sighting: 'Sighting',
	chart: 'Star chart',
	keyboard: 'Use the arrow keys to explore the chart. Press Enter or Space to plot a star.',
	from: 'From',
	east: 'east',
	west: 'west',
	north: 'north',
	south: 'south',
	charted: 'Constellation plotted.',
	coordinateRetry: 'Check the column letter first, then follow it to the numbered row.',
	bearingRetry:
		'Start again at the last gold star. Count the horizontal move and then the vertical move.',
	strips: 'Test strips',
	input: 'Input',
	output: 'Output',
	reading: 'Reading',
	check: 'Check',
	forwardRetry: 'Try your rule on all three strips. Does it give each printed output?',
	reverseRetry: 'Work backwards. Check your input by running it forwards through the press.',
	rule: 'Rule',
	recorded: 'Reading recorded.'
};
export const skyPatternLabels: Record<Locale, typeof en> = {
	en,
	lv: {
		countTrail: 'Seko skaitļu takai. Aplūko sākuma skaitli un skaiti norādītajā virzienā.',
		forward: 'Skaiti uz priekšu no 1.',
		backward: 'Skaiti atpakaļ no 4.',
		coordinate: {
			title: 'Zvaigžņu karte',
			instruction:
				'Atzīmē četrus novērojumus pēc kārtas. Burts norāda kolonnu, bet skaitlis — rindu.',
			discovery:
				'Tu uzzīmēji zvaigznāju pēc novērojumu datiem. Koordināta precīzi norāda vietu kartē.'
		},
		bearing: {
			title: 'Zvaigžņu navigācija',
			instruction:
				'Atrodi pirmo koordinātu. Katru nākamo punktu meklē no pēdējās zeltainās zvaigznes. Izpildi abas kompasa norādes un tikai tad pieskaries kartei. Ziemeļi ir augšā.',
			discovery:
				'Tu iezīmēji maršrutu, izmantojot virzienus un attālumus. Katra nākamā punkta atrašanās vieta bija atkarīga no iepriekšējā punkta.'
		},
		one: {
			title: 'Noslēpumainā skaitļu spiede',
			instruction:
				'Izpēti trīs pārbaudes joslas. Spiede vienmēr pieskaita vienu un to pašu skaitli vai reizina ar vienu un to pašu skaitli. Atrodi likumu un aizpildi tukšās vietas.',
			discovery:
				'Tu pārbaudīji likumu ar jauniem skaitļiem un, rēķinot atpakaļgaitā, atradi trūkstošo ievades skaitli.'
		},
		two: {
			title: 'Divu zobratu noslēpums',
			instruction:
				'Pirmais zobrats reizina. Otrais pieskaita vai atņem. Salīdzini pārbaudes joslas, atklāj abu zobratu darbības un atrodi trīs trūkstošos skaitļus.',
			discovery:
				'Tu atklāji divu darbību likumu. Lai rēķinātu atpakaļ, vispirms jāatceļ otrā darbība un pēc tam — pirmā.'
		},
		sighting: 'Novērojums',
		chart: 'Zvaigžņu karte',
		from: 'Sākumpunkts',
		keyboard:
			'Pārvietojies kartē ar bulttaustiņiem. Nospied Enter vai atstarpes taustiņu, lai atzīmētu zvaigzni.',
		east: 'uz austrumiem',
		west: 'uz rietumiem',
		north: 'uz ziemeļiem',
		south: 'uz dienvidiem',
		charted: 'Zvaigznājs iezīmēts.',
		coordinateRetry: 'Vispirms atrodi kolonnu ar pareizo burtu un tad tajā sameklē norādīto rindu.',
		bearingRetry:
			'Sāc vēlreiz pie pēdējās zeltainās zvaigznes. Vispirms noskaiti soļus pa labi vai pa kreisi, pēc tam — augšup vai lejup.',
		strips: 'Pārbaudes joslas',
		input: 'Ievade',
		output: 'Izvade',
		reading: 'Mērījums',
		check: 'Pārbaudīt',
		forwardRetry: 'Pārbaudi savu likumu visās trīs joslās. Vai katrā iegūsti norādīto rezultātu?',
		reverseRetry:
			'Rēķini atpakaļgaitā. Pēc tam ar spiedes likumu pārbaudi, vai iegūtais ievades skaitlis der.',
		rule: 'Likums',
		recorded: 'Mērījums pierakstīts.'
	},
	ru: {
		countTrail: 'Пройди по числовой тропе. Найди первое число и считай в указанном направлении.',
		forward: 'Считай вперёд от 1.',
		backward: 'Считай назад от 4.',
		coordinate: {
			title: 'Звёздная съёмка',
			instruction:
				'Отметь четыре наблюдения по порядку. Буква указывает столбец, а число — строку.',
			discovery:
				'По записям наблюдений у тебя получилось созвездие. Координата указывает точное место на карте.'
		},
		bearing: {
			title: 'Навигация по звёздам',
			instruction:
				'Найди первую координату. Каждый следующий отсчёт начинай от последней золотой звезды. Выполни оба перемещения по компасу и только потом коснись карты. Север наверху.',
			discovery:
				'Ты проложил маршрут по направлениям и расстояниям. Положение каждой новой точки зависело от предыдущей.'
		},
		one: {
			title: 'Загадочный числовой пресс',
			instruction:
				'Изучи три пробные ленты. Пресс всегда прибавляет одно и то же число или умножает на одно и то же число. Найди правило и заполни пропуски.',
			discovery:
				'Ты проверил правило на новых числах и с помощью обратного действия нашёл недостающее число на входе.'
		},
		two: {
			title: 'Секрет двух шестерёнок',
			instruction:
				'Первая шестерёнка умножает. Вторая прибавляет или вычитает. Сравни пробные ленты, определи обе настройки и найди три недостающих числа.',
			discovery:
				'Ты раскрыл правило из двух действий. Чтобы пройти путь назад, сначала нужно отменить второе действие, а затем первое.'
		},
		sighting: 'Наблюдение',
		chart: 'Звёздная карта',
		from: 'От звезды',
		keyboard:
			'Перемещайся по карте клавишами со стрелками. Чтобы отметить звезду, нажми Enter или пробел.',
		east: 'на восток',
		west: 'на запад',
		north: 'на север',
		south: 'на юг',
		charted: 'Созвездие нанесено на карту.',
		coordinateRetry:
			'Сначала найди столбец с нужной буквой, а затем спустись до строки с нужным номером.',
		bearingRetry:
			'Начни снова от последней золотой звезды. Отсчитай шаги по горизонтали, затем по вертикали.',
		strips: 'Пробные ленты',
		input: 'Вход',
		output: 'Выход',
		reading: 'Измерение',
		check: 'Проверить',
		forwardRetry: 'Проверь своё правило на всех трёх лентах. Совпали ли все результаты?',
		reverseRetry:
			'Пройди путь в обратную сторону. Затем подставь своё число на вход и проверь результат.',
		rule: 'Правило',
		recorded: 'Измерение записано.'
	}
};

export function skyPatternBrief(locale: Locale, location: 'observatory' | 'school', level: number) {
	const labels = skyPatternLabels[locale];
	if (level === 0) {
		const brief = fieldActivities[locale][location];
		return location === 'observatory' ? { ...brief, instruction: labels.countTrail } : brief;
	}
	return location === 'observatory'
		? level === 2
			? labels.bearing
			: labels.coordinate
		: level === 2
			? labels.two
			: labels.one;
}
