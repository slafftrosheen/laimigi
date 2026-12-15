import type { AgeBand, Locale } from '#lib/types';
import type { Investigation } from './stem';

export const experiments: Record<AgeBand, Record<Locale, Investigation>> = {
	'4-6': {
		lv: {
			title: 'Kā noturēt torni?',
			description: '4–6 gadi · 10 min. Uzbūvē divus torņus un salīdzini, cik kluču paliek stāvam.',
			body: 'Kopā ar pieaugušo uz grīdas atrodi līdzenu vietu. Sagatavo sešus vienādus lielus, vieglus taisnstūra klučus. Parādi kluča plato un šauro skaldni.',
			predict:
				'Torņa A kluči gulēs uz platās skaldnes. Tornī B tie stāvēs uz šaurās. Kurā tornī varēsi salikt vairāk kluču? Parādi savu minējumu ar pirkstiem.',
			fair: [
				'Ko darīsim abās reizēs vienādi?',
				['Mainīsim grīdu', 'Izmantosim tos pašus klučus'],
				1
			],
			method:
				'Liec A klučus citu uz cita pa vidu. Pēc katra kluča atlaid rokas un skaiti līdz trīs. Apstājies, ja tornis krīt vai salikti visi seši. Atceries pēdējo skaitu, kad tornis stāvēja.',
			measure:
				'Ievadi A skaitu. Pārbūvē torni B uz šaurajām skaldnēm un skaiti tāpat. Ievadi B skaitu. Kurš stabiņš diagrammā ir garāks? Vai tie ir vienādi?',
			evidence: [
				'Piemērā A noturējās pieci kluči, B tikai divi. Kurā tornī palika vairāk kluču?',
				['A', 'B', 'Vienādi'],
				0
			],
			explain:
				'Pieci ir vairāk nekā divi. Uz platākas pamatnes klucim parasti ir grūtāk apgāzties. Arī tas, cik taisni kluči salikti, var mainīt rezultātu. Kā gāja tev?',
			improve:
				'Atstāj B augšējos klučus tāpat, bet apakšējo pagriez uz platās skaldnes. Uzbūvē vēlreiz. Salīdzini jauno skaitu ar B un pastāsti, ko pamanīji.'
		},
		ru: {
			title: 'Как удержать башню?',
			description: '4–6 лет · 10 мин. Построй две башни и сравни, сколько брусков удержится.',
			body: 'Вместе со взрослым найди ровное место на полу. Возьми шесть одинаковых больших лёгких прямоугольных брусков. Покажи широкую и узкую грани.',
			predict:
				'В башне A бруски лежат на широкой грани. В башне B они стоят на узкой. В какой башне поместится больше брусков? Покажи свой прогноз на пальцах.',
			fair: ['Что сделаем одинаково в обоих опытах?', ['Поменяем пол', 'Возьмём те же бруски'], 1],
			method:
				'Клади бруски башни A друг на друга точно по центру. После каждого убери руки и считай до трёх. Остановись, если башня упала или все шесть на месте. Запомни последнее число, при котором башня стояла.',
			measure:
				'Введи число для A. Построй башню B на узких гранях и считай так же. Введи число для B. Какая полоска длиннее? Может, они равны?',
			evidence: [
				'В примере в башне A удержалось пять брусков, а в B два. Где удержалось больше?',
				['A', 'B', 'Поровну'],
				0
			],
			explain:
				'Пять больше двух. На широком основании брусок обычно труднее опрокинуть. Важно и то, насколько ровно стоят бруски. Что получилось у тебя?',
			improve:
				'В башне B положи на широкую грань только нижний брусок. Построй башню снова. Сравни новое число с результатом B и расскажи, что изменилось.'
		},
		en: {
			title: 'Can you keep the tower standing?',
			description: 'Ages 4–6 · 10 min. Build two towers and compare how many blocks stay up.',
			body: 'With a grown-up, find a level spot on the floor. Gather six identical large, light rectangular blocks. Point to a wide face and a narrow face.',
			predict:
				'For A, each block rests on a wide face. For B, each stands on a narrow face. Which tower might hold more blocks? Show your guess on your fingers.',
			fair: [
				'What will we do the same way both times?',
				['Change the floor', 'Use the same blocks'],
				1
			],
			method:
				'Stack the blocks for A one at a time, centred on each other. Let go after each block and count to three. Stop if the tower falls or you reach six. Remember the last number that stayed up.',
			measure:
				'Enter the count for A. Rebuild on the narrow faces for B and count the same way. Enter the count for B. Which bar is longer? Are they equal?',
			evidence: [
				'In one example five blocks stayed up in A and two in B. Which held more?',
				['A', 'B', 'They tied'],
				0
			],
			explain:
				'Five is more than two. A wider base usually makes a block harder to tip. How neatly you stack the blocks can matter too. What happened in your test?',
			improve:
				'Rebuild B with only the bottom block turned onto its wide face. Compare the new count with B. Tell your grown-up what changed.'
		}
	},
	'7-9': {
		lv: {
			title: 'Ēnu teātra milzis',
			description:
				'7–9 gadi · 15 min. Maini figūras attālumu līdz lukturītim un mēri ēnas augstumu centimetros.',
			body: 'Uz galda nostiprini baltu ekrānu. Novieto nelielu LED lukturīti 60 cm no tā, vērstu pret ekrānu. Nespīdini acīs. Sagatavo 5 cm augstu necaurspīdīga kartona figūru uz pamatnes, lineālu un līmlenti.',
			predict:
				'Atzīmē A 20 cm un B 40 cm no lukturīša ekrāna virzienā. Kurā vietā figūras ēna būs augstāka? Uzzīmē savu minējumu.',
			fair: [
				'Kā pārbaudīsi tikai figūras novietojumu?',
				['Mainīšu arī figūras izmēru', 'Pārvietošu ekrānu', 'Lukturītis un ekrāns paliks vietā'],
				2
			],
			method:
				'Novieto figūru stāvus pie A gaismas kūļa vidū. Izmēri ēnas augstumu no apakšas līdz augšai. Izplūdušai malai vienmēr izvēlies joslas vidu. Atkārto pie B.',
			measure:
				'Trīs reizes pēc kārtas izmēri A un B, katru reizi figūru novietojot no jauna. Ievadi augstumus centimetros. Salīdzini mazāko A un lielāko B vērtību.',
			evidence: [
				'Piemērā A augstumi ir 15, 14 un 15 cm, B augstumi 8, 7 un 8 cm. Par cik mazākais A pārsniedz lielāko B?',
				['6 cm', '7 cm', '8 cm'],
				0
			],
			explain:
				'14 − 8 = 6 cm. Gaisma no neliela avota izplatās dažādos virzienos. Tuvāk lukturītim figūra aizsedz lielāku ekrāna daļu. Vai tavi dati rāda to pašu?',
			improve:
				'Izvēlies vietu starp A un B, lai ēna būtu 10 cm augsta. Izmēri to. Kurā virzienā pārvietosi figūru, ja ēna ir pārāk maza? Pārbaudi.'
		},
		ru: {
			title: 'Великан в театре теней',
			description:
				'7–9 лет · 15 мин. Меняй расстояние от фигурки до фонарика и измеряй высоту тени в сантиметрах.',
			body: 'Закрепи белый экран на столе. Поставь маленький светодиодный фонарик в 60 см от него и направь на экран. Не свети в глаза. Нужны фигурка высотой 5 см из непрозрачного картона на подставке, линейка и клейкая лента.',
			predict:
				'Отметь A в 20 см и B в 40 см от фонарика в сторону экрана. Где тень будет выше? Нарисуй свой прогноз.',
			fair: [
				'Как проверить только влияние положения фигурки?',
				['Изменить ещё и размер фигурки', 'Передвинуть экран', 'Оставить фонарик и экран на месте'],
				2
			],
			method:
				'Поставь фигурку вертикально в центре луча на отметке A. Измерь высоту тени снизу доверху. Если край размыт, всегда бери середину размытой полосы. Повтори на отметке B.',
			measure:
				'Трижды измерь A и B по очереди, каждый раз заново устанавливая фигурку. Введи высоты в сантиметрах. Сравни наименьшее значение A с наибольшим B.',
			evidence: [
				'В примере высоты A равны 15, 14 и 15 см, B — 8, 7 и 8 см. На сколько минимум A больше максимума B?',
				['6 см', '7 см', '8 см'],
				0
			],
			explain:
				'14 − 8 = 6 см. Свет от маленького источника расходится в разные стороны. Рядом с фонариком фигурка закрывает большую часть экрана. Согласуются ли твои данные с этим?',
			improve:
				'Выбери место между A и B, чтобы высота тени была 10 см. Измерь её. Куда передвинуть фигурку, если тень слишком маленькая? Проверь.'
		},
		en: {
			title: 'A giant in the shadow theatre',
			description:
				'Ages 7–9 · 15 min. Move a figure relative to a torch and measure shadow height in centimetres.',
			body: 'Stand a white screen on a table. Aim a small LED torch at it from 60 cm away. Keep the beam away from eyes. Find an opaque cardboard figure 5 cm tall on a stand, a ruler and tape.',
			predict:
				'Mark A at 20 cm and B at 40 cm from the torch towards the screen. Where will the shadow be taller? Draw your prediction.',
			fair: [
				'How can you test only the position of the figure?',
				['Change its size too', 'Move the screen', 'Keep the torch and screen fixed'],
				2
			],
			method:
				'Stand the figure upright at A in the middle of the beam. Measure the shadow from bottom to top. If the edge is fuzzy, always use the middle of the fuzzy strip. Repeat at B.',
			measure:
				'Measure A then B three times, setting the figure up again each time. Enter heights in centimetres. Compare the smallest A with the largest B.',
			evidence: [
				'Example heights for A are 15, 14 and 15 cm. For B they are 8, 7 and 8 cm. How much taller is the shortest A than the tallest B?',
				['6 cm', '7 cm', '8 cm'],
				0
			],
			explain:
				'14 − 8 = 6 cm. Light spreads out from a small source. Near the torch the figure blocks a larger part of the screen. Did your measurements follow the same pattern?',
			improve:
				'Choose a position between A and B to make a shadow 10 cm tall. Measure it. Which way should you move the figure if the shadow is too small? Test your idea.'
		}
	},
	'10-12': {
		lv: {
			title: 'Papīra rotora lidojums',
			description:
				'10–12 gadi · 25 min. Pārbaudi, kā spārnu locījums maina krišanas laiku. Meklē lēnu un vienmērīgu nolaišanos.',
			body: 'Vajag papīru, lineālu, šķēres un hronometru. Kopā ar pieaugušo izgriez 6 × 18 cm sloksni. No īsās malas vidus iegriez gareniski 9 cm, lai iegūtu divus spārnus. Apakšējo malu divreiz atloki par 1 cm.',
			predict:
				'A variantā abus spārnus atloki pretējos virzienos taisnā leņķī pret korpusu. B variantā pacel tos līdz pusei atpakaļ. Kurš variants ilgāk turēsies gaisā? Kāpēc?',
			fair: [
				'Ko darīt, lai salīdzinātu spārnu leņķus?',
				[
					'B laist no lielāka augstuma',
					'Lietot to pašu rotoru, augstumu un laika mērītāju',
					'A piešķirt sākuma grūdienu'
				],
				1
			],
			method:
				'Stāvi uz grīdas telpā bez caurvēja. Atzīmē 1,4 m augstumu. Turi rotoru aiz korpusa ar apakšmalu pie atzīmes. Atlaid bez grūdiena. Partneris mēra sekundes no atlaišanas līdz pirmajam pieskārienam grīdai.',
			measure:
				'Maini variantus secībā A, B, A, B, A, B. Ievadi laikus sekundēs. Aprēķini katra varianta vidējo laiku un izkliedes amplitūdu (ilgākais mīnus īsākais). Salīdzini ar diagrammu.',
			evidence: [
				'Piemērs sekundēs. A — 1,2, 1,0 un 1,1. B — 0,7, 0,9 un 0,8. Par cik A vidējais laiks ir ilgāks?',
				['0,1 s', '0,3 s', '0,5 s'],
				1
			],
			explain:
				'A vidēji lido 1,1 s, B — 0,8 s. Starpība ir 0,3 s. Abām grupām amplitūda ir 0,2 s. Spārnu leņķis var mainīt gaisa pretestību un griešanos. Arī cilvēka reakcijas laiks ietekmē mērījumu.',
			improve:
				'Izvēlies starpleņķi un veic vēl trīs izmēģinājumus. Vai vidējais laiks ir lielāks, bet amplitūda nav lielāka? Ja atšķirība ir maza, paskaidro, kā ar papildu mērījumiem pārbaudīsi secinājumu.'
		},
		ru: {
			title: 'Полёт бумажной вертушки',
			description:
				'10–12 лет · 25 мин. Проверь, как угол лопастей меняет время падения. Добейся медленного и стабильного спуска.',
			body: 'Нужны бумага, линейка, ножницы и секундомер. Вместе со взрослым вырежи полоску 6 × 18 см. От середины короткой стороны сделай продольный разрез на 9 см, чтобы получились две лопасти. Нижний край дважды подогни на 1 см.',
			predict:
				'В варианте A отогни лопасти в противоположные стороны под прямым углом к корпусу. В варианте B подними их на половину пути обратно. Какой вариант дольше продержится в воздухе? Почему?',
			fair: [
				'Как сравнить углы лопастей?',
				[
					'Запускать B с большей высоты',
					'Сохранить вертушку, высоту и того, кто измеряет время',
					'Подтолкнуть A при запуске'
				],
				1
			],
			method:
				'Стой на полу в комнате без сквозняков. Отметь высоту 1,4 м. Держи вертушку за корпус нижним краем у отметки. Отпусти без толчка. Напарник измеряет секунды от отпускания до первого касания пола.',
			measure:
				'Чередуй варианты A, B, A, B, A, B. Введи время в секундах. Для каждого варианта вычисли среднее и размах (максимум минус минимум). Сравни с диаграммой.',
			evidence: [
				'Пример в секундах. A — 1,2, 1,0 и 1,1. B — 0,7, 0,9 и 0,8. На сколько среднее время A больше?',
				['0,1 с', '0,3 с', '0,5 с'],
				1
			],
			explain:
				'Среднее A равно 1,1 с, B — 0,8 с. Разница 0,3 с. Размах в обеих группах 0,2 с. Угол лопастей может влиять на сопротивление воздуха и вращение. Время реакции человека тоже влияет на измерение.',
			improve:
				'Выбери промежуточный угол и проведи ещё три опыта. Увеличилось ли среднее без увеличения размаха? Если разница мала, объясни, как проверить вывод дополнительными измерениями.'
		},
		en: {
			title: 'Flight of the paper spinner',
			description:
				'Ages 10–12 · 25 min. Test how blade angle changes falling time. Aim for a slow, consistent descent.',
			body: 'Gather paper, a ruler, scissors and a stopwatch. With an adult, cut a 6 × 18 cm strip. Cut lengthwise from the middle of one short edge for 9 cm to make two blades. Fold the bottom edge up 1 cm twice.',
			predict:
				'For A, fold the blades in opposite directions at right angles to the body. For B, lift both blades halfway back up. Which design might stay in the air longer? Why?',
			fair: [
				'How can you compare blade angles fairly?',
				['Drop B from higher up', 'Use the same spinner, height and timekeeper', 'Give A a push'],
				1
			],
			method:
				'Stay on the floor in a room without draughts. Mark a height of 1.4 m. Hold the body with its bottom edge at the mark. Release without pushing. A partner times from release to first contact with the floor.',
			measure:
				'Alternate A, B, A, B, A, B. Enter times in seconds. Calculate each mean and range (longest minus shortest). Compare with the chart.',
			evidence: [
				'Example times in seconds. A took 1.2, 1.0 and 1.1. B took 0.7, 0.9 and 0.8. How much longer was the mean for A?',
				['0.1 s', '0.3 s', '0.5 s'],
				1
			],
			explain:
				'The means are 1.1 s for A and 0.8 s for B, a difference of 0.3 s. Both ranges are 0.2 s. Blade angle can affect air resistance and rotation. Human reaction time also affects the measurements.',
			improve:
				'Choose an intermediate angle and run three more trials. Did the mean increase without increasing the range? If the difference is small, explain how extra trials could help you check your conclusion.'
		}
	}
};
