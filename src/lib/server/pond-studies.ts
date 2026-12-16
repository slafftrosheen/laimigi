import type { AgeBand, Locale } from '#lib/types';
import type { Investigation } from './stem';
import type { PondGame } from '#lib/learning/pond';

const intro = {
	flight: {
		lv: 'Mērījumu solī nospied pogu «Jāņtārpiņa lidojums». Lidojums sākas pie 0. Pēc katra lidojuma ieraksti beigu skaitli rindā A vai B.',
		ru: 'На шаге измерений выбери «Полёт светлячка». Начало пути — 0. После каждого полёта записывай конечное число в строку A или B.',
		en: 'Choose Firefly flight in the measurement step. Start at 0. After each flight, record the landing number in row A or B.'
	},
	lanterns: {
		lv: 'Mērījumu solī nospied pogu «Laternu ritms». Pieskaries laternai, lai to ieslēgtu vai izslēgtu. Katrā atkārtojumā zvaigzne uzliesmo vienreiz. Ieraksti kopējo skaitu rindā A vai B.',
		ru: 'На шаге измерений выбери «Ритм фонарей». Касайся фонарей, чтобы включать и выключать их. За один повтор каждая звезда вспыхивает один раз. Запиши общее число вспышек в строку A или B.',
		en: 'Choose Lantern loops in the measurement step. Tap a lantern to switch it on or off. Each star flashes once per repeat. Record the total flashes in row A or B.'
	}
};
type Row = [
	title: string,
	aim: string,
	predict: string,
	control: string,
	correct: string,
	other: string,
	method: string,
	measure: string,
	question: string,
	answers: [string, string, string],
	index: number,
	explain: string,
	extend: string
];
type Study = Record<AgeBand, Record<Locale, Row>>;
const flight: Study = {
	'4-6': {
		lv: [
			'Ceļš līdz ūdensrozei',
			'Skaiti vienādus lēcienus kopā ar pieaugušo.',
			'Parādi ar pirkstiem divus un tad četrus lēcienus. Kurš ceļš būs garāks?',
			'Ko darīsim abās reizēs?',
			'Sāksim no nulles',
			'Mainīsim sākuma vietu',
			'A izvēlies 2 lēcienus. Spied «Lidot» un skaiti līdzi.',
			'Ieraksti A. Tad izvēlies 4 lēcienus un ieraksti B. Parādi garāko ceļu.',
			'Kur nonāksi pēc 3 maziem lēcieniem no 0?',
			['2', '3', '4'],
			1,
			'Katrs lēciens ved par vienu soli tālāk. Pēc 0 seko 1, 2 un 3.',
			'Kā ar vienu papildu lēcienu sasniegt 5 no 4? Parādi.'
		],
		ru: [
			'Дорога к кувшинке',
			'Считай одинаковые прыжки вместе со взрослым.',
			'Покажи на пальцах два прыжка, затем четыре. Какой путь длиннее?',
			'Что сделаем в обоих опытах?',
			'Начнём с нуля',
			'Сменим место старта',
			'Для A выбери 2 прыжка. Нажми «Лететь» и считай.',
			'Запиши A. Затем выбери 4 прыжка и запиши B. Покажи более длинный путь.',
			'Где окажемся через 3 маленьких прыжка от 0?',
			['2', '3', '4'],
			1,
			'Каждый прыжок ведёт на шаг дальше. После 0 идут 1, 2 и 3.',
			'Как добраться от 4 до 5 за один прыжок? Покажи.'
		],
		en: [
			'A path to the lily',
			'Count equal jumps with a grown-up.',
			'Show two jumps with your fingers, then four. Which path will be longer?',
			'What will we do both times?',
			'Start at zero',
			'Move the starting point',
			'For A, choose 2 jumps. Press Fly and count along.',
			'Record A. Now choose 4 jumps and record B. Point to the longer path.',
			'Where do 3 little jumps from 0 take you?',
			['2', '3', '4'],
			1,
			'Each jump goes one step farther. After 0 come 1, 2 and 3.',
			'Show how to get from 4 to 5 in one more jump.'
		]
	},
	'7-9': {
		lv: [
			'Divreiz garāks lēciens',
			'Salīdzini viena un divu soļu lēcienus.',
			'Ja lēcienu skaits nemainās, kas notiks, divkāršojot lēciena garumu?',
			'Ko saglabāsi vienādu katrā pārī?',
			'Lēcienu skaitu',
			'Lēciena garumu',
			'Izmēģini 2, 3 un 4 lēcienus šādā secībā. Rindā A katrs lēciens ir vienu soli garš.',
			'Rindā B atkārto tos pašus lidojumus ar divu soļu lēcieniem. Salīdzini katru pāri.',
			'Kur nonāksi pēc 5 divu soļu lēcieniem no 0?',
			['5', '7', '10'],
			2,
			'Divi soļi piecas reizes ir 10. Divkāršojot katra lēciena garumu, divkāršojas viss ceļš.',
			'Atrodi divus veidus, kā nonākt pie 12.'
		],
		ru: [
			'Прыжок вдвое длиннее',
			'Сравни прыжки в один и два шага.',
			'Что случится, если удвоить длину каждого прыжка, сохранив их число?',
			'Что сохранишь в каждой паре?',
			'Число прыжков',
			'Длину прыжка',
			'Попробуй 2, 3 и 4 прыжка по порядку. В ряду A каждый прыжок равен одному шагу.',
			'Для B повтори те же полёты, прыгая по два шага. Сравни каждую пару.',
			'Где закончатся 5 прыжков по 2 шага от 0?',
			['5', '7', '10'],
			2,
			'Два шага пять раз дают 10. Если каждый прыжок вдвое длиннее, весь путь удвоится.',
			'Найди два способа добраться до 12.'
		],
		en: [
			'Double the jump',
			'Compare one-step and two-step jumps.',
			'What happens if each jump doubles in length but the number of jumps stays the same?',
			'What stays the same within each pair?',
			'Number of jumps',
			'Length of each jump',
			'Try 2, 3 and 4 jumps in that order. In row A each jump travels one step.',
			'For B repeat the same flights with two steps per jump. Compare each pair.',
			'Where do 5 two-step jumps from 0 end?',
			['5', '7', '10'],
			2,
			'Two steps taken five times make 10. Doubling each jump doubles the whole distance.',
			'Find two ways to reach 12.'
		]
	},
	'10-12': {
		lv: [
			'Vienāds mērķis, dažādi ceļi',
			'Pārbaudi, kas mainās, samainot vietām reizinātājus.',
			'Vai 3 lēcieni pa 4 un 4 lēcieni pa 3 skars tās pašas vietas?',
			'Ko salīdzināsim?',
			'Vienu skaitļu pāri abās secībās',
			'Divus nesaistītus skaitļu pārus',
			'A izmēģini šādus pārus (lēcieni, soļi) — (2,3), (2,4), (3,4). Pieraksti pieturas.',
			'B katrā pārī samaini skaitļus vietām. Salīdzini galapunktus un pieturas.',
			'Kurš ceļš no 0 sasniedz 12 un pa ceļam skar 8?',
			['4 × 3', '3 × 4', 'Abi'],
			1,
			'3 × 4 dod 4, 8, 12. 4 × 3 dod 3, 6, 9, 12. Reizinājums nemainās, pieturas mainās.',
			'Kura pietura ļautu atšķirt abus ceļus līdz 6? Pamato.'
		],
		ru: [
			'Одна цель, разные пути',
			'Проверь, что изменит перестановка множителей.',
			'Будут ли остановки одинаковыми при 3 прыжках по 4 и при 4 прыжках по 3?',
			'Что будем сравнивать?',
			'Одну пару чисел в обоих порядках',
			'Две несвязанные пары',
			'Для A проверь пары (прыжки, шаги) — (2,3), (2,4), (3,4). Отметь остановки.',
			'Для B поменяй числа в каждой паре местами. Сравни конечные точки и остановки.',
			'Как дойти от 0 до 12 с остановкой на 8?',
			['4 × 3', '3 × 4', 'Оба пути'],
			1,
			'3 × 4 даёт 4, 8, 12. При 4 × 3 выйдет 3, 6, 9, 12. Произведение сохраняется, остановки меняются.',
			'Какая остановка поможет отличить два пути до 6? Объясни.'
		],
		en: [
			'Same target, different paths',
			'Test what changes when you swap two factors.',
			'Will 3 jumps of 4 and 4 jumps of 3 land on the same spots?',
			'What will you compare?',
			'One pair of numbers in both orders',
			'Two unrelated pairs',
			'For A try these pairs (jumps, steps) in order — (2,3), (2,4), (3,4). Note the stops.',
			'For B swap the numbers in each pair. Compare endpoints and stops.',
			'Which path from 0 reaches 12 and lands on 8 along the way?',
			['4 × 3', '3 × 4', 'Both'],
			1,
			'3 × 4 visits 4, 8, 12. The other order visits 3, 6, 9, 12. The product stays the same while the stops change.',
			'Which stop would distinguish the two paths to 6? Explain.'
		]
	}
};
const lanterns: Study = {
	'4-6': {
		lv: [
			'Gaišs un tumšs',
			'Kopā ar pieaugušo saskaiti gaismas uzliesmojumus.',
			'Kas spīdēs vairāk — viena vai trīs zvaigznes?',
			'Ko atstāsim vienādu?',
			'Vienu atkārtojumu',
			'Dažādu reižu skaitu',
			'A iededz tikai vidējo laternu. Atskaņo rindu vienu reizi. Sasiti plaukstas, kad tā spīd.',
			'Ieraksti A. Tad iededz visas trīs, atskaņo vienreiz un ieraksti B.',
			'Divas zvaigznes un viens tumšs aplis. Cik uzliesmojumu vienā reizē?',
			['3', '1', '2'],
			2,
			'Spīd tikai zvaigznes. Tumšais aplis ir pauze.',
			'Izdomā ritmu ar vienu pauzi. Parādi to ar plaukstām.'
		],
		ru: [
			'Свет и темнота',
			'Вместе со взрослым посчитай вспышки.',
			'Где больше вспышек — с одной звездой или с тремя?',
			'Что оставим одинаковым?',
			'Один повтор',
			'Разное число повторов',
			'Для A включи только средний фонарь. Сыграй ряд один раз. Хлопни, когда он загорится.',
			'Запиши A. Теперь зажги все три, сыграй один раз и запиши B.',
			'Две звезды и тёмный кружок. Сколько вспышек за один раз?',
			['3', '1', '2'],
			2,
			'Светятся только звёзды. Тёмный кружок означает паузу.',
			'Придумай ритм с одной паузой. Прохлопай его.'
		],
		en: [
			'Light and dark',
			'Count flashes with a grown-up.',
			'Which will flash more, one star or three?',
			'What stays the same?',
			'One repeat',
			'Different repeat counts',
			'For A light only the middle lantern. Play the row once. Clap when it lights up.',
			'Record A. Now light all three, play once and record B.',
			'Two stars and one dark circle. How many flashes in one repeat?',
			['3', '1', '2'],
			2,
			'Only stars flash. A dark circle is a rest.',
			'Make a rhythm with one rest. Clap it back.'
		]
	},
	'7-9': {
		lv: [
			'Ritma mašīna',
			'Izpēti atkārtojumus, mainot tikai vienu laternu.',
			'Kā mainīsies kopskaits, ja katrā rindā iedegsi vēl vienu laternu?',
			'Ko saglabāsi vienādu katrā pārī?',
			'Atkārtojumu skaitu',
			'Iedegto laternu skaitu',
			'A iededz tikai pirmo laternu. Atskaņo rindu 1, tad 2, tad 3 reizes.',
			'B iededz pirmo un trešo laternu. Atkārto 1, 2 un 3 reizes. Salīdzini pārus.',
			'Divas zvaigznes rindā, četri atkārtojumi. Cik uzliesmojumu?',
			['6', '8', '4'],
			1,
			'Katrā reizē ir divi uzliesmojumi. Četras reizes pa divi ir astoņi.',
			'Izveido citu ritmu ar astoņiem uzliesmojumiem.'
		],
		ru: [
			'Машина ритма',
			'Изучи повторы, меняя только один фонарь.',
			'Что изменится, если в каждом ряду зажечь ещё один фонарь?',
			'Что оставишь одинаковым в каждой паре?',
			'Число повторов',
			'Число горящих фонарей',
			'Для A зажги только первый фонарь. Сыграй ряд 1, затем 2, затем 3 раза.',
			'Для B зажги первый и третий фонари. Повтори 1, 2 и 3 раза. Сравни пары.',
			'Две звезды в ряду и четыре повтора. Сколько вспышек?',
			['6', '8', '4'],
			1,
			'Каждый повтор даёт две вспышки. Четыре раза по две дают восемь.',
			'Придумай другой ритм с восемью вспышками.'
		],
		en: [
			'Rhythm machine',
			'Investigate repeats by changing just one lantern.',
			'What happens to the total if you light one extra lantern in each row?',
			'What stays the same in each pair?',
			'Repeat count',
			'Number of lit lanterns',
			'For A light only the first lantern. Play the row 1, then 2, then 3 times.',
			'For B light the first and third lanterns. Repeat 1, 2 and 3 times. Compare pairs.',
			'Two stars per row with four repeats. How many flashes?',
			['6', '8', '4'],
			1,
			'Each repeat adds two flashes. Four groups of two make eight.',
			'Design a different rhythm with eight flashes.'
		]
	},
	'10-12': {
		lv: [
			'Spoguļritma kods',
			'Pārbaudi, vai pēc uzliesmojumu skaita var noteikt simetriju.',
			'Vai diviem ritmiem ar vienādu kopskaitu jāizskatās vienādi?',
			'Kā pārbaudīt tikai izvietojumu?',
			'Mainīt arī zvaigžņu skaitu',
			'Saglabāt vienādu zvaigžņu un atkārtojumu skaitu',
			'A iededz 1., 3. un 5. laternu. Izmēģini 2, 3 un 4 atkārtojumus.',
			'B iededz tikai 1., 2. un 3. laternu. Izmēģini 2, 3 un 4 atkārtojumus. Salīdzini pārus un ritmus.',
			'Kuri ritmi trīs reizēs dod deviņus uzliesmojumus?',
			['Tikai A', 'Tikai B', 'Abi'],
			2,
			'Abos ir trīs zvaigznes, taču tikai A ir simetrisks. Kopskaits neparāda secību.',
			'Izveido citu simetrisku piecu laternu ritmu ar trim zvaigznēm. Pamato vidējās laternas izvēli.'
		],
		ru: [
			'Зеркальный код',
			'Проверь, можно ли узнать симметрию по числу вспышек.',
			'Одинаково ли выглядят два ритма с равным числом вспышек?',
			'Как проверить только расположение?',
			'Изменить ещё и число звёзд',
			'Сохранить число звёзд и повторов',
			'Для A зажги фонари 1, 3 и 5. Попробуй 2, 3 и 4 повтора.',
			'Для B зажги только фонари 1, 2 и 3. Попробуй 2, 3 и 4 повтора. Сравни пары и ритмы.',
			'Какие ритмы дают девять вспышек за три повтора?',
			['Только A', 'Только B', 'Оба'],
			2,
			'В обоих по три звезды, но только A симметричен. Сумма не показывает порядок.',
			'Составь другой симметричный узор из пяти фонарей с тремя звёздами. Объясни выбор среднего фонаря.'
		],
		en: [
			'Mirror code',
			'Test whether a flash total can reveal symmetry.',
			'Must two rhythms with equal totals look the same?',
			'How can we test position alone?',
			'Change the number of stars too',
			'Keep star and repeat counts fixed',
			'For A light lanterns 1, 3 and 5. Try 2, 3 and 4 repeats.',
			'For B light only lanterns 1, 2 and 3. Try 2, 3 and 4 repeats. Compare the pairs and the rhythms.',
			'Which patterns give nine flashes in three repeats?',
			['Only A', 'Only B', 'Both'],
			2,
			'Both have three stars, but only A is symmetric. The total hides the order.',
			'Make another symmetric five-lantern row with three stars. Explain your choice for the middle lantern.'
		]
	}
};

export function pondStudy(game: PondGame, band: AgeBand, locale: Locale): Investigation {
	const [
		title,
		description,
		predict,
		question,
		a,
		b,
		method,
		measure,
		evidence,
		answers,
		index,
		explain,
		improve
	] = { flight, lanterns }[game][band][locale];
	const correct = game === 'lanterns' && band === '10-12' ? 1 : 0;
	return {
		title,
		description,
		body: intro[game][locale],
		predict,
		fair: [question, [a, b], correct],
		method,
		measure,
		evidence: [evidence, answers, index],
		explain,
		improve
	};
}
