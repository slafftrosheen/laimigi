import type { AgeBand, Locale } from '#lib/types';
import type { SkyGame } from '#lib/learning/sky';
import { skyText } from '../i18n/sky.ts';
import type { Investigation } from './stem';

const studies = {
	lift: {
		'4-6': {
			title: ['Divi baloni vai četri?', 'Два шара или четыре?', 'Two balloons or four?'],
			description: [
				'Palīdzi pilotam saskaitīt kastes.',
				'Помоги пилоту сосчитать ящики.',
				'Help the pilot count crates.'
			],
			predict: [
				'Cik kastes nesīs četri baloni?',
				'Сколько ящиков унесут четыре шара?',
				'How many crates can four balloons carry?'
			],
			keep: ['Balonu krāsu', 'Цвет шаров', 'Balloon colour'],
			change: ['Balonu skaitu', 'Число шаров', 'Number of balloons'],
			method: [
				'A izvēlies 2 sarkanos balonus. B izvēlies 4. Katru reizi izmēģini lidojumu.',
				'Для A выбери 2 красных шара, для B — 4. Каждый раз запускай полёт.',
				'Try 2 red balloons for A and 4 for B. Test each flight.'
			],
			question: [
				'Cik kastu vairāk pacēla B?',
				'На сколько ящиков больше поднял B?',
				'How many extra crates did B lift?'
			],
			correct: ['2', '2', '2'],
			other: ['4', '4', '4'],
			explain: [
				'Katrs balons šajā spēlē nes vienu kasti. Divi papildu baloni nes vēl divas kastes.',
				'В игре каждый шар несёт один ящик. Ещё два шара поднимут ещё два ящика.',
				'Each balloon in this game carries one crate. Two extra balloons carry two more crates.'
			],
			improve: [
				'Parādi, kā aizvest trīs kastes.',
				'Покажи, как перевезти три ящика.',
				'Show how to carry three crates.'
			]
		},
		'7-9': {
			title: ['Krāsainā krava', 'Цветной груз', 'Colourful cargo'],
			description: [
				'Salīdzini divu veidu balonu celtspēju.',
				'Сравни грузоподъёмность шаров двух видов.',
				'Compare two kinds of cargo balloon.'
			],
			predict: [
				'Kuri trīs baloni pacels vairāk kastu?',
				'Какие три шара поднимут больше ящиков?',
				'Which set of three will carry more crates?'
			],
			keep: [
				'Balonu skaitu katrā pārī',
				'Число шаров в каждой паре опытов',
				'Number of balloons in each pair'
			],
			change: ['Balonu krāsu', 'Цвет шаров', 'Balloon colour'],
			method: [
				'A izmēģini 1, tad 2, tad 3 sarkanos balonus. Noņem tos. B atkārto ar zilajiem.',
				'Для A испытай 1, затем 2, затем 3 красных шара. Убери их. Для B повтори с синими.',
				'For A test 1, then 2, then 3 red balloons. Remove them. Repeat for B with blue ones.'
			],
			question: [
				'Kā mainās starpība starp B un A?',
				'Как меняется разница между B и A?',
				'How does the gap between B and A change?'
			],
			correct: ['1, 2, 3', '1, 2, 3', '1, 2, 3'],
			other: ['1, 1, 1', '1, 1, 1', '1, 1, 1'],
			explain: [
				'Sarkanais balons nes 2 kastes, zilais nes 3. Katrs zilais balons dod vietu vēl vienai kastei.',
				'Красный шар несёт 2 ящика, синий — 3. Каждая замена красного на синий даёт ещё одно место.',
				'Red carries 2 crates and blue carries 3. Each swap from red to blue adds one space.'
			],
			improve: [
				'Kā ar trim baloniem aizvest tieši 8 kastes?',
				'Как увезти ровно 8 ящиков на трёх шарах?',
				'Can three balloons carry exactly 8 crates? Show how.'
			]
		},
		'10-12': {
			title: ['Vienas maiņas vērtība', 'Цена одной замены', 'The value of a swap'],
			description: [
				'Maini kravas ietilpību, saglabājot trīs balonus.',
				'Меняй вместимость, сохраняя три шара.',
				'Change capacity while keeping three balloons.'
			],
			predict: [
				'Vai vienas maiņas ieguvums ir atkarīgs no sākuma krāsām?',
				'Зависит ли выигрыш от исходного набора цветов?',
				'Does the benefit of one swap depend on the starting colours?'
			],
			keep: ['Kopējo balonu skaitu', 'Общее число шаров', 'Total number of balloons'],
			change: ['Zilo balonu skaitu', 'Число синих шаров', 'Number of blue balloons'],
			method: [
				'Katrā lidojumā izmanto 3 balonus. A izmēģini 0, 1 un 2 zilos. B izmēģini 1, 2 un 3 zilos. Pārējie ir sarkani.',
				'Бери по 3 шара. В A испытай 0, 1 и 2 синих, в B — 1, 2 и 3 синих. Остальные красные.',
				'Use 3 balloons each time. For A try 0, 1 and 2 blue. For B try 1, 2 and 3 blue. Fill the rest with red.'
			],
			question: [
				'Ko rāda B mīnus A katrā pārī?',
				'Чему равно B минус A в каждой паре?',
				'What is B minus A in each pair?'
			],
			correct: ['Vienmēr 2', 'Всегда 2', 'Always 2'],
			other: ['Vienmēr 5', 'Всегда 5', 'Always 5'],
			explain: [
				'Zilais aizstāj sarkano. Iegūstam 5 un zaudējam 3 vietas. Ja z ir zilo skaits, ietilpība ir 9 + 2z.',
				'Синий заменяет красный. Прибавляем 5 мест и теряем 3. Если синих шаров x, вместимость равна 9 + 2x.',
				'Blue replaces red. We gain 5 spaces and lose 3. With x blue balloons the capacity is 9 + 2x.'
			],
			improve: [
				'Vai ar trim baloniem iespējamas tieši 12 vietas? Pamato ar datiem.',
				'Можно ли получить ровно 12 мест с тремя шарами? Обоснуй данными.',
				'Can three balloons give exactly 12 spaces? Use your results to explain.'
			]
		}
	},
	gears: {
		'4-6': {
			title: ['Ritenīši griežas', 'Колёса крутятся', 'Wheels go round'],
			description: [
				'Seko baltajam punktiņam uz zobrata B.',
				'Следи за белой точкой на шестерне B.',
				'Follow the white dot on gear B.'
			],
			predict: [
				'Ja A apgriežas vienreiz, vai B arī pagriezīsies?',
				'Если A сделает один оборот, повернётся ли B?',
				'If A turns once, will B move too?'
			],
			keep: ['Riteņu lielumu', 'Размер колёс', 'Wheel size'],
			change: ['A apgriezienu skaitu', 'Число оборотов A', 'Turns of A'],
			method: [
				'Pirmajā reizē pagriez A vienu reizi. Otrajā reizē pagriez A trīs reizes. Vēro B.',
				'Сначала поверни A один раз, потом три раза. Следи за B.',
				'Turn A once for the first test. Turn A three times for the next. Watch B.'
			],
			question: [
				'Cik reižu otrajā reizē apgriezās B?',
				'Сколько оборотов сделала B во втором опыте?',
				'How many times did B turn in the second test?'
			],
			correct: ['3', '3', '3'],
			other: ['1', '1', '1'],
			explain: [
				'Ritenīši ir vienādi. Kad viens apgriežas vienreiz, otrs arī apgriežas vienreiz.',
				'Колёса одинаковые. Когда одно делает полный оборот, второе тоже делает полный оборот.',
				'The wheels match. When one turns all the way around, the other does too.'
			],
			improve: [
				'Parādi ar rokām, kā griežas abi riteņi.',
				'Покажи руками, как крутятся оба колеса.',
				'Use your hands to show how the two wheels turn.'
			]
		},
		'7-9': {
			title: ['Divreiz vairāk zobu', 'Вдвое больше зубьев', 'Twice the teeth'],
			description: [
				'Izpēti, kā lielāks zobrats griež mazāku.',
				'Узнай, как большая шестерня вращает маленькую.',
				'Explore how a larger gear turns a smaller one.'
			],
			predict: [
				'Kas notiks ar B, ja A zobu skaitu dubultosim?',
				'Что произойдёт с B, если удвоить число зубьев A?',
				'What happens to B if we double the teeth on A?'
			],
			keep: [
				'A apgriezienu skaitu katrā pārī',
				'Число оборотов A в каждой паре',
				'Turns of A in each pair'
			],
			change: ['A zobu skaitu', 'Число зубьев A', 'Teeth on A'],
			method: [
				'Sērijā A izvēlies 8 zobus un pārbaudi 1, 2 un 3 apgriezienus. Sērijā B atkārto ar 16 zobiem.',
				'В серии A выбери 8 зубьев и испытай 1, 2 и 3 оборота. В серии B повтори с 16 зубьями.',
				'For series A choose 8 teeth and test 1, 2 and 3 turns. In series B repeat with 16 teeth.'
			],
			question: [
				'Cik apgriezienu veica mazais zobrats sērijā B?',
				'Сколько оборотов сделала малая шестерня в серии B?',
				'How many turns did the small gear make in series B?'
			],
			correct: ['2, 4, 6', '2, 4, 6', '2, 4, 6'],
			other: ['1, 2, 3', '1, 2, 3', '1, 2, 3'],
			explain: [
				'Katram no 16 zobiem garām paiet viens B zobs. A veic vienu apgriezienu, bet B ar 8 zobiem veic divus.',
				'За оборот A проходят 16 зубьев. У B их 8, поэтому B делает два оборота.',
				'One turn of A passes 16 teeth. B has 8 teeth, so it turns twice.'
			],
			improve: [
				'Kā ar diviem A apgriezieniem iegūt sešus B apgriezienus?',
				'Как за два оборота A получить шесть оборотов B?',
				'How can two turns of A give six turns of B?'
			]
		},
		'10-12': {
			title: ['Virziena noslēpums', 'Секрет направления', 'A change of direction'],
			description: [
				'Pārbaudi, ko maina vidējais zobrats.',
				'Проверь, что меняет промежуточная шестерня.',
				'Investigate the effect of an intermediate gear.'
			],
			predict: [
				'Vai vidējais zobrats maina B virzienu, apgriezienu skaitu vai abus?',
				'Меняет ли средняя шестерня направление B, число оборотов или и то и другое?',
				'Will adding a middle gear change the direction of B, its turn count or both?'
			],
			keep: [
				'Abu gala zobratu zobu skaitu',
				'Число зубьев крайних шестерён',
				'Teeth on both end gears'
			],
			change: ['Zobratu skaitu', 'Число шестерён', 'Number of gears'],
			method: [
				'Izvēlies A ar 24 zobiem. Sērijā A bez vidējā zobrata izmēģini 1, 2 un 3 apgriezienus. Sērijā B atkārto ar vidējo zobratu. Ievēro B virzienu.',
				'Выбери 24 зуба на A. В серии A без средней шестерни испытай 1, 2 и 3 оборота. В серии B повтори со средней шестернёй. Отметь направление B.',
				'Set A to 24 teeth. For series A test 1, 2 and 3 turns without a middle gear. Repeat with it for series B. Note the direction of B.'
			],
			question: [
				'Ko rāda skaitļi un bultiņas?',
				'Что показывают числа и стрелки?',
				'What do the numbers and arrows show?'
			],
			correct: [
				'Mainījās tikai virziens',
				'Изменилось только направление',
				'Only direction changed'
			],
			other: ['Apgriezienu skaits dubultojās', 'Число оборотов удвоилось', 'Turn count doubled'],
			explain: [
				'Katra sazobe maina virzienu. Abās sērijās attiecība ir 24 ÷ 8 = 3, tāpēc B veic 3, 6 un 9 apgriezienus.',
				'Каждое зацепление меняет направление. В обеих сериях отношение равно 24 ÷ 8 = 3, поэтому B делает 3, 6 и 9 оборотов.',
				'Each gear contact reverses direction. In both sets the ratio is 24 ÷ 8 = 3, so B makes 3, 6 and 9 turns.'
			],
			improve: [
				'Kā panākt, lai B grieztos divreiz ātrāk tajā pašā virzienā kā A?',
				'Как заставить B вращаться вдвое быстрее A в том же направлении?',
				'How could B turn twice as fast as A in the same direction?'
			]
		}
	}
} as const;
export function skyStudy(game: SkyGame, band: AgeBand, locale: Locale): Investigation {
	const i = locale === 'lv' ? 0 : locale === 'ru' ? 1 : 2;
	const study = studies[game][band];
	const tool = skyText(locale)[game];
	const fair = [
		'Ko abos izmēģinājumos atstāsim vienādu?',
		'Что оставим одинаковым в паре опытов?',
		'What will we keep the same in each pair?'
	][i];
	const body = [
		`Atver rīku «${tool}» mērījumu solī. Izmēģini abus variantus un salīdzini rezultātus.`,
		`На шаге измерений открой инструмент «${tool}». Испытай оба варианта и сравни результаты.`,
		`At the measurement step open “${tool}”. Try both designs and compare your results.`
	][i];
	const measure =
		game === 'lift'
			? [
					'Pieraksti kastu skaitu pēc katra lidojuma.',
					'Запиши число ящиков после каждого полёта.',
					'Record the crate count after each flight.'
				][i]
			: [
					'Pieraksti B apgriezienu skaitu pēc katras pārbaudes.',
					'Запиши число оборотов B после каждого опыта.',
					'Record the turns of B after each test.'
				][i];
	return {
		title: study.title[i],
		description: study.description[i],
		body,
		predict: study.predict[i],
		fair: [fair, [study.change[i], study.keep[i]], 1],
		method: study.method[i],
		measure,
		evidence: [study.question[i], [study.correct[i], study.other[i]], 0],
		explain: study.explain[i],
		improve: study.improve[i]
	};
}
