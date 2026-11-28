import type { Locale, LocationKey } from './index';

type Brief = { title: string; instruction: string; discovery: string };

export const fieldActivities = {
	en: {
		school: {
			title: 'Pattern press',
			instruction: 'Look at the strip. Stamp the next shapes to keep its pattern going.',
			discovery: 'You found the part that repeats. A small rule can make a long pattern.'
		},
		observatory: {
			title: 'Stitch the night',
			instruction: 'Start at 1 and join the stars in number order.',
			discovery: 'You traced a constellation. From Earth, distant stars can look like a picture.'
		},
		workshop: {
			title: 'Turn the waterway',
			instruction: 'Turn the pipes to bring water from the inlet to the flower.',
			discovery: 'Water reached the flower because every opening met the next pipe.'
		},
		library: {
			title: 'Book beetle',
			instruction:
				'Give the beetle a list of moves, then run it. Reach the book without bumping into shelves.',
			discovery: 'Your beetle followed an algorithm: a list of instructions in order.'
		},
		garden: {
			title: 'From seed to sunflower',
			instruction: 'Start with the seed. Pick each picture in the order a sunflower grows.',
			discovery: 'A seed sprouts, the plant grows leaves, and a bud opens into a flower.'
		},
		tree: {
			title: 'Balance the branch',
			instruction:
				'Add weights to the empty pan. Make both sides weigh the same, then test the balance.',
			discovery: 'Different combinations of weights can have the same total mass.'
		}
	},
	lv: {
		school: {
			title: 'Rakstu spiestuve',
			instruction: 'Aplūko joslu. Iespied nākamās figūras, lai turpinātu rakstu.',
			discovery:
				'Tu atradi raksta daļu, kas atkārtojas. Ar vienu īsu likumu var izveidot garu rakstu.'
		},
		observatory: {
			title: 'Savieno zvaigznes',
			instruction: 'Sāc ar 1 un savieno zvaigznes skaitļu secībā.',
			discovery: 'Tu uzzīmēji zvaigznāju. No Zemes tālas zvaigznes var izskatīties kā zīmējums.'
		},
		workshop: {
			title: 'Ūdens ceļš',
			instruction: 'Pagriez caurules, lai ūdens no ieplūdes aizplūstu līdz puķei.',
			discovery: 'Ūdens sasniedza puķi, jo visi cauruļu gali bija savienoti.'
		},
		library: {
			title: 'Grāmatu vabole',
			instruction:
				'Izvēlies vaboles soļus un palaid programmu. Aizved vaboli līdz grāmatai, nesaskaroties ar plauktiem.',
			discovery: 'Vabole izpildīja algoritmu — precīzi sakārtotu norādījumu virkni.'
		},
		garden: {
			title: 'No sēkliņas līdz saulespuķei',
			instruction: 'Sāc ar sēkliņu. Izvēlies attēlus tādā secībā, kā aug saulespuķe.',
			discovery: 'Sēkla sadīgst, augam izaug lapas, un no pumpura atplaukst zieds.'
		},
		tree: {
			title: 'Zara svari',
			instruction:
				'Liec atsvarus tukšajā svaru kausā. Kad abas puses sver vienādi, pārbaudi svarus.',
			discovery: 'Dažādu atsvaru kopējā masa var būt vienāda.'
		}
	},
	ru: {
		school: {
			title: 'Мастерская узоров',
			instruction: 'Рассмотри полоску. Поставь следующие отпечатки, чтобы продолжить узор.',
			discovery:
				'Ты нашёл часть узора, которая повторяется. Из короткого правила получается длинный узор.'
		},
		observatory: {
			title: 'Соедини звёзды',
			instruction: 'Начни с 1 и соединяй звёзды по порядку номеров.',
			discovery:
				'Получилось созвездие. С Земли далёкие звёзды могут казаться частью одного рисунка.'
		},
		workshop: {
			title: 'Дорога для воды',
			instruction: 'Поворачивай трубы, чтобы вода дошла от входа до цветка.',
			discovery: 'Вода добралась до цветка, потому что все концы труб соединились.'
		},
		library: {
			title: 'Книжный жук',
			instruction: 'Составь список шагов и запусти жука. Проведи его к книге в обход полок.',
			discovery: 'Жук выполнил алгоритм — инструкции, записанные в определённом порядке.'
		},
		garden: {
			title: 'От семечка до подсолнуха',
			instruction: 'Начни с семечка. Выбирай картинки в том порядке, в котором растёт подсолнух.',
			discovery: 'Семечко прорастает, появляются листья, а потом из бутона раскрывается цветок.'
		},
		tree: {
			title: 'Весы на ветке',
			instruction:
				'Положи гирьки на пустую чашу. Когда вес с обеих сторон сравняется, проверь весы.',
			discovery: 'У разных наборов гирек может быть одна и та же масса.'
		}
	}
} satisfies Record<Locale, Record<LocationKey, Brief>>;

const en = {
	again: 'Play again',
	solved: 'Discovery made!',
	retry: 'Look again and try another one.',
	stamp: 'Stamp',
	shapes: ['Circle', 'Triangle', 'Diamond'],
	star: 'Star',
	nextStar: 'Next star',
	pipe: 'Turn pipe',
	inlet: 'Water inlet',
	outlet: 'Flower',
	open: 'Openings',
	directions: ['Up', 'Right', 'Down', 'Left'],
	beetle: 'Beetle',
	book: 'Book',
	shelf: 'Shelf',
	row: 'Row',
	column: 'Column',
	program: 'Your program',
	run: 'Run',
	undo: 'Undo',
	clear: 'Clear',
	full: 'Program full. Run it or undo a move.',
	blocked: 'A shelf or wall is in the way. Change the moves.',
	short: 'The beetle needs more steps to reach the book.',
	running: 'The beetle is moving.',
	stages: ['Seed', 'Sprout', 'Leaves', 'Bud', 'Flower'],
	weight: 'Weight',
	target: 'Other pan',
	yourPan: 'Your pan',
	test: 'Test balance',
	heavier: 'Your pan is heavier. Take off a weight.',
	lighter: 'Your pan is lighter. Add a weight.',
	remove: 'Remove',
	compare: 'Balance'
};
type Labels = typeof en;
export const fieldLabels: Record<Locale, Labels> = {
	en,
	lv: {
		again: 'Spēlēt vēlreiz',
		solved: 'Atklājums!',
		retry: 'Aplūko vēlreiz un izvēlies citu.',
		stamp: 'Iespied',
		shapes: ['Aplis', 'Trijstūris', 'Rombs'],
		star: 'Zvaigzne',
		nextStar: 'Nākamā zvaigzne',
		pipe: 'Pagriez cauruli',
		inlet: 'Ūdens ieplūde',
		outlet: 'Puķe',
		open: 'Atvērumi',
		directions: ['Augšup', 'Pa labi', 'Lejup', 'Pa kreisi'],
		beetle: 'Vabole',
		book: 'Grāmata',
		shelf: 'Plaukts',
		row: 'Rinda',
		column: 'Kolonna',
		program: 'Tava programma',
		run: 'Palaist',
		undo: 'Atsaukt',
		clear: 'Notīrīt',
		full: 'Programma ir pilna. Palaid to vai atsauc soli.',
		blocked: 'Priekšā ir plaukts vai siena. Maini soļus.',
		short: 'Vabolei vajag vēl soļus, lai nokļūtu līdz grāmatai.',
		running: 'Vabole dodas ceļā.',
		stages: ['Sēkla', 'Asns', 'Lapas', 'Pumpurs', 'Zieds'],
		weight: 'Atsvars',
		target: 'Otrs kauss',
		yourPan: 'Tavs kauss',
		test: 'Pārbaudīt svarus',
		heavier: 'Tavs kauss ir smagāks. Noņem atsvaru.',
		lighter: 'Tavs kauss ir vieglāks. Pievieno atsvaru.',
		remove: 'Noņemt',
		compare: 'Svari'
	},
	ru: {
		again: 'Сыграть ещё',
		solved: 'Есть открытие!',
		retry: 'Посмотри ещё раз и попробуй другой вариант.',
		stamp: 'Отпечаток',
		shapes: ['Круг', 'Треугольник', 'Ромб'],
		star: 'Звезда',
		nextStar: 'Следующая звезда',
		pipe: 'Повернуть трубу',
		inlet: 'Вход воды',
		outlet: 'Цветок',
		open: 'Выходы',
		directions: ['Вверх', 'Вправо', 'Вниз', 'Влево'],
		beetle: 'Жук',
		book: 'Книга',
		shelf: 'Полка',
		row: 'Ряд',
		column: 'Столбец',
		program: 'Твоя программа',
		run: 'Запустить',
		undo: 'Шаг назад',
		clear: 'Очистить',
		full: 'Программа заполнена. Запусти её или убери один шаг.',
		blocked: 'Впереди полка или стена. Измени шаги.',
		short: 'Жуку нужно ещё несколько шагов до книги.',
		running: 'Жук отправился в путь.',
		stages: ['Семечко', 'Росток', 'Листья', 'Бутон', 'Цветок'],
		weight: 'Гирька',
		target: 'Другая чаша',
		yourPan: 'Твоя чаша',
		test: 'Проверить весы',
		heavier: 'Твоя чаша тяжелее. Убери гирьку.',
		lighter: 'Твоя чаша легче. Добавь гирьку.',
		remove: 'Убрать',
		compare: 'Весы'
	}
};
