import { skyStudy } from './sky-studies.ts';
import { gardens } from './gardens.ts';
import { pondStudy } from './pond-studies.ts';
import { balanceStudies } from './balance-studies.ts';
import { spinnerStudies } from './spinner-studies.ts';
import { dataStudies } from './data-studies.ts';
import { fieldwork } from './fieldwork.ts';
import { experiments } from './experiments.ts';
import type { AgeBand, AuthorLessonBlock, Locale } from '#lib/types';

type Question = [prompt: string, answers: string[], correct: number];
export type Investigation = {
	title: string;
	description: string;
	body: string;
	predict: string;
	fair: Question;
	method: string;
	measure: string;
	evidence: Question;
	explain: string;
	improve: string;
};

const headings = {
	lv: ['Kas būs vajadzīgs?', 'Kā pārbaudīt?', 'Ko rāda rezultāti?'],
	ru: ['Что понадобится?', 'Как провести опыт?', 'О чём говорят результаты?'],
	en: ['What will you need?', 'How to test', 'What do the results tell us?']
};

const bridges: Record<Locale, Investigation> = {
	lv: {
		title: 'Tilts papīra zaķim',
		description:
			'4–6 gadi · 10 min. Salīdzini divus papīra tiltus un saskaiti, cik zaķu katrs notur.',
		body: 'Kopā ar pieaugušo noliec uz galda divas vienādi biezas grāmatas. Starp tām atstāj plaukstas platuma upi. Sagatavo divas vienādas papīra lapas un trīs vienādus lielus, vieglus klučus. Tie būs mūsu zaķi!',
		predict:
			'A ir gluda lapa. B lapai pieaugušais atloka uz augšu abas garās malas kā laiviņai. Kurš tilts, tavuprāt, noturēs vairāk zaķu? Parādi ar pirkstiem, cik.',
		fair: ['Ko atstāsim vienādu, kad mainīsim tiltu?', ['Upes platumu', 'Lapas formu'], 0],
		method:
			'Uzliec tiltu A pāri upei. Liec zaķus pa vienam tilta vidū. Pēc katra noskaiti līdz trīs. Apstājies, ja tilts pieskaras galdam vai visi trīs zaķi ir uz tilta. Saskaiti, cik zaķu tilts noturēja, nepieskaroties galdam.',
		measure:
			'Tagad izmēģini B. Nekustini grāmatas un liec tos pašus zaķus tāpat kā iepriekš. Uzzīmē pa punktiņam par katru noturēto zaķi. Kur ir vairāk punktiņu? Varbūt abiem ir vienādi?',
		evidence: [
			'Citā izmēģinājumā A noturēja vienu zaķi, B noturēja trīs. Kurš noturēja vairāk?',
			['A', 'B', 'Abi vienādi'],
			1
		],
		explain:
			'Piemērā trīs ir vairāk nekā viens. Atloki var palīdzēt papīram mazāk liekties. Tavi skaitļi var atšķirties. Parādi, kur tilts ieliecās.',
		improve:
			'Palūdz pieaugušajam mainīt tikai atloku augstumu. Izmēģini vēlreiz. Pastāsti, ko pamanīji.'
	},
	ru: {
		title: 'Бумажный мост для зайчат',
		description:
			'4–6 лет · 10 мин. Сравни два бумажных моста и посчитай, сколько зайчат удержит каждый.',
		body: 'Вместе со взрослым положи на стол две книги одинаковой толщины. Оставь между ними речку шириной с ладонь. Приготовь два одинаковых листа бумаги и три одинаковых больших лёгких кубика. Это наши зайчата!',
		predict:
			'Мост A — ровный лист. Для моста B взрослый загнёт оба длинных края вверх, как бортики лодочки. Какой мост удержит больше зайчат? Покажи на пальцах, сколько.',
		fair: ['Что оставим одинаковым, когда поменяем мост?', ['Ширину речки', 'Форму листа'], 0],
		method:
			'Положи мост A поперёк речки. Ставь зайчат по одному в середину моста. Каждый раз считай до трёх. Остановись, когда мост коснётся стола или на нём окажутся все три зайчонка. Сколько зайчат мост удержал, не касаясь стола?',
		measure:
			'Теперь испытай B. Не двигай книги и ставь тех же зайчат так же, как раньше. Нарисуй по точке за каждого зайчонка, которого удержал мост. Где точек больше? А может, поровну?',
		evidence: [
			'В другом опыте A удержал одного зайчонка, а B — трёх. Какой мост удержал больше?',
			['A', 'B', 'Одинаково'],
			1
		],
		explain:
			'В примере три больше одного. Загнутые края могут помочь бумаге меньше прогибаться. У тебя могут получиться другие числа. Покажи, где прогнулся мост.',
		improve:
			'Попроси взрослого изменить только высоту бортиков. Испытай мост ещё раз. Расскажи, что ты заметил или заметила.'
	},
	en: {
		title: 'A paper bridge for bunnies',
		description:
			'Ages 4–6 · 10 min. Compare two paper bridges and count how many bunnies each can hold.',
		body: 'With a grown-up, place two equally thick books on a table. Leave a river one hand wide between them. Find two identical sheets of paper and three large, light, matching blocks. These are our bunnies!',
		predict:
			'Bridge A is a flat sheet. For B, ask your grown-up to fold both long edges up like the sides of a boat. Which bridge might hold more bunnies? Show how many on your fingers.',
		fair: [
			'What should stay the same when we swap bridges?',
			['The width of the river', 'The shape of the paper'],
			0
		],
		method:
			'Lay A across the river. Place one bunny at a time in the middle. Count to three each time. Stop if the bridge touches the table or all three bunnies are on it. How many did it hold without touching the table?',
		measure:
			'Now try B. Keep the books still and put the same bunnies in the same places. Draw one dot for each bunny each bridge held. Which has more dots? Could they be equal?',
		evidence: [
			'In another test A held one bunny and B held three. Which held more?',
			['A', 'B', 'They tied'],
			1
		],
		explain:
			'In the example, three is more than one. Folded edges can help paper bend less. Your numbers may be different. Point to where your paper bent.',
		improve:
			'Ask your grown-up to change just the height of the folded sides. Test again. Tell them what you noticed.'
	}
};

const tracks: Record<Locale, Investigation> = {
	lv: {
		title: 'Kur tālāk aizripos auto?',
		description:
			'7–9 gadi · 20 min. Izmēri, kā ceļa segums ietekmē rotaļu auto nobraukto attālumu.',
		body: 'Vajadzīgs rotaļu auto, stingrs kartons, viena grāmata, mērlente, papīrs, plāns audums un līmlente. Uz brīvas grīdas atbalsti kartona vienu galu uz grāmatas. Atzīmē startu uz nobrauktuves.',
		predict:
			'Ceļš A ir gluds papīrs, ceļš B ir nostiepts audums. Uz kura seguma auto, tavuprāt, aizripos tālāk? Kāpēc?',
		fair: [
			'Kā pārbaudīt tikai seguma ietekmi?',
			[
				'Mainīt arī auto',
				'Uz auduma palaist auto no augstākas vietas',
				'To pašu auto vienmēr atlaist no vienas atzīmes bez grūdiena'
			],
			2
		],
		method:
			'Piestiprini papīru pie grīdas no nobrauktuves beigām. Atlaid auto bez grūdiena. Mēri no nobrauktuves beigām līdz priekšējiem riteņiem, kad auto apstājas. Ja auto izripo ārpus seguma, pagarini ceļu un sāc no jauna.',
		measure:
			'Pieraksti trīs braucienus centimetros. Nomaini tikai segumu pret tikpat garu, gludi nostieptu audumu. Veic vēl trīs braucienus. Salīdzini katra ceļa īsāko un garāko braucienu.',
		evidence: [
			'Piemērs centimetros. A — 61, 58, 60. B — 42, 44, 41. Par cik centimetriem garākais A brauciens pārsniedza garāko B braucienu?',
			['14 cm', '17 cm', '20 cm'],
			1
		],
		explain:
			'Garākie braucieni bija 61 cm un 44 cm. Starpība ir 17 cm. Mīksts segums zem riteņiem var ieliekties un kavēt ripošanu. Ko rāda tavi seši mērījumi?',
		improve:
			'Izvēlies segumu īsākam bremzēšanas ceļam. Maini tikai auduma slāņu skaitu un atkārto testu. Vai trīs jaunie mērījumi atbalsta tavu izvēli?'
	},
	ru: {
		title: 'Где машинка укатится дальше?',
		description: '7–9 лет · 20 мин. Измерь, как покрытие дороги влияет на путь игрушечной машинки.',
		body: 'Приготовь машинку, жёсткий картон, книгу, рулетку, бумагу, тонкую ткань и клейкую ленту. На свободном участке пола положи один край картона на книгу. Отметь на скате линию старта.',
		predict:
			'Дорога A сделана из гладкой бумаги, B — из натянутой ткани. По какой дороге машинка укатится дальше? Почему?',
		fair: [
			'Как проверить влияние только покрытия?',
			[
				'Заменить и машинку',
				'На ткань запускать машинку с большей высоты',
				'Отпускать ту же машинку с одной отметки без толчка'
			],
			2
		],
		method:
			'Закрепи бумагу на полу от конца ската. Отпусти машинку без толчка. Когда она остановится, измерь расстояние от конца ската до передних колёс. Если машинка выехала за пределы покрытия, удлини дорожку и начни заново.',
		measure:
			'Запиши результаты трёх заездов в сантиметрах. Замени только покрытие на ровно натянутую ткань той же длины. Проведи ещё три заезда. Сравни самый короткий и самый длинный путь на каждой дороге.',
		evidence: [
			'Пример в сантиметрах. A — 61, 58, 60. B — 42, 44, 41. На сколько сантиметров самый длинный путь на A больше самого длинного пути на B?',
			['14 см', '17 см', '20 см'],
			1
		],
		explain:
			'Самые длинные пути — 61 см и 44 см. Разница равна 17 см. Мягкое покрытие может прогибаться под колёсами и мешать качению. Что показывают твои шесть измерений?',
		improve:
			'Выбери покрытие, на котором машинка остановится раньше. Измени только число слоёв ткани и повтори опыт. Подтверждают ли три новых измерения твой выбор?'
	},
	en: {
		title: 'Which road gives a longer roll?',
		description:
			'Ages 7–9 · 20 min. Measure how a road surface affects the distance a toy car travels.',
		body: 'Find a toy car, stiff cardboard, one book, a tape measure, paper, thin cloth and tape. On a clear floor, rest one end of the cardboard on the book. Mark a start line on the ramp.',
		predict:
			'Road A is smooth paper. Road B is cloth stretched flat. On which surface do you think the car will roll farther? Why?',
		fair: [
			'How can you test just the surface?',
			[
				'Change the car too',
				'Start higher for the cloth road',
				'Release the same car from the same line without pushing'
			],
			2
		],
		method:
			'Tape paper to the floor from the foot of the ramp. Release the car without pushing. When it stops, measure from the foot of the ramp to the front wheels. If it rolls off the surface, lengthen the road and restart.',
		measure:
			'Record three runs in centimetres. Change only the surface to a flat strip of cloth of the same length. Run three more trials. Compare the shortest and longest runs on each road.',
		evidence: [
			'Example distances in centimetres. A — 61, 58, 60. B — 42, 44, 41. How much farther was the longest A run than the longest B run?',
			['14 cm', '17 cm', '20 cm'],
			1
		],
		explain:
			'The longest runs were 61 cm and 44 cm. The difference was 17 cm. A soft surface can bend under the wheels and resist rolling. What do your six measurements show?',
		improve:
			'Choose a road to help the car stop sooner. Change only the number of cloth layers and test again. Do the three new measurements support your choice?'
	}
};

const targets: Record<Locale, Investigation> = {
	lv: {
		title: 'Precīza pietura pie Daugavas',
		description:
			'10–12 gadi · 25 min. Izvēlies starta vietu, lai auto trīs reizes pēc kārtas apstātos 5 cm robežās no mērķa.',
		body: 'Uz brīvas grīdas izveido nobrauktuvi no stingra kartona un grāmatas. Ar mērlenti nomēri 50 cm no nobrauktuves beigām un ar līmlenti atzīmē pieturu blakus trasei. Vajadzīgs arī rotaļu auto, zīmulis un papīrs.',
		predict:
			'Uz nobrauktuves atzīmē divus startus. B ir 5 cm augstāk pa slīpni nekā A. Kurš starts dos mazāku novirzi no mērķa? Pamato savu prognozi.',
		fair: [
			'Ko mainīsi, lai pārbaudītu starta vietas ietekmi?',
			[
				'Tikai vietu, kur atlaiž auto',
				'Gan startu, gan nobrauktuves slīpumu',
				'Segumu pēc katra brauciena'
			],
			0
		],
		method:
			'Novieto priekšējos riteņus pie A un atlaid auto bez grūdiena. Mēri no nobrauktuves beigām līdz priekšējiem riteņiem pēc apstāšanās. Maini startus secībā A, B, A, B, A, B. Saglabā tādu pašu auto, slīpumu un segumu.',
		measure:
			'Katram braucienam aprēķini attālumu līdz 50 cm atzīmei. Gan 47 cm, gan 53 cm dod 3 cm kļūdu. Pieraksti trīs kļūdas katram startam. Saskaiti tās un dali ar trīs. Kuram startam visas kļūdas nepārsniedza 5 cm?',
		evidence: [
			'Piemēra kļūdas centimetros. A — 4, 0, 2. B — 0, 9, 0. Kurš starts atbilst prasībai visos trīs braucienos un dod mazāku vidējo kļūdu?',
			[
				'B, jo divreiz trāpīja precīzi',
				'Abi, jo vidējā kļūda ir zem 5 cm',
				'A, jo katra kļūda ir līdz 5 cm un vidējā ir 2 cm'
			],
			2
		],
		explain:
			'A vidējā kļūda ir 6 ÷ 3 = 2 cm, B vidējā ir 9 ÷ 3 = 3 cm. B vienreiz pārsniedz robežu. Augstāks starts dod auto vairāk potenciālās enerģijas, bet tālāks brauciens var arī aizvest garām pieturai.',
		improve:
			'Pēc saviem datiem izvēlies jaunu startu C. Ja auto parasti aizripo par tālu, pārvieto startu zemāk. Veic trīs braucienus un salīdzini vidējo un lielāko kļūdu. Vai ieteiktu C? Pamato ar skaitļiem.'
	},
	ru: {
		title: 'Точная остановка у Даугавы',
		description:
			'10–12 лет · 25 мин. Подбери старт, чтобы машинка трижды подряд останавливалась не дальше 5 см от цели.',
		body: 'На свободном участке пола сделай скат из жёсткого картона и книги. Отмерь рулеткой 50 см от конца ската и обозначь остановку клейкой лентой сбоку от дорожки. Приготовь машинку, карандаш и бумагу.',
		predict:
			'Отметь на скате два старта. B находится на 5 см выше A вдоль ската. С какого старта машинка остановится ближе к цели? Объясни свой прогноз.',
		fair: [
			'Что нужно менять, чтобы проверить влияние точки старта?',
			[
				'Только место, где отпускаем машинку',
				'И старт, и наклон ската',
				'Покрытие после каждого заезда'
			],
			0
		],
		method:
			'Поставь передние колёса на A и отпусти машинку без толчка. После остановки измерь расстояние от конца ската до передних колёс. Чередуй старты в порядке A, B, A, B, A, B. Не меняй машинку, наклон и покрытие.',
		measure:
			'Для каждого заезда найди расстояние до отметки 50 см. И 47 см, и 53 см дают ошибку 3 см. Запиши по три ошибки для каждого старта. Сложи их и раздели на три. С какого старта ни одна ошибка не превысила 5 см?',
		evidence: [
			'Пример ошибок в сантиметрах. A — 4, 0, 2. B — 0, 9, 0. Какой старт отвечает условию во всех трёх заездах и даёт меньшую среднюю ошибку?',
			[
				'B, ведь было два точных попадания',
				'Оба, ведь в среднем ошибка меньше 5 см',
				'A, ведь все ошибки в пределах 5 см, а средняя равна 2 см'
			],
			2
		],
		explain:
			'Средняя ошибка A равна 6 ÷ 3 = 2 см, а B — 9 ÷ 3 = 3 см. У B один результат вышел за пределы допуска. Более высокий старт даёт машинке больше потенциальной энергии, но так можно и проехать остановку.',
		improve:
			'По своим данным выбери новую точку C. Если машинка обычно уезжает слишком далеко, опусти старт ниже. Проведи три заезда и сравни среднюю и наибольшую ошибки. Стоит ли выбрать C? Подкрепи ответ числами.'
	},
	en: {
		title: 'A precision stop by the Daugava',
		description:
			'Ages 10–12 · 25 min. Choose a launch point that stops a car within 5 cm of a target three times in a row.',
		body: 'Build a ramp on a clear floor using stiff cardboard and a book. Measure 50 cm from the foot of the ramp. Mark the stop beside the track with tape. You also need a toy car, a tape measure, a pencil and paper.',
		predict:
			'Mark two starting lines on the ramp. B is 5 cm farther up the slope than A. Which start will bring the car closer to the stop? Explain your prediction.',
		fair: [
			'What should you change to test the effect of the starting line?',
			[
				'Only the release point',
				'Both the start and the ramp angle',
				'The surface after every run'
			],
			0
		],
		method:
			'Align the front wheels with A and release without pushing. Once the car stops, measure from the foot of the ramp to the front wheels. Alternate starts in this order A, B, A, B, A, B. Keep the car, slope and surface fixed.',
		measure:
			'Find each run’s distance from the 50 cm target. Both 47 cm and 53 cm give an error of 3 cm. Record three errors per start. For each start, add its errors and divide by three. Did either start keep every error at or below 5 cm?',
		evidence: [
			'Example errors in centimetres. A — 4, 0, 2. B — 0, 9, 0. Which start meets the goal on every run and has the smaller mean error?',
			[
				'B because it hit the target twice',
				'Both because both means are under 5 cm',
				'A because every error is within 5 cm and the mean is 2 cm'
			],
			2
		],
		explain:
			'A has a mean error of 6 ÷ 3 = 2 cm. B averages 9 ÷ 3 = 3 cm, but one run misses the limit. A higher start gives the car more gravitational potential energy. A longer roll can also take it past the stop.',
		improve:
			'Use your results to choose a new start C. If the car usually overshoots, move the start lower. Try three runs and compare both the mean and the largest error. Would you recommend C? Use numbers to explain.'
	}
};

const investigations = { '4-6': bridges, '7-9': tracks, '10-12': targets };

export const collections = [
	'classic',
	'lab',
	'field',
	'garden',
	'data',
	'balance',
	'spinner',
	'flight',
	'lanterns',
	'lift',
	'gears'
] as const;
export function stemDraft(
	age_band: AgeBand,
	locale: Locale,
	collection: (typeof collections)[number] = 'classic'
) {
	const units = {
		spinner: { '4-6': 'spinner', '7-9': 'spinner', '10-12': 'spinner' },
		balance: { '4-6': 'balance', '7-9': 'balance', '10-12': 'balance' },
		data: { '4-6': 'count', '7-9': 'cm', '10-12': 'count' },
		garden: { '4-6': 'tiles', '7-9': 'tiles', '10-12': 'fence' },
		lab: { '4-6': 'count', '7-9': 'cm', '10-12': 's' },
		field: { '4-6': 'count', '7-9': 's', '10-12': 'ml' }
	} as const;
	const pond = collection === 'flight' || collection === 'lanterns';
	const sky = collection === 'lift' || collection === 'gears';
	const unit =
		collection === 'classic' ? undefined : pond || sky ? 'count' : units[collection][age_band];
	const source = sky
		? skyStudy(collection, age_band, locale)
		: pond
			? pondStudy(collection, age_band, locale)
			: {
					spinner: spinnerStudies,
					balance: balanceStudies,
					classic: investigations,
					lab: experiments,
					field: fieldwork,
					garden: gardens,
					data: dataStudies
				}[collection][age_band][locale];
	const titles = headings[locale];
	const id = () => crypto.randomUUID();
	const read = (index: number, body: string): AuthorLessonBlock => ({
		id: id(),
		type: 'reading',
		title: titles[index],
		body
	});
	const tryIt = (prompt: string, measure = false): AuthorLessonBlock => ({
		id: id(),
		type: 'reflection',
		prompt,
		...(measure && collection === 'data' ? dataStudies[age_band][locale].options : {}),
		...(measure && collection === 'balance' ? balanceStudies[age_band][locale].options : {}),
		...(measure && collection === 'spinner' ? spinnerStudies[age_band][locale].options : {}),
		...(unit ? { unit: measure ? unit : ('off' as const) } : {})
	});
	function question([prompt, labels, correct]: Question): AuthorLessonBlock {
		const options = labels.map((label) => ({ id: id(), label }));
		return { id: id(), type: 'choice', prompt, options, correct_option_id: options[correct].id };
	}
	return {
		title: source.title,
		description: source.description,
		body: source.description,
		locale,
		age_band,
		location: 'workshop',
		status: 'draft',
		blocks: [
			read(0, source.body),
			tryIt(source.predict),
			question(source.fair),
			read(1, source.method),
			tryIt(pond || sky ? source.method + ' ' + source.measure : source.measure, true),
			question(source.evidence),
			read(2, source.explain),
			tryIt(source.improve)
		]
	};
}
