import type { AgeBand, Locale } from '#lib/types';
import type { Investigation } from './stem';

export const fieldwork: Record<AgeBand, Record<Locale, Investigation>> = {
	'4-6': {
		lv: {
			title: 'Cik garš ir zaķa ceļš?',
			description: '4–6 gadi · 10 min. Izmēri vienu ceļu ar garām un īsām papīra strēmelēm.',
			body: 'Palūdz pieaugušajam sagatavot trīs vienādi garas papīra strēmeles A un vēl trīs tādas pašas. Pārgrieziet otrās trīs uz pusēm, lai iegūtu sešas īsas strēmeles B. Nolieciet uz galda divas rotaļlietas.',
			predict:
				'Saliec trīs garās strēmeles vienā taisnā rindā. Pie katra rindas gala novieto pa rotaļlietai. Vai starp tām vajadzēs vairāk īso strēmeļu? Parādi minējumu ar pirkstiem.',
			fair: [
				'Kā izmērīt to pašu ceļu?',
				['Atstāt rotaļlietas vietā', 'Pabīdīt vienu rotaļlietu tālāk'],
				0
			],
			method:
				'Pārbaudi, vai garās strēmeles saskaras ar galiem. Neatstāj spraugas un neliec vienu virs otras. Pieskaries katrai vienu reizi un skaiti kopā ar pieaugušo.',
			measure:
				'Pie A nospied plusa pogu par katru garo strēmeli. Blakus saliec īsās strēmeles no tā paša sākuma līdz tam pašam galam. Pie B pieskaiti katru īso strēmeli. Kurš stabiņš ir garāks?',
			evidence: [
				'Citā ceļā ietilpa divas garas strēmeles. Katru pārlocīja uz pusēm un pārgrieza. Cik īso strēmeļu sanāca?',
				['Divas', 'Trīs', 'Četras'],
				2
			],
			explain:
				'No katras garās strēmeles sanāca divas īsas. Divas un vēl divas ir četras. Īso strēmeļu vajadzēja vairāk, bet ceļš nekļuva garāks.',
			improve:
				'Izveido īsāku ceļu ar divām garām strēmelēm. Cik īso vajadzēs? Pārbaudi un parādi pieaugušajam, kā abas rindas beidzas vienā vietā.'
		},
		ru: {
			title: 'Какой длины дорожка зайца?',
			description:
				'4–6 лет · 10 мин. Измерь одну дорожку длинными и короткими бумажными полосками.',
			body: 'Попроси взрослого приготовить три одинаковые длинные полоски A и ещё три такие же. Разрежьте вторую тройку пополам, чтобы получить шесть коротких полосок B. Положите на стол две игрушки.',
			predict:
				'Выложи три длинные полоски в прямую линию. Поставь по игрушке у каждого конца. Понадобится ли больше коротких полосок между ними? Покажи свой прогноз на пальцах.',
			fair: [
				'Как измерить ту же дорожку?',
				['Оставить игрушки на месте', 'Отодвинуть одну игрушку дальше'],
				0
			],
			method:
				'Проверь, что концы длинных полосок соприкасаются. Не оставляй промежутков и не клади полоски друг на друга. Коснись каждой один раз и посчитай вместе со взрослым.',
			measure:
				'Нажми плюс у A за каждую длинную полоску. Рядом выложи короткие от того же начала до того же конца. Нажми плюс у B за каждую короткую. Какая полоска на диаграмме длиннее?',
			evidence: [
				'На другой дорожке поместились две длинные полоски. Каждую сложили пополам и разрезали по сгибу. Сколько коротких получилось?',
				['Две', 'Три', 'Четыре'],
				2
			],
			explain:
				'Из каждой длинной полоски получилось две короткие. Две и ещё две — четыре. Коротких полосок нужно больше, а длина дорожки остаётся прежней.',
			improve:
				'Сделай дорожку покороче из двух длинных полосок. Сколько коротких понадобится? Проверь и покажи взрослому, как оба ряда заканчиваются в одном месте.'
		},
		en: {
			title: 'How long is the rabbit trail?',
			description: 'Ages 4–6 · 10 min. Measure one trail with long and short paper strips.',
			body: 'Ask a grown-up to prepare three matching long paper strips A and three more just like them. Cut the second set in half to make six short strips B. Find two toys for the ends of the trail.',
			predict:
				'Lay three long strips in a straight line. Put a toy at each end. Will you need more short strips to reach between the toys? Show your guess on your fingers.',
			fair: [
				'How can we measure the same trail?',
				['Keep the toys in place', 'Move one toy farther away'],
				0
			],
			method:
				'Check that the long strips meet end to end. Leave no gaps or overlaps. Touch each strip once as you count with a grown-up.',
			measure:
				'Tap plus in A for each long strip. Lay the short strips alongside from the same start to the same end. Tap plus in B for each short strip. Which bar is longer?',
			evidence: [
				'Another trail used two long strips. Each was folded in half and cut along the fold. How many short strips did that make?',
				['Two', 'Three', 'Four'],
				2
			],
			explain:
				'Each long strip made two short ones. Two and two make four. We needed more short strips, but the trail stayed the same length.',
			improve:
				'Make a shorter trail using two long strips. How many short strips will fit? Check and show a grown-up how the two rows end at the same place.'
		}
	},
	'7-9': {
		lv: {
			title: 'Svārsta pieci vēzieni',
			description:
				'7–9 gadi · 20 min. Izmēri, kā svārsta garums ietekmē piecu pilnu svārstību laiku.',
			body: 'Kopā ar pieaugušo piestiprini nelielu, cieši saburzītu papīra bumbiņu pie auklas ar līmlenti. Ar lineālu atzīmē 15 cm (A) un 30 cm (B) no bumbiņas centra. Atbrīvo vietu virs galda.',
			predict:
				'Pieaugušais turēs auklu nekustīgi pie A vai B. Kurā gadījumā piecas svārstības aizņems vairāk laika? Parādi ar roku, kā svārsts kustēsies.',
			fair: [
				'Ko vajag mainīt šajā izmēģinājumā?',
				[
					'Gan auklas garumu, gan bumbiņu',
					'Tikai attālumu no turēšanas vietas līdz bumbiņas centram',
					'Svārstību skaitu'
				],
				1
			],
			method:
				'Sāc ar A. Atvirzi bumbiņu mazliet sānis un atlaid bez grūdiena. Sāc mērīt laiku atlaišanas brīdī. Viena pilna svārstība beidzas, kad bumbiņa atgriežas sākuma pusē līdz galam. Apturi taimeri piektajā atgriešanās reizē.',
			measure:
				'Viens skaita, otrs lieto taimeri. Veic trīs mērījumus A un trīs B. Katru reizi sāc vienā un tajā pašā nelielā leņķī. Salīdzini īsāko B laiku ar garāko A laiku.',
			evidence: [
				'Piemērs sekundēs. A — 4, 5, 4. B — 6, 6, 5. Cik reizes B piecas svārstības aizņēma vairāk par 5 sekundēm?',
				['Vienu', 'Divas', 'Trīs'],
				1
			],
			explain:
				'Divi B laiki ir 6 sekundes. Tieši 5 sekundes nav vairāk par 5. Garāks svārsts parasti svārstās lēnāk. Skaitot vai apturot taimeri, varam nedaudz kļūdīties.',
			improve:
				'Izvēlies garumu starp A un B. Vai piecas svārstības aizņems aptuveni 5 sekundes? Pārbaudi trīs reizes un salīdzini ar saglabātajiem laikiem.'
		},
		ru: {
			title: 'Пять колебаний маятника',
			description:
				'7–9 лет · 20 мин. Измерь, как длина маятника влияет на время пяти полных колебаний.',
			body: 'Вместе со взрослым прикрепи скотчем небольшой плотный бумажный шарик к шнурку. Отмерь линейкой от центра шарика 15 см (A) и 30 см (B). Сделай отметки и освободи место над столом.',
			predict:
				'Взрослый будет неподвижно держать шнурок у отметки A или B. Когда пять колебаний займут больше времени? Покажи рукой движение маятника.',
			fair: [
				'Что нужно менять в опыте?',
				[
					'Длину шнурка и шарик вместе',
					'Только расстояние от точки подвеса до центра шарика',
					'Число колебаний'
				],
				1
			],
			method:
				'Начни с A. Слегка отклони шарик в сторону и отпусти без толчка. Запусти таймер при отпускании. Одно полное колебание закончится, когда шарик вернётся в крайнее положение с начальной стороны. Останови таймер на пятом возвращении.',
			measure:
				'Один считает, другой управляет таймером. Проведи три опыта с A и три с B. Каждый раз начинай с одного и того же небольшого угла. Сравни самое короткое время B с самым длинным A.',
			evidence: [
				'Пример в секундах. A — 4, 5, 4. B — 6, 6, 5. Сколько раз в варианте B пять колебаний заняли больше 5 секунд?',
				['Один', 'Два', 'Три'],
				1
			],
			explain:
				'В двух опытах B получилось 6 секунд. Ровно 5 секунд не больше пяти. Более длинный маятник обычно качается медленнее. При подсчёте и остановке таймера можно немного ошибиться.',
			improve:
				'Выбери длину между A и B. Займут ли пять колебаний около 5 секунд? Проверь трижды и сравни с сохранёнными результатами.'
		},
		en: {
			title: 'Five swings of a pendulum',
			description:
				'Ages 7–9 · 20 min. Find out how pendulum length changes the time for five full swings.',
			body: 'With a grown-up, tape a small, tightly crumpled paper ball to a piece of string. Use a ruler to mark 15 cm (A) and 30 cm (B) from the centre of the ball. Clear a space over a table.',
			predict:
				'A grown-up will hold the string still at A or B. When might five swings take longer? Show the motion with your hand.',
			fair: [
				'What should change in this test?',
				[
					'Both the string length and the ball',
					'Only the distance from the support to the centre of the ball',
					'The number of swings'
				],
				1
			],
			method:
				'Start at A. Pull the ball a little to one side and let go without pushing. Start timing at release. One full swing ends when the ball returns to the far end on its starting side. Stop the timer on the fifth return.',
			measure:
				'One person counts and the other operates the timer. Try A three times and B three times. Start at the same small angle each time. Compare the shortest B time with the longest A time.',
			evidence: [
				'Example times in seconds. A took 4, 5, 4. B took 6, 6, 5. How many times did five swings of B take more than 5 seconds?',
				['Once', 'Twice', 'Three times'],
				1
			],
			explain:
				'Two B trials took 6 seconds. Exactly 5 seconds is not more than 5. A longer pendulum usually swings more slowly. Counting and reaction time can affect the measurements.',
			improve:
				'Choose a length between A and B. Will five swings take about 5 seconds? Try it three times and compare with your saved times.'
		}
	},
	'10-12': {
		lv: {
			title: 'Akmens tilpums bez lineāla',
			description:
				'10–12 gadi · 25 min. Nosaki divu neregulāras formas akmeņu tilpumu pēc izspiestā ūdens daudzuma.',
			body: 'Uz paplātes novieto caurspīdīgu plastmasas mērtrauku ar 5 ml iedaļām. Sagatavo ūdeni, dvieli un divus gludus, neporainus akmeņus A un B. Katram jāietilpst traukā un jānogrimst pilnībā. Ierīci atstāj sausumā.',
			predict:
				'Kurš akmens aizņems vairāk vietas ūdenī? Pamato savu minējumu ar formu un izmēriem. Vai ar garāko malu vien pietiek, lai noteiktu tilpumu?',
			fair: [
				'Kā salīdzināsi akmeņu tilpumu?',
				[
					'Abus pilnībā iegremdēšu pa vienam un katrreiz nolasīšu sākuma un beigu līmeni',
					'Vienu akmeni iegremdēšu tikai līdz pusei',
					'Salīdzināšu tikai beigu līmeņus, nezinot sākuma līmeņus'
				],
				0
			],
			method:
				'Ielej ūdeni līdz iedaļai, atstājot vietu akmenim. Nolasi līmeni acu augstumā pie ūdens virsmas izliekuma zemākā punkta. Uzmanīgi ieliec A, izņem pirkstus un pagaidi, līdz pazūd burbuļi. Nolasi jauno līmeni. Ja ūdens izšļakstās, sāc no jauna.',
			measure:
				'No beigu rādījuma atņem sākuma rādījumu. Ievadi tikai starpību mililitros. Izņem akmeni un atjauno sākuma līmeni. Pārmaiņus izmēri A un B trīs reizes katru. Salīdzini vidējos tilpumus un amplitūdas.',
			evidence: [
				'Piemērā ūdens līmenis ar A pieaug no 150 līdz 185 ml, ar B no 150 līdz 200 ml. Par cik B tilpums pārsniedz A tilpumu?',
				['5 ml', '35 ml', '15 ml'],
				2
			],
			explain:
				'A izspieda 35 ml, B izspieda 50 ml. Starpība ir 15 ml. Pilnībā iegremdēta akmens tilpums ir vienāds ar izspiestā ūdens tilpumu. Viens mililitrs ir viens kubikcentimetrs. Iedaļu lielums ierobežo mērījuma precizitāti.',
			improve:
				'Izvēlies akmeni, kura rādījumi atšķīrās visvairāk. Maini vienu lietu, piemēram, nostiprini trauku uz līdzenas virsmas. Izmēri vēl trīs reizes. Vai amplitūda kļuva mazāka? Ko vēl nevar secināt par precizitāti?'
		},
		ru: {
			title: 'Объём камня без линейки',
			description:
				'10–12 лет · 25 мин. Определи объём двух камней неправильной формы по вытесненной воде.',
			body: 'Поставь на поднос прозрачную пластиковую мерную ёмкость с делениями по 5 мл. Приготовь воду, полотенце и два гладких непористых камня A и B. Каждый должен помещаться в ёмкость и полностью тонуть. Держи устройство вдали от воды.',
			predict:
				'Какой камень займёт больше места в воде? Объясни прогноз с помощью формы и размеров. Достаточно ли знать только длину самой длинной стороны?',
			fair: [
				'Как сравнить объёмы камней?',
				[
					'Полностью погружать по одному и каждый раз измерять начальный и конечный уровни',
					'Погрузить один камень наполовину',
					'Сравнить только конечные уровни, не зная начальных'
				],
				0
			],
			method:
				'Налей воду до отметки, оставив место для камня. На уровне глаз считай показание по нижнему краю изгиба поверхности воды. Осторожно опусти A, убери пальцы и дождись исчезновения пузырьков. Запиши новый уровень. Если вода выплеснулась, начни заново.',
			measure:
				'Вычти начальное показание из конечного. Вводи только разницу в миллилитрах. Достань камень и восстанови начальный уровень. Чередуй A и B, измерив каждый трижды. Сравни средние объёмы и размахи.',
			evidence: [
				'В примере уровень с A вырос со 150 до 185 мл, с B со 150 до 200 мл. На сколько объём B больше объёма A?',
				['5 мл', '35 мл', '15 мл'],
				2
			],
			explain:
				'Камень A вытеснил 35 мл, B вытеснил 50 мл. Разница 15 мл. Объём полностью погружённого камня равен объёму вытесненной воды. Один миллилитр равен одному кубическому сантиметру. Цена деления ограничивает точность измерения.',
			improve:
				'Выбери камень с наибольшим размахом. Измени одно условие, например закрепи ёмкость на ровной поверхности. Измерь ещё три раза. Стал ли размах меньше? Чего это ещё не говорит о точности результата?'
		},
		en: {
			title: 'A stone’s volume without a ruler',
			description:
				'Ages 10–12 · 25 min. Find the volume of two irregular stones by measuring the water they displace.',
			body: 'Set a clear plastic measuring jug marked every 5 ml on a tray. Gather water, a towel and two smooth, nonporous stones A and B. Each must fit and sink fully in the jug. Keep your device away from water.',
			predict:
				'Which stone will take up more space in the water? Explain your prediction using shape and size. Is knowing only the longest side enough?',
			fair: [
				'How can you compare the volumes?',
				[
					'Submerge one stone at a time and read the starting and final levels each time',
					'Submerge one stone only halfway',
					'Compare final levels without knowing starting levels'
				],
				0
			],
			method:
				'Fill to a mark, leaving room for the stone. Read at eye level at the bottom of the curve in the water surface. Gently lower A in, remove your fingers and wait for bubbles to clear. Read the new level. If any water splashes out, start again.',
			measure:
				'Subtract the starting reading from the final reading. Enter only the difference in millilitres. Remove the stone and restore the starting level. Alternate A and B for three trials each. Compare the mean volumes and the ranges.',
			evidence: [
				'In one example A raises the reading from 150 to 185 ml. B raises it from 150 to 200 ml. How much greater is the volume of B?',
				['5 ml', '35 ml', '15 ml'],
				2
			],
			explain:
				'A displaced 35 ml and B displaced 50 ml. The difference is 15 ml. A fully submerged stone displaces its own volume of water. One millilitre equals one cubic centimetre. The spacing of the marks limits the precision of your reading.',
			improve:
				'Pick the stone with the larger range. Change one thing, such as securing the jug on a level surface. Measure three more times. Did the range shrink? What does that still leave uncertain about accuracy?'
		}
	}
};
