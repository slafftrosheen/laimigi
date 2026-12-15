import type { AgeBand, Locale, TrialOptions } from '#lib/types';
import type { Investigation } from './stem';
type BalanceStudy = Investigation & { options: TrialOptions };
export const balanceStudies: Record<AgeBand, Record<Locale, BalanceStudy>> = {
	'4-6': {
		lv: {
			title: 'Lācēnu šūpoles',
			description:
				'4–6 gadi · 10 min. Palīdzi diviem lācēniem līdzsvarot šūpoles, skaitot vienādus atsvarus.',
			options: { labelA: 'Kreisā puse', labelB: 'Labā puse', chart: 'bars' },
			body: 'Kopā ar pieaugušo atver sviras svarus mērījumu solī. Iztēlojies, ka katrs klucītis ir viens lācēna dārgums. Visi klucīši sver vienādi.',
			predict:
				'A pusē liksim divus klucīšus, B pusē trīs. Parādi ar rokām, kura puse nosvērsies uz leju.',
			fair: [
				'Ko izmantot, lai salīdzinātu klucīšu skaitu?',
				['Vienādus klucīšus vienādā attālumā no centra', 'Vienā pusē smagākus klucīšus'],
				0
			],
			method:
				'Parādi divus pirkstus vienā rokā un trīs otrā. Atrodi skaitļus 2 un 3 uz svariem. Katra poga uzreiz izvēlas visu klucīšu skaitu.',
			measure:
				'Izvēlies A pusē 2 un B pusē 3. Kurš stabiņš ir garāks? Tagad maini tikai A. Atrodi skaitu, pie kura šūpoles ir taisni.',
			evidence: [
				'A pusē ir četri klucīši, B pusē divi. Cik klucīšu vēl vajag B pusē līdzsvaram?',
				['Vienu', 'Divus'],
				1
			],
			explain:
				'Divi un vēl divi ir četri. Ja klucīši ir vienādi un abas puses ir vienādā attālumā no centra, vienāds skaits dod līdzsvaru.',
			improve:
				'Atrodi citu pāri, kas dod līdzsvaru. Samazini vienu skaitu par vienu. Kas mainījās? Atjauno līdzsvaru, mainot tikai otru pusi.'
		},
		ru: {
			title: 'Качели для медвежат',
			description:
				'4–6 лет · 10 мин. Посчитай одинаковые грузы и помоги двум медвежатам уравновесить качели.',
			options: { labelA: 'Слева', labelB: 'Справа', chart: 'bars' },
			body: 'На шаге измерений открой рычажные весы вместе со взрослым. Представь, что каждый брусок — сокровище медвежонка. Все бруски весят одинаково.',
			predict:
				'На сторону A положим два бруска, на сторону B три. Покажи руками, какая сторона опустится.',
			fair: [
				'Как сравнить число брусков?',
				[
					'Взять одинаковые бруски и поставить их на равном расстоянии от центра',
					'С одной стороны взять бруски тяжелее'
				],
				0
			],
			method:
				'Покажи два пальца на одной руке и три на другой. Найди на весах числа 2 и 3. Каждая кнопка сразу задаёт всё количество брусков.',
			measure:
				'Выбери 2 для A и 3 для B. Какая полоска длиннее? Меняй только A. Найди число, при котором качели стоят ровно.',
			evidence: [
				'У A четыре бруска, у B два. Сколько ещё брусков нужно добавить к B для равновесия?',
				['Один', 'Два'],
				1
			],
			explain:
				'Два и ещё два дают четыре. Когда одинаковые бруски стоят на равном расстоянии от центра, равное количество даёт равновесие.',
			improve:
				'Найди другую пару для равновесия. Уменьши одно число на один. Что изменилось? Верни равновесие, меняя только другую сторону.'
		},
		en: {
			title: 'A seesaw for two cubs',
			description:
				'Ages 4–6 · 10 min. Help two bear cubs balance a seesaw by counting equal weights.',
			options: { labelA: 'Left side', labelB: 'Right side', chart: 'bars' },
			body: 'Open the balance beam with a grown-up at the measuring step. Imagine each block is a treasure for a bear cub. Every block weighs the same.',
			predict:
				'We will put two blocks on A and three on B. Show with your hands which side you think will go down.',
			fair: [
				'How can we compare the numbers of blocks?',
				['Use equal blocks at equal distances from the centre', 'Use heavier blocks on one side'],
				0
			],
			method:
				'Show two fingers on one hand and three on the other. Find 2 and 3 on the beam controls. Each button sets the whole number of blocks on that side.',
			measure:
				'Choose 2 on A and 3 on B. Which bar is longer? Now change only A. Find the number that makes the seesaw level.',
			evidence: [
				'A has four blocks. B has two. How many more does B need to balance?',
				['One', 'Two'],
				1
			],
			explain:
				'Two and two make four. When identical blocks sit the same distance from the centre, equal counts balance the beam.',
			improve:
				'Find a different pair that balances. Reduce one count by one. What changes? Make it level again by changing only the other side.'
		}
	},
	'7-9': {
		lv: {
			title: 'Viens atsvars pret trim',
			description:
				'7–9 gadi · 15 min. Pārbaudi, kā viena atsvara attālums no centra maina līdzsvaru.',
			options: { labelA: 'Trīs atsvari', labelB: 'Viens atsvars', reach: 3, chart: 'bars' },
			body: 'Izmanto sviras svarus un papīru. Skaiti iedaļas no centra uz āru. Katrā mēģinājumā A ir kreisā puse un B ir labā puse.',
			predict:
				'Trīs atsvari atrodas vienu iedaļu pa kreisi. Vai viens tāds pats atsvars labajā pusē var tos līdzsvarot? Uzzīmē savu minējumu.',
			fair: [
				'Ko mainīsi trīs mēģinājumos?',
				['Abu pušu atsvaru skaitu', 'Tikai B attālumu no centra', 'Gan A, gan B attālumu'],
				1
			],
			method:
				'Pirmajā mēģinājumā A izvēlies trīs atsvarus 1. iedaļā un B vienu atsvaru 1. iedaļā. Nākamajā mēģinājumā nokopē iepriekšējo un maini tikai B attālumu.',
			measure:
				'Salīdzini B attālumus 1, 2 un 3 šādā secībā. Katrā mēģinājumā vispirms paredzi virzienu. Atrodi vienādos stabiņus. Kurā mēģinājumā tie sakrīt?',
			evidence: [
				'A ir divi atsvari 1. iedaļā. Kur likt vienu atsvaru B pusē, lai būtu līdzsvars?',
				['1. iedaļā', '3. iedaļā', '2. iedaļā'],
				2
			],
			explain:
				'Divi reiz viens ir tikpat, cik viens reiz divi. Viena atsvara iedarbība palielinās, to attālinot no centra. Mūsu pārbaudē līdzsvars ir tad, kad 3 × 1 = 1 × 3.',
			improve:
				'Ja A pārvietosi uz 2. iedaļu, vai ar vienu B atsvaru pietiks? Pamato uz papīra un pārbaudi trešajā mēģinājumā.'
		},
		ru: {
			title: 'Одна гиря против трёх',
			description:
				'7–9 лет · 15 мин. Проверь, как расстояние одной гири от центра влияет на равновесие.',
			options: { labelA: 'Три гири', labelB: 'Одна гиря', reach: 3, chart: 'bars' },
			body: 'Возьми бумагу и открой рычажные весы. Считай деления от центра к краю. В каждой попытке A слева, B справа.',
			predict:
				'Три гири стоят на первом делении слева. Может ли одна такая же гиря справа уравновесить их? Нарисуй свой прогноз.',
			fair: [
				'Что меняется в трёх попытках?',
				['Число гирь с обеих сторон', 'Только расстояние B от центра', 'Расстояния и A, и B'],
				1
			],
			method:
				'В первой попытке поставь три гири A на деление 1 и одну гирю B на деление 1. В следующей попытке скопируй предыдущую и измени только расстояние B.',
			measure:
				'Проверь расстояния B по порядку 1, 2 и 3. Каждый раз сначала предскажи наклон. Найди равные полоски. В какой попытке они совпали?',
			evidence: [
				'На A две гири на делении 1. На какое деление B поставить одну гирю для равновесия?',
				['1', '3', '2'],
				2
			],
			explain:
				'Дважды один равно один раз два. Чем дальше гиря от центра, тем сильнее её действие. В нашем опыте равновесие наступает при 3 × 1 = 1 × 3.',
			improve:
				'Если передвинуть A на деление 2, хватит ли одной гири на B? Обоснуй ответ на бумаге и проверь в третьей попытке.'
		},
		en: {
			title: 'One weight against three',
			description:
				'Ages 7–9 · 15 min. Test how moving one weight away from the centre affects balance.',
			options: { labelA: 'Three weights', labelB: 'One weight', reach: 3, chart: 'bars' },
			body: 'Use paper and the balance beam. Count notches out from the centre. A is the left side and B is the right side in each trial.',
			predict:
				'Three weights sit one notch to the left. Could one identical weight on the right balance them? Sketch your prediction.',
			fair: [
				'What will you change across the three trials?',
				['Both weight counts', 'Only the distance of B from the centre', 'Both distances'],
				1
			],
			method:
				'In trial 1 put three weights on A at notch 1 and one on B at notch 1. In each new trial copy the previous trial and change only the distance of B.',
			measure:
				'Test B at distances 1, 2 and 3 in order. Predict the tilt before each change. Look for equal bars. In which trial do they match?',
			evidence: [
				'A has two weights at notch 1. Where should one weight go on B for balance?',
				['Notch 1', 'Notch 3', 'Notch 2'],
				2
			],
			explain:
				'Two times one equals one times two. The farther a weight sits from the centre, the greater its turning effect. In our investigation balance occurs at 3 × 1 = 1 × 3.',
			improve:
				'Move A to notch 2 on paper. Would one weight on B still be enough? Give a reason and check in trial 3.'
		}
	},
	'10-12': {
		lv: {
			title: 'Līdzsvars ar mazāk atsvariem',
			description:
				'10–12 gadi · 20 min. Izveido trīs līdzsvarotus risinājumus un izvēlies to, kuram vajag vismazāk atsvaru.',
			options: { labelA: 'Nemainīgā slodze', labelB: 'Pretatsvars', reach: 5, chart: 'gap' },
			body: 'Izmanto sviras svarus ar piecām iedaļām katrā pusē. Visi atsvari ir vienādi. Modelī balsts ir centrā un tukšā svira ir līdzsvarā. Salīdzini atsvaru skaita un attāluma reizinājumus.',
			predict:
				'A pusē novieto četrus atsvarus 3. iedaļā. Vai B pusē pietiks ar diviem atsvariem? Pieraksti savu aprēķinu.',
			fair: [
				'Kas jāsaglabā nemainīgs, salīdzinot pretatsvarus?',
				['B atsvaru skaits', 'B attālums', 'A slodze un tās attālums'],
				2
			],
			method:
				'A pusē visos trīs mēģinājumos iestati 4 × 3. B pusē pēc kārtas izmanto 2., 3. un 4. iedaļu. Pirms pārbaudes izdali A reizinājumu ar B attālumu.',
			measure:
				'Ievadi aprēķināto B atsvaru skaitu katrā mēģinājumā. Pārbaudi, vai visas trīs starpības ir nulle. Kurš risinājums izmanto mazāko B atsvaru skaitu? Vai 5. iedaļa ļautu izmantot vēl mazāk?',
			evidence: [
				'Cita slodze dod reizinājumu 10. Cik atsvaru vajag pretējā pusē 5. iedaļā?',
				['2', '5', '3'],
				0
			],
			explain:
				'Piemērā 2 × 5 = 10. Mūsu uzdevumā 6 × 2, 4 × 3 un 3 × 4 dod 12. Divi atsvari pat 5. iedaļā dod tikai 10. Tātad trīs ir mazākais iespējamais skaits.',
			improve:
				'Uz papīra ierobežo B attālumu līdz trim iedaļām. Kā mainās mazākais atsvaru skaits? Pārbaudi modelī un paskaidro, kāds ierobežojums liedz izmantot iepriekšējo risinājumu.'
		},
		ru: {
			title: 'Равновесие с меньшим числом гирь',
			description:
				'10–12 лет · 20 мин. Найди три способа уравновесить весы и выбери тот, где нужно меньше всего гирь.',
			options: { labelA: 'Постоянная нагрузка', labelB: 'Противовес', reach: 5, chart: 'gap' },
			body: 'Используй весы с пятью делениями с каждой стороны. Все гири одинаковы. В модели опора находится в центре, а пустая балка в равновесии. Сравни произведения числа гирь и расстояния до опоры.',
			predict: 'На A поставь четыре гири на деление 3. Хватит ли двух гирь на B? Запиши расчёт.',
			fair: [
				'Что нужно сохранять при сравнении противовесов?',
				['Число гирь B', 'Расстояние B', 'Нагрузку A и её расстояние'],
				2
			],
			method:
				'В трёх попытках оставь на A вариант 4 × 3. На B используй по очереди деления 2, 3 и 4. До проверки раздели произведение для A на расстояние B.',
			measure:
				'Введи рассчитанное число гирь B в каждой попытке. Все три разницы равны нулю? Какой вариант требует меньше всего гирь B? Можно ли взять ещё меньше на делении 5?',
			evidence: [
				'Для другой нагрузки произведение равно 10. Сколько гирь нужно на делении 5 с противоположной стороны?',
				['2', '5', '3'],
				0
			],
			explain:
				'В примере 2 × 5 = 10. В нашем задании 6 × 2, 4 × 3 и 3 × 4 дают 12. Две гири даже на делении 5 дают только 10. Значит, три гири — минимум.',
			improve:
				'На бумаге ограничь расстояние B тремя делениями. Как изменится минимальное число гирь? Проверь на модели и объясни, почему прошлое решение больше не подходит.'
		},
		en: {
			title: 'Balance with fewer weights',
			description:
				'Ages 10–12 · 20 min. Build three balanced designs and find the one that uses the fewest counterweights.',
			options: { labelA: 'Fixed load', labelB: 'Counterweight', reach: 5, chart: 'gap' },
			body: 'Use a beam with five notches on each side. All weights are identical. In this model the pivot is central and the empty beam balances. Compare turning effects by multiplying each weight count by its distance from the pivot.',
			predict:
				'Put four weights at notch 3 on A. Could two weights on B balance them? Write down your calculation.',
			fair: [
				'What must stay fixed while you compare counterweights?',
				['The number of weights on B', 'The distance on B', 'The load on A and its distance'],
				2
			],
			method:
				'Keep A at 4 × 3 for all three trials. Use notches 2, 3 and 4 in order on B. Before testing, divide the product on A by the distance on B.',
			measure:
				'Enter your calculated weight count on B for each trial. Check whether all three differences are zero. Which design uses the fewest weights on B? Could notch 5 let you use even fewer?',
			evidence: [
				'A different load has a product of 10. How many weights are needed at notch 5 opposite it?',
				['2', '5', '3'],
				0
			],
			explain:
				'In the example 2 × 5 = 10. In our task 6 × 2, 4 × 3 and 3 × 4 all give 12. Even at notch 5 two weights only give 10. Three is the fewest possible.',
			improve:
				'On paper, limit B to three notches. How does the minimum weight count change? Test it on the beam and explain why the earlier solution is no longer available.'
		}
	}
};
