import { fieldActivities } from './field-activities';
import type { Locale } from '#lib/types';

type Brief = { title: string; instruction: string; discovery: string };
const briefs = {
	en: {
		garden: [
			{
				title: 'The growth notebook',
				instruction:
					'Four seedlings grew for a week. Find the one that grew the most, then work out its gain.',
				discovery:
					'The tallest plant and the fastest-growing plant can be different. Subtract the starting height to compare growth.'
			},
			{
				title: 'A fair greenhouse trial',
				instruction:
					'All four groups started at the same height. Choose the two groups that test just one variable, then measure the difference in growth.',
				discovery:
					'When the other conditions match, a pair of measurements gives evidence about the variable you changed.'
			}
		],
		tree: [
			{
				title: 'The seed merchant’s scales',
				instruction:
					'The sealed pouches weigh the same. Use the first balance to work out one pouch, then pick exactly two weights for the second balance.',
				discovery:
					'Subtract the known weight, then halve what remains to find the mass of one pouch.'
			},
			{
				title: 'The lever workshop',
				instruction:
					'Hang both weights on the right. Use different notches to balance the fixed loads on the left. A notch number is its distance from the pivot.',
				discovery:
					'Each weight turns the lever by its mass times its distance from the pivot. Equal totals balance the beam.'
			}
		]
	},
	lv: {
		garden: [
			{
				title: 'Stādu mērījumu burtnīca',
				instruction:
					'Četri stādi auga vienu nedēļu. Atrodi stādu, kas pastiepās visvairāk, un aprēķini, par cik centimetriem tas izauga.',
				discovery:
					'Garākais stāds ne vienmēr ir audzis visstraujāk. Lai salīdzinātu pieaugumu, atņem sākuma augstumu no beigu augstuma.'
			},
			{
				title: 'Izmēģinājums siltumnīcā',
				instruction:
					'Visās četrās grupās stādi sākumā bija vienāda augstuma. Izvēlies divas grupas, kurām atšķiras tikai viens apstāklis, un salīdzini pieaugumu.',
				discovery:
					'Ja pārējie apstākļi sakrīt, mērījumu pāris ļauj spriest par mainītā apstākļa ietekmi.'
			}
		],
		tree: [
			{
				title: 'Sēklu tirgotāja svari',
				instruction:
					'Visiem aizsietajiem maisiņiem ir vienāda masa. Ar pirmajiem svariem nosaki viena maisiņa masu. Otrajiem svariem izvēlies tieši divus atsvarus.',
				discovery:
					'Atņem zināmā atsvara masu un atlikumu dali ar divi. Tā iegūsi viena maisiņa masu.'
			},
			{
				title: 'Sviru darbnīca',
				instruction:
					'Abus atsvarus iekar labajā pusē dažādos āķos, lai svira būtu līdzsvarā. Āķa numurs norāda attālumu no balsta.',
				discovery:
					'Katra atsvara masu reizini ar tā attālumu no balsta. Svira ir līdzsvarā, kad abu pušu summas ir vienādas.'
			}
		]
	},
	ru: {
		garden: [
			{
				title: 'Дневник роста',
				instruction:
					'Четыре сеянца росли неделю. Найди тот, который вырос больше остальных, и посчитай, на сколько сантиметров он вырос.',
				discovery:
					'Самый высокий сеянец не всегда растёт быстрее всех. Чтобы сравнить прирост, вычти начальную высоту из конечной.'
			},
			{
				title: 'Опыт в теплице',
				instruction:
					'Во всех четырёх группах начальная высота была одинаковой. Найди две группы, у которых отличается только одно условие, и сравни их прирост.',
				discovery:
					'Когда остальные условия одинаковы, пара измерений помогает судить о влиянии выбранного фактора.'
			}
		],
		tree: [
			{
				title: 'Весы торговца семенами',
				instruction:
					'Закрытые мешочки весят поровну. По первым весам найди массу одного мешочка. Для вторых весов подбери ровно две гири.',
				discovery:
					'Вычти массу известной гири. Раздели остаток на два, чтобы узнать массу одного мешочка.'
			},
			{
				title: 'Мастерская рычагов',
				instruction:
					'Подвесь обе гири справа на разные крючки и уравновесь грузы слева. Номер крючка показывает расстояние до опоры.',
				discovery:
					'Умножь массу каждого груза на расстояние до опоры. Рычаг в равновесии, когда суммы с обеих сторон равны.'
			}
		]
	}
} satisfies Record<Locale, Record<'garden' | 'tree', Brief[]>>;

export function gardenBalanceBrief(
	locale: Locale,
	location: 'garden' | 'tree',
	level: number
): Brief {
	return level === 0 ? fieldActivities[locale][location] : briefs[locale][location][level - 1];
}

const en = {
	tray: 'Tray',
	week: 'One week in the greenhouse',
	start: 'Start',
	end: 'End',
	gain: 'Growth',
	light: 'Light',
	water: 'Water',
	hours: 'h',
	ml: 'mL',
	cm: 'cm',
	grams: 'g',
	compare: 'Which tray grew the most?',
	lightTest: 'Test light: compare two trays with equal daily water.',
	waterTest: 'Test water: compare two trays with equal hours of light.',
	check: 'Check evidence',
	size: 'How many centimetres did this plant grow?',
	difference: 'How much greater was the growth in one tray than in the other?',
	lookAgain: 'Subtract each starting height from its final height, then compare the four gains.',
	matchLight:
		'These trays get different hours of light. Look for two with the same light and different water.',
	matchWater:
		'These trays get different amounts of water. Look for two with the same water and different light.',
	recalc: 'Subtract the smaller measurement from the larger one. Try that difference.',
	clue: 'Balanced scales',
	pouch: 'pouch',
	find: 'Balance this load',
	choose: 'Choose two counterweights',
	test: 'Test the balance',
	fixed: 'Fixed loads on the left',
	hang: 'Hang {mass} g',
	notch: 'Notch {notch}',
	fixedLoad: '{mass} g at notch {notch}',
	leverKey: 'Turning effect = mass × notch',
	heavy: 'The right side is too heavy. Replace a weight with a lighter one.',
	lightMass: 'The right side is too light. Try a heavier pair.',
	torqueHigh:
		'The right side turns too far down. Move a weight nearer the pivot or change both positions.',
	torqueLow:
		'The left side turns down. Move a right-hand weight farther from the pivot or change both positions.',
	shared: 'Each weight needs its own notch. Move one to an empty notch.',
	right: 'Right',
	left: 'Left',
	scale: 'Lever with four numbered notches on either side of the pivot'
};

export const gardenBalanceLabels: Record<Locale, typeof en> = {
	en,
	lv: {
		tray: 'Kaste',
		week: 'Nedēļa siltumnīcā',
		start: 'Sākumā',
		end: 'Beigās',
		gain: 'Pieaugums',
		light: 'Gaisma',
		water: 'Ūdens',
		hours: 'h',
		ml: 'ml',
		cm: 'cm',
		grams: 'g',
		compare: 'Kurā kastē stāds pastiepās visvairāk?',
		lightTest: 'Pēti gaismu: atrodi divas kastes, kas dienā saņem vienādu ūdens daudzumu.',
		waterTest: 'Pēti ūdeni: atrodi divas kastes ar vienādu apgaismojuma ilgumu.',
		check: 'Pārbaudīt izvēli',
		size: 'Par cik centimetriem izauga šis stāds?',
		difference: 'Par cik centimetriem abu kastu pieaugumi atšķiras?',
		lookAgain:
			'Katram stādam no beigu augstuma atņem sākuma augstumu. Salīdzini visus četrus pieaugumus.',
		matchLight:
			'Šīs kastes saņem atšķirīgu gaismas daudzumu. Meklē vienādu apgaismojuma ilgumu un atšķirīgu ūdens daudzumu.',
		matchWater:
			'Šīs kastes saņem atšķirīgu ūdens daudzumu. Meklē vienādu ūdens daudzumu un atšķirīgu apgaismojuma ilgumu.',
		recalc: 'No lielākā mērījuma atņem mazāko. Izmēģini iegūto starpību.',
		clue: 'Svari līdzsvarā',
		pouch: 'maisiņš',
		find: 'Līdzsvaro šo masu',
		choose: 'Izvēlies divus atsvarus',
		test: 'Pārbaudīt līdzsvaru',
		fixed: 'Piestiprinātie atsvari kreisajā pusē',
		hang: 'Iekar {mass} g atsvaru',
		notch: '{notch}. āķis',
		fixedLoad: '{mass} g pie {notch}. āķa',
		leverKey: 'Griešanas moments = masa × āķa numurs',
		heavy: 'Labā puse ir par smagu. Aizstāj vienu atsvaru ar vieglāku.',
		lightMass: 'Labā puse ir par vieglu. Izmēģini smagāku atsvaru pāri.',
		torqueHigh: 'Labā puse nosveras lejup. Pārvieto atsvaru tuvāk balstam vai maini abas vietas.',
		torqueLow:
			'Kreisā puse nosveras lejup. Pārvieto labās puses atsvaru tālāk no balsta vai maini abas vietas.',
		shared: 'Katram atsvaram vajag savu āķi. Pārvieto vienu uz brīvu āķi.',
		right: 'Labā puse',
		left: 'Kreisā puse',
		scale: 'Svira ar četriem numurētiem āķiem katrā balsta pusē'
	},
	ru: {
		tray: 'Лоток',
		week: 'Неделя в теплице',
		start: 'Начало',
		end: 'Конец',
		gain: 'Прирост',
		light: 'Свет',
		water: 'Вода',
		hours: 'ч',
		ml: 'мл',
		cm: 'см',
		grams: 'г',
		compare: 'В каком лотке сеянец вырос больше всего?',
		lightTest: 'Проверь влияние света: выбери два лотка с одинаковым ежедневным поливом.',
		waterTest: 'Проверь влияние полива: выбери два лотка с одинаковой длительностью освещения.',
		check: 'Проверить выбор',
		size: 'На сколько сантиметров вырос этот сеянец?',
		difference: 'На сколько сантиметров различается прирост в этих лотках?',
		lookAgain:
			'Для каждого сеянца вычти начальную высоту из конечной. Сравни все четыре результата.',
		matchLight:
			'Эти лотки освещают разное время. Найди лотки, где свет включали на одинаковое время, а поливали по-разному.',
		matchWater:
			'Эти лотки поливали по-разному. Найди одинаковый полив при разной длительности освещения.',
		recalc: 'Вычти меньшее измерение из большего. Попробуй получившуюся разницу.',
		clue: 'Весы в равновесии',
		pouch: 'мешочек',
		find: 'Уравновесь этот груз',
		choose: 'Подбери две гири',
		test: 'Проверить равновесие',
		fixed: 'Закреплённые гири слева',
		hang: 'Подвесь гирю {mass} г',
		notch: 'Крючок {notch}',
		fixedLoad: '{mass} г на крючке {notch}',
		leverKey: 'Вращающее действие = масса × номер крючка',
		heavy: 'Справа слишком тяжело. Замени одну гирю более лёгкой.',
		lightMass: 'Справа слишком легко. Попробуй пару потяжелее.',
		torqueHigh: 'Правая сторона опускается. Сдвинь гирю ближе к опоре или поменяй оба положения.',
		torqueLow:
			'Левая сторона опускается. Отодвинь правую гирю дальше от опоры или поменяй оба положения.',
		shared: 'Каждой гире нужен свой крючок. Перевесь одну на свободный крючок.',
		right: 'Справа',
		left: 'Слева',
		scale: 'Рычаг с четырьмя пронумерованными крючками по обе стороны опоры'
	}
};
