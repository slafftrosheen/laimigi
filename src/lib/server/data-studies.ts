import type { AgeBand, Locale, ChartOptions } from '#lib/types';
import type { Investigation } from './stem';

type Study = Investigation & { options: Required<ChartOptions> };
export const dataStudies: Record<AgeBand, Record<Locale, Study>> = {
	'4-6': {
		lv: {
			title: 'Sešu zīmju virkne',
			description: '4–6 gadi · 10 min. Atkārto rakstu un noskaidro, kurā virknē ir vairāk apļu.',
			options: { labelA: 'Aplis, kvadrāts', labelB: 'Aplis, aplis, kvadrāts', chart: 'bars' },
			body: 'Kopā ar pieaugušo paņem papīru un zīmuli. Uzzīmē divas rindas pa sešām tukšām vietām. Katrā vietā zīmēsim vienu figūru.',
			predict:
				'A rindā atkārtosim apli un kvadrātu. B rindā atkārtosim divus apļus un kvadrātu. Kur būs vairāk apļu? Parādi savu minējumu.',
			fair: [
				'Kā veidot vienāda garuma rindas?',
				['Abās zīmēt sešas figūras', 'Vienā zīmēt divas, otrā sešas'],
				0
			],
			method:
				'A rindā zīmē apli un kvadrātu. Atkārto šo pāri vēl divreiz. B rindā zīmē apli, apli un kvadrātu. Atkārto šo trijnieku vēlreiz. Nosauc katru figūru skaļi.',
			measure:
				'A rindā pieskaries katram aplim vienu reizi. Par katru apli nospied A plusa pogu. Tāpat saskaiti B apļus ar B pogu. Kurš stabiņš ir garāks?',
			evidence: [
				'Citā zīmējumā A ir divi apļi un B ir trīs. Kurš stabiņš ir garāks?',
				['A', 'B'],
				1
			],
			explain:
				'A rindā ir trīs apļi, bet B rindā četri. Abās rindās ir sešas figūras. B rakstā divi apļi seko viens otram. Atrodi tos zīmējumā.',
			improve:
				'Izvēlies starpību. Vai tā ir viens? A rindā nomaini vienu kvadrātu pret apli un pieskaiti vienu pie A. Kas notika ar starpību?'
		},
		ru: {
			title: 'Узор из шести фигур',
			description: '4–6 лет · 10 мин. Повтори узор и узнай, в каком ряду больше кругов.',
			options: { labelA: 'Круг, квадрат', labelB: 'Круг, круг, квадрат', chart: 'bars' },
			body: 'Вместе со взрослым возьми бумагу и карандаш. Наметь два ряда по шесть мест. На каждом месте нарисуем одну фигуру.',
			predict:
				'В ряду A повторим круг и квадрат. В ряду B повторим два круга и квадрат. Где будет больше кругов? Покажи свой выбор.',
			fair: [
				'Как сделать ряды одинаковой длины?',
				['Нарисовать по шесть фигур в каждом', 'В одном нарисовать две фигуры, в другом шесть'],
				0
			],
			method:
				'В ряду A нарисуй круг и квадрат. Повтори эту пару ещё два раза. В ряду B нарисуй круг, круг и квадрат. Повтори эту тройку ещё раз. Назови каждую фигуру вслух.',
			measure:
				'Коснись каждого круга в ряду A один раз. За каждый круг нажми плюс у A. Так же посчитай круги в ряду B с помощью плюса у B. Какая полоска длиннее?',
			evidence: [
				'На другом рисунке у A два круга, а у B три. Какая полоска длиннее?',
				['A', 'B'],
				1
			],
			explain:
				'В ряду A три круга, а в ряду B четыре. В каждом ряду по шесть фигур. В узоре B два круга идут подряд. Найди их на рисунке.',
			improve:
				'Выбери разницу. Получилась единица? Замени один квадрат в ряду A кругом и прибавь один к A. Что стало с разницей?'
		},
		en: {
			title: 'A pattern of six shapes',
			description: 'Ages 4–6 · 10 min. Repeat a pattern and find the row with more circles.',
			options: { labelA: 'Circle, square', labelB: 'Circle, circle, square', chart: 'bars' },
			body: 'Find paper and a pencil with a grown-up. Draw two rows of six empty spaces. We will put one shape in each space.',
			predict:
				'Row A repeats a circle and a square. Row B repeats two circles and a square. Which row will have more circles? Point to your guess.',
			fair: [
				'How can you make both rows the same length?',
				['Draw six shapes in each', 'Draw two shapes in one and six in the other'],
				0
			],
			method:
				'Draw a circle and a square in A. Repeat that pair two more times. Draw a circle, a circle and a square in B. Repeat that group of three once more. Say each shape out loud.',
			measure:
				'Touch each circle in row A once. Tap the A plus button once per circle. Count the circles in B with the B plus button. Which bar is longer?',
			evidence: [
				'In another drawing A has two circles and B has three. Which bar is longer?',
				['A', 'B'],
				1
			],
			explain:
				'A has three circles and B has four. Both rows have six shapes. In pattern B two circles come together. Find them on your paper.',
			improve:
				'Choose the difference view. Is the difference one? Change one square in A to a circle and add one to A. What happened to the difference?'
		}
	},
	'7-9': {
		lv: {
			title: 'Cik garš ir mans zīmulis?',
			description:
				'7–9 gadi · 15 min. Novērtē trīs priekšmetu garumu un ar lineālu pārbaudi, cik tuvs bija minējums.',
			options: { labelA: 'Minējums', labelB: 'Mērījums', chart: 'gap' },
			body: 'Sagatavo lineālu ar centimetru iedaļām, papīru un trīs par lineālu īsākus priekšmetus, piemēram, dzēšgumiju, zīmuli un grāmatzīmi. Numurē tos no 1 līdz 3.',
			predict:
				'Kura priekšmeta garumu vari noteikt visprecīzāk bez lineāla? Pieraksti iemeslu un katram priekšmetam minējumu veselos centimetros.',
			fair: [
				'Kā iegūt salīdzināmus mērījumus?',
				[
					'Sākt katru reizi citā vietā',
					'Vienu galu pielikt pie nulles un nolasīt otru',
					'Mainīt minējumu pēc mērīšanas'
				],
				1
			],
			method:
				'Vispirms pabeidz visus minējumus. Novieto katru priekšmetu gar lineālu no nulles atzīmes. Nolasi garumu līdz tuvākajam veselajam centimetram un pieraksti blakus numuram.',
			measure:
				'A1, A2 un A3 ievadi minējumus. B1, B2 un B3 ievadi mērījumus tajā pašā secībā. Kuram pārim ir mazākā starpība? Apskati stabiņus blakus. Kurš minējums bija par lielu?',
			evidence: [
				'Minējumi ir 6, 12 un 9 cm. Mērījumi ir 8, 11 un 9 cm. Kurš minējums ir vistuvākais?',
				['Pirmais', 'Otrais', 'Trešais'],
				2
			],
			explain:
				'Starpības ir 2, 1 un 0 cm. Mazāka starpība nozīmē tuvāku minējumu. Nulle nozīmē sakritību ar noapaļoto mērījumu. Tikai pēc starpības nevar pateikt, kurš skaitlis bija lielāks.',
			improve:
				'Apskati, cik garš ir 1 cm. Izvēlies vēl trīs priekšmetus un atkārto uz papīra. Salīdzini lielāko starpību abos mēģinājumos. Kā priekšmetu izvēle varēja ietekmēt rezultātu?'
		},
		ru: {
			title: 'Какой длины мой карандаш?',
			description:
				'7–9 лет · 15 мин. Оцени длину трёх предметов и проверь линейкой, насколько точным был прогноз.',
			options: { labelA: 'Оценка', labelB: 'Измерение', chart: 'gap' },
			body: 'Приготовь линейку с сантиметровыми делениями, бумагу и три предмета короче линейки, например ластик, карандаш и закладку. Пронумеруй их от 1 до 3.',
			predict:
				'Длину какого предмета легче угадать без линейки? Запиши почему. Оцени длину каждого в целых сантиметрах.',
			fair: [
				'Как получить сопоставимые измерения?',
				[
					'Каждый раз начинать с другой отметки',
					'Совместить один конец с нулём и посмотреть на другой',
					'Исправить оценку после измерения'
				],
				1
			],
			method:
				'Сначала запиши все оценки. Положи каждый предмет вдоль линейки от нулевой отметки. Округли длину до ближайшего целого сантиметра и запиши рядом с номером.',
			measure:
				'В A1, A2 и A3 введи оценки. В B1, B2 и B3 введи измерения в том же порядке. У какой пары самая маленькая разница? Поставь полоски рядом. Где оценка оказалась завышенной?',
			evidence: [
				'Оценки равны 6, 12 и 9 см. Измерения равны 8, 11 и 9 см. Какая оценка самая точная?',
				['Первая', 'Вторая', 'Третья'],
				2
			],
			explain:
				'Разницы равны 2, 1 и 0 см. Чем меньше разница, тем ближе оценка. Ноль означает совпадение с округлённым измерением. По одной разнице нельзя узнать, какое число было больше.',
			improve:
				'Посмотри, как выглядит 1 см. Выбери ещё три предмета и повтори опыт на бумаге. Сравни самые большие разницы в двух опытах. Как выбор предметов мог повлиять на результат?'
		},
		en: {
			title: 'How long is my pencil?',
			description:
				'Ages 7–9 · 15 min. Estimate three lengths and use a ruler to see how close your predictions were.',
			options: { labelA: 'Estimate', labelB: 'Measurement', chart: 'gap' },
			body: 'Find a centimetre ruler, paper and three objects shorter than the ruler, such as an eraser, a pencil and a bookmark. Number them 1 to 3.',
			predict:
				'Which length can you estimate most closely without a ruler? Write down why and estimate each length in whole centimetres.',
			fair: [
				'How can you make the measurements comparable?',
				[
					'Start at a different mark each time',
					'Line up one end with zero and read the other end',
					'Change each estimate after measuring'
				],
				1
			],
			method:
				'Finish all your estimates first. Lay each object along the ruler from the zero mark. Read the length to the nearest whole centimetre and write it next to the object number.',
			measure:
				'Enter your estimates in A1, A2 and A3. Enter the measurements in B1, B2 and B3 in the same order. Which pair has the smallest difference? View the bars side by side. Were any estimates too high?',
			evidence: [
				'Estimates are 6, 12 and 9 cm. Measurements are 8, 11 and 9 cm. Which estimate comes closest?',
				['The first', 'The second', 'The third'],
				2
			],
			explain:
				'The differences are 2, 1 and 0 cm. A smaller difference means a closer estimate. Zero means the estimate matches the rounded measurement. The difference alone cannot tell you which number was larger.',
			improve:
				'Look at the length of 1 cm. Try three more objects on paper. Compare the largest difference in each set. How might the choice of objects affect the result?'
		}
	},
	'10-12': {
		lv: {
			title: 'Skaitļa meklēšanas sacensības',
			description:
				'10–12 gadi · 20 min. Salīdzini secīgo un bināro meklēšanu, skaitot pārbaudes vieniem un tiem pašiem skaitļiem.',
			options: { labelA: 'Secīgā meklēšana', labelB: 'Binārā meklēšana', chart: 'bars' },
			body: 'Uz papīra uzraksti skaitļus no 1 līdz 15 augošā secībā. Viena pārbaude pasaka, vai izvēlētais skaitlis ir mazāks, lielāks vai vienāds ar mērķi. Ieskaiti arī pēdējo pārbaudi.',
			predict:
				'Meklēsim 1, 8 un 14 tieši šādā secībā. Vai meklēšana no vidus vienmēr prasīs mazāk pārbaužu? Pamato minējumu.',
			fair: [
				'Kā godīgi salīdzināt abas metodes?',
				[
					'A meklē tikai 1, B tikai 14',
					'B neieskaita pēdējo pārbaudi',
					'Abas meklē tos pašus skaitļus un skaita vienādi'
				],
				2
			],
			method:
				'A katru reizi sāc ar 1 un virzies pa vienam līdz mērķim. B sāc ar visu rindu un pārbaudi vidējo skaitli. Ja tas ir par mazu, atstāj tikai lielākos. Ja par lielu, atstāj tikai mazākos. Atkārto ar atlikušās rindas vidu līdz sakritībai.',
			measure:
				'Katram mērķim pieraksti visus pārbaudītos skaitļus. A un B rindā ievadi pārbaužu skaitu mērķiem 1, 8 un 14. Salīdzini vidējos un lielākos skaitus. Kurā pārī uzvar A?',
			evidence: [
				'Mērķis ir 6. B pārbauda 8, 4, 6. A pārbauda skaitļus no 1 līdz 6. Cik pārbaudes ietaupa B?',
				['3', '2', '6'],
				0
			],
			explain:
				'A vajag sešas pārbaudes, B tikai trīs. Sakārtotā rindā pēc neveiksmīgas vidus pārbaudes paliek ne vairāk kā puse kandidātu. Mērķim 1 gan A uzvar uzreiz. Starpības lielums vien neparāda uzvarētāju.',
			improve:
				'Uz papīra pārbaudi visus 15 mērķus. Atrodi lielāko pārbaužu skaitu katrai metodei. Vai B kādreiz vajag vairāk par četrām? Paskaidro, kas mainītos nesakārtotā rindā.'
		},
		ru: {
			title: 'Гонки поиска чисел',
			description:
				'10–12 лет · 20 мин. Сравни последовательный и двоичный поиск по числу проверок для одних и тех же целей.',
			options: { labelA: 'Последовательный поиск', labelB: 'Двоичный поиск', chart: 'bars' },
			body: 'Напиши на бумаге числа от 1 до 15 по возрастанию. Одна проверка сообщает, меньше выбранное число цели, больше или равно ей. Считай и последнюю проверку.',
			predict:
				'Будем искать 1, 8 и 14 в этом порядке. Всегда ли поиск с середины потребует меньше проверок? Объясни прогноз.',
			fair: [
				'Как честно сравнить методы?',
				[
					'A ищет только 1, B только 14',
					'У B пропустить последнюю проверку',
					'Искать одни и те же числа и считать одинаково'
				],
				2
			],
			method:
				'В A каждый раз начинай с 1 и иди по одному до цели. В B начни со всего ряда и проверь среднее по порядку число. Если оно мало, оставь только большие числа. Если велико, оставь только меньшие. Повторяй с серединой оставшегося ряда до совпадения.',
			measure:
				'Запиши путь поиска для каждой цели. В строки A и B введи число проверок для 1, 8 и 14. Сравни средние и самые большие значения. В какой паре побеждает A?',
			evidence: [
				'Цель равна 6. B проверяет 8, 4, 6. A проверяет числа с 1 до 6. Сколько проверок экономит B?',
				['3', '2', '6'],
				0
			],
			explain:
				'A нужно шесть проверок, B всего три. В упорядоченном ряду после неудачной проверки середины остаётся не больше половины кандидатов. Но при поиске 1 метод A выигрывает сразу. Одна лишь величина разницы не показывает победителя.',
			improve:
				'Проверь на бумаге все 15 целей. Найди наибольшее число проверок для каждого метода. Бывает ли у B больше четырёх? Объясни, что изменится, если перемешать числа.'
		},
		en: {
			title: 'The number search race',
			description:
				'Ages 10–12 · 20 min. Compare linear and binary search by counting checks for the same targets.',
			options: { labelA: 'Linear search', labelB: 'Binary search', chart: 'bars' },
			body: 'Write the numbers 1 to 15 in ascending order on paper. One check tells you whether a number is below, above or equal to the target. Include the successful check.',
			predict:
				'We will look for 1, 8 and 14 in that order. Will starting in the middle always take fewer checks? Give a reason.',
			fair: [
				'What makes this a fair comparison?',
				[
					'A looks only for 1 and B only for 14',
					'Skip the successful check for B',
					'Use the same targets and counting rule for both'
				],
				2
			],
			method:
				'For A, start at 1 each time and move up one number at a time until you find the target. For B, start with the whole list and check the middle number. If too low, keep only larger numbers. If too high, keep only smaller numbers. Check the middle of what remains and repeat until you match.',
			measure:
				'Write down each search path. Enter the number of checks in rows A and B for targets 1, 8 and 14 in order. Compare the means and the largest counts. Which pair does A win?',
			evidence: [
				'The target is 6. B checks 8, 4, 6. A checks 1 through 6. How many checks does B save?',
				['3', '2', '6'],
				0
			],
			explain:
				'A needs six checks and B needs three. In a sorted list a missed middle check leaves at most half the candidates. Yet A wins immediately for target 1. The size of a difference alone cannot tell you the winner.',
			improve:
				'Test all 15 targets on paper. Find the largest check count for each method. Does B ever need more than four? Explain what would change if the numbers were shuffled.'
		}
	}
};
