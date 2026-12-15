import type { AgeBand, Locale, TrialOptions } from '#lib/types';
import type { Investigation } from './stem';
type Study = Investigation & { options: TrialOptions };
const certain = { sunsA: 8, sunsB: 0, spins: 4, chart: 'bars' } as const;
const compare = { sunsA: 2, sunsB: 6, spins: 8, chart: 'bars' } as const;
const fair = { sunsA: 4, sunsB: 4, spins: 16, chart: 'gap' } as const;
export const spinnerStudies: Record<AgeBand, Record<Locale, Study>> = {
	'4-6': {
		lv: {
			title: 'Saulīte vai lietus?',
			description:
				'4–6 gadi · 10 min. Atrodi, kas uz ripas var parādīties vienmēr un kas nevar parādīties nekad.',
			options: { ...certain, labelA: 'Tikai saulītes', labelB: 'Tikai lāses' },
			body: 'Kopā ar pieaugušo uzzīmē uz papīra saulīti un lietus lāsi. Mērījumu solī būs divas ripas. Katrai ir astoņi vienādi sektori. Rādītājs apstājas vienā no tiem.',
			predict:
				'Uz ripas A visur ir saulītes. Uz ripas B visur ir lāses. Parādi, ko ieraudzīsi uz A. Vai uz B var parādīties saulīte?',
			fair: [
				'Kā uzzināt, vai uz ripas var uzgriezt saulīti?',
				['Apskatīt visus sektorus', 'Paskatīties tikai uz pirmo griezienu'],
				0
			],
			method:
				'Griez A vienu reizi. Parādi uz papīra to pašu zīmi. Griez B vienu reizi un atkal atrodi zīmi. Atkārto, līdz katru ripu būsi griezis četras reizes.',
			measure:
				'Griez abas ripas pa četrām reizēm. Par katru saulīti uzzīmē punktu savā rindā. Salīdzini punktus ar saulīšu skaitu pie A un B. Kurā rindā ir nulle?',
			evidence: ['Citai ripai ir tikai lāses. Ko vari uzgriezt?', ['Saulīti', 'Lāsi'], 1],
			explain:
				'Ripa A vienmēr rāda saulīti. Uz B saulīšu nav, tāpēc četros griezienos to skaits ir nulle. To var zināt, apskatot visus sektorus.',
			improve:
				'Uzzīmē ripu ar vienu saulīti un vienu lāsi. Vai tagad var parādīties abas zīmes dažādos griezienos? Vai nākamā noteikti būs saulīte?'
		},
		ru: {
			title: 'Солнце или дождь?',
			description:
				'4–6 лет · 10 мин. Узнай, какой знак выпадет всегда, а какой не выпадет никогда.',
			options: { ...certain, labelA: 'Только солнце', labelB: 'Только капли' },
			body: 'Вместе со взрослым нарисуй на бумаге солнце и каплю дождя. На шаге измерений появятся два колеса. У каждого восемь равных секторов. Стрелка остановится на одном из них.',
			predict:
				'На колесе A везде солнышки. На колесе B везде капли. Покажи, что выпадет на A. Может ли на B выпасть солнце?',
			fair: [
				'Как узнать, может ли выпасть солнце?',
				['Посмотреть на все секторы', 'Посмотреть только на первое вращение'],
				0
			],
			method:
				'Поверни A один раз. Покажи такой же знак на бумаге. Поверни B один раз и снова найди знак. Повторяй, пока каждое колесо не повернётся четыре раза.',
			measure:
				'Поверни каждое колесо четыре раза. За каждое солнце поставь точку в ряду своего колеса. Сравни точки с числом солнышек на A и B. Где получился ноль?',
			evidence: ['На другом колесе только капли. Что может выпасть?', ['Солнце', 'Капля'], 1],
			explain:
				'На A всегда выпадает солнце. На B нет ни одного солнышка, поэтому за четыре вращения их выпало ноль. Это можно узнать, посмотрев на все секторы.',
			improve:
				'Нарисуй колесо с одним солнцем и одной каплей. Могут ли теперь выпасть оба знака в разных вращениях? Обязательно ли следующим выпадет солнце?'
		},
		en: {
			title: 'Sunshine or rain?',
			description:
				'Ages 4–6 · 10 min. Find a symbol that always comes up and one that can never appear.',
			options: { ...certain, labelA: 'Only suns', labelB: 'Only drops' },
			body: 'Draw a sun and a raindrop on paper with a grown-up. In the measuring step you will see two wheels. Each has eight equal slices. The pointer stops on one slice.',
			predict:
				'Every slice on A has a sun. Every slice on B has a drop. Point to what you expect on A. Can B ever show a sun?',
			fair: [
				'How can you tell if a wheel can land on a sun?',
				['Look at all the slices', 'Look only at the first spin'],
				0
			],
			method:
				'Spin A once. Point to the matching drawing. Spin B once and find its picture. Repeat until each wheel has turned four times.',
			measure:
				'Spin each wheel four times. Draw one dot for each sun in a separate row for each wheel. Compare your dots with the sun counts on A and B. Which row has zero?',
			evidence: ['Another wheel has only raindrops. What can it land on?', ['A sun', 'A drop'], 1],
			explain:
				'A always lands on a sun. B has no sun slices, so four spins give zero suns. You can tell by looking at all the slices.',
			improve:
				'Draw a wheel with one sun and one drop. Can both pictures now come up on different spins? Is the next spin certain to be a sun?'
		}
	},
	'7-9': {
		lv: {
			title: 'Kurai ripai vairāk saules?',
			description:
				'7–9 gadi · 15 min. Salīdzini divu ripu izredzes un pārbaudi savu minējumu trīs mēģinājumos.',
			options: { ...compare, labelA: 'Divi saules sektori', labelB: 'Seši saules sektori' },
			body: 'Uz papīra sagatavo trīs rindas ar kolonnām A un B. Katrai ripai ir astoņi vienādi sektori. A ir divas saulītes, B ir sešas. Katrs grieziens ir neatkarīgs.',
			predict:
				'Kura ripa, visticamāk, dos vairāk saulīšu astoņos griezienos? Vai otra ripa varētu kādreiz uzvarēt? Pamato ar sektoru skaitu.',
			fair: [
				'Kā godīgi salīdzināt saulīšu skaitu?',
				['Griezt tikai B', 'Katru ripu griezt astoņas reizes', 'Apstāties pēc pirmās saulītes'],
				1
			],
			method:
				'Katrā mēģinājumā griez katru ripu vienreiz un tad pabeidz abas sērijas. Pieraksti rezultātus pirms nākamā mēģinājuma. Saglabā arī negaidītus rezultātus.',
			measure:
				'Pabeidz visus trīs mēģinājumus. Katrā salīdzini A un B stabiņus. Saskaiti katras ripas saulītes visos 24 griezienos. Vai kopējais rezultāts atbilst minējumam?',
			evidence: [
				'Piemērā A dod 3, 1 un 2 saulītes. B dod 5, 6 un 5. Par cik vairāk saulīšu kopā ir B?',
				['4', '16', '10'],
				2
			],
			explain:
				'A kopā ir 6, B ir 16. Starpība ir 10. B saulīte ir ticamāka, tomēr konkrētā sērijā tās var būt arī mazāk. Sektoru skaits nosaka izredzes, nevis precīzu rezultātu.',
			improve:
				'Izveido uz papīra ripu, kurai izredzes iegūt saulīti ir tieši pa vidu starp A un B. Cik no astoņiem sektoriem iekrāsosi? Paskaidro izvēli.'
		},
		ru: {
			title: 'На каком колесе больше солнца?',
			description: '7–9 лет · 15 мин. Сравни шансы двух колёс и проверь прогноз в трёх попытках.',
			options: { ...compare, labelA: 'Два сектора с солнцем', labelB: 'Шесть секторов с солнцем' },
			body: 'На бумаге подготовь три строки с колонками A и B. У каждого колеса восемь равных секторов. На A два солнца, на B шесть. Каждое вращение независимо.',
			predict:
				'На каком колесе за восемь вращений скорее всего выпадет больше солнышек? Может ли другое колесо иногда выиграть? Объясни с помощью числа секторов.',
			fair: [
				'Как честно сравнить число солнышек?',
				[
					'Крутить только B',
					'Крутить каждое колесо восемь раз',
					'Остановиться после первого солнца'
				],
				1
			],
			method:
				'В каждой попытке крути оба колеса по одному разу, затем заверши обе серии. Запиши результаты перед следующей попыткой. Сохрани и неожиданные результаты.',
			measure:
				'Заверши все три попытки. Сравни полоски A и B в каждой. Сложи число солнышек для каждого колеса за 24 вращения. Совпал ли общий результат с прогнозом?',
			evidence: [
				'В примере на A выпало 3, 1 и 2 солнца. На B выпало 5, 6 и 5. На сколько больше солнышек у B за все попытки?',
				['4', '16', '10'],
				2
			],
			explain:
				'У A всего 6, у B всего 16. Разница равна 10. На B солнце вероятнее, хотя в отдельной серии его может выпасть меньше. Число секторов задаёт шансы, а точный результат заранее неизвестен.',
			improve:
				'Нарисуй колесо, у которого шанс получить солнце ровно посередине между A и B. Сколько из восьми секторов ты закрасишь? Объясни выбор.'
		},
		en: {
			title: 'Which wheel gets more sunshine?',
			description:
				'Ages 7–9 · 15 min. Compare two chances and test your prediction in three trials.',
			options: { ...compare, labelA: 'Two sun slices', labelB: 'Six sun slices' },
			body: 'Draw three rows with columns A and B on paper. Each wheel has eight equal slices. A has two suns and B has six. Each spin is independent.',
			predict:
				'Which wheel is likely to give more suns in eight spins? Could the other wheel ever win? Use the slices to explain.',
			fair: [
				'How can we compare the counts fairly?',
				['Spin only B', 'Spin each wheel eight times', 'Stop at the first sun'],
				1
			],
			method:
				'In each trial spin each wheel once, then finish both sets. Record both counts before moving to the next trial. Keep surprising results too.',
			measure:
				'Complete all three trials. Compare the bars for A and B in each one. Add the suns for each wheel across its 24 spins. Does the overall result support your prediction?',
			evidence: [
				'In one example A gives 3, 1 and 2 suns. B gives 5, 6 and 5. How many more suns does B give in total?',
				['4', '16', '10'],
				2
			],
			explain:
				'A totals 6 and B totals 16. The difference is 10. B is more likely to give a sun, although it can give fewer in a particular set. The slices determine the chance. The exact count can vary.',
			improve:
				'Draw a wheel with a chance of sunshine halfway between A and B. How many of eight slices would you colour? Explain your choice.'
		}
	},
	'10-12': {
		lv: {
			title: 'Vienādas izredzes, dažādi rezultāti',
			description:
				'10–12 gadi · 20 min. Izpēti nejaušas svārstības un salīdzini novēroto biežumu ar 50 procentiem.',
			options: { ...fair, labelA: 'Pirmā ripa', labelB: 'Otrā ripa' },
			body: 'Abām ripām ir četri saules sektori no astoņiem vienādiem sektoriem. Sagatavo tabulu ar trim rindām. Katrā pieraksti A un B saulīšu skaitu, to starpības lielumu un kopējo griezienu skaitu.',
			predict:
				'Ja katru ripu griezīsi 16 reizes, cik saulīšu vidēji gaidi uz katras? Vai vienādas izredzes nozīmē vienādus rezultātus katrā mēģinājumā?',
			fair: [
				'Kā godīgi pētīt rezultātu mainīgumu?',
				[
					'Atkārtot tikai sērijas ar lielu starpību',
					'Mainīt B sektoru skaitu',
					'Abām ripām paturēt vienādas izredzes un saglabāt visas sērijas'
				],
				2
			],
			method:
				'Veic trīs neatkarīgus mēģinājumus ar 16 griezieniem katrai ripai. Pēc katra mēģinājuma pieraksti arī katras ripas uzkrāto saulīšu īpatsvaru. Tas ir visu līdz šim iegūto saulīšu skaits, dalīts ar griezienu skaitu.',
			measure:
				'Pabeidz visus sešus komplektus. Atrodi lielāko starpību vienā pārī. Salīdzini katras ripas īpatsvaru pēc 16 un 48 griezieniem ar 50 %. Vai tas abos gadījumos pietuvojās 50 %?',
			evidence: [
				'Piemērā viena ripa dod 6, 9 un 9 saulītes. Kāds ir saulīšu īpatsvars pēc 48 griezieniem?',
				['50 %', '37,5 %', '56,25 %'],
				0
			],
			explain:
				'Kopā ir 24 no 48 jeb 50 %. Katras sērijas paredzamais skaits ir 8, bet rezultāts var atšķirties. Lielākās izlasēs īpatsvars parasti svārstās mazāk, tomēr ne katrs nākamais grieziens to tuvina 50 %.',
			improve:
				'Izvēlies, kā salīdzināt 16 un 48 griezienu sērijas daudzos atkārtojumos. Kā mērīsi novirzi no 50 %? Kāpēc vienas sērijas rezultāts ir vājš pierādījums ripas nevienādām izredzēm?'
		},
		ru: {
			title: 'Равные шансы, разные результаты',
			description:
				'10–12 лет · 20 мин. Исследуй случайные колебания и сравни наблюдаемую частоту с 50 процентами.',
			options: { ...fair, labelA: 'Первое колесо', labelB: 'Второе колесо' },
			body: 'У каждого колеса четыре солнца на восьми равных секторах. Подготовь таблицу с тремя строками. Запиши в каждой число солнышек A и B, величину разницы и общее число вращений.',
			predict:
				'Сколько солнышек в среднем можно ожидать на каждом колесе за 16 вращений? Означают ли равные шансы одинаковые результаты в каждой попытке?',
			fair: [
				'Как честно изучить разброс результатов?',
				[
					'Повторять только серии с большой разницей',
					'Менять число секторов B',
					'Оставить равные шансы на обоих колёсах и сохранить все серии'
				],
				2
			],
			method:
				'Проведи три независимые попытки по 16 вращений для каждого колеса. После каждой попытки запиши накопленную долю солнышек для каждого колеса. Раздели число всех выпавших на нём солнышек на число его вращений.',
			measure:
				'Заверши все шесть серий. Найди наибольшую разницу в одной паре. Сравни доли каждого колеса после 16 и 48 вращений с 50 %. В обоих ли случаях доля приблизилась к 50 %?',
			evidence: [
				'В примере на одном колесе выпало 6, 9 и 9 солнышек. Какова их доля после 48 вращений?',
				['50 %', '37,5 %', '56,25 %'],
				0
			],
			explain:
				'Всего 24 из 48, то есть 50 %. Ожидаемое число в каждой серии равно 8, но фактическое число может отличаться. На больших выборках доля обычно колеблется меньше, хотя очередное вращение может и отдалить её от 50 %.',
			improve:
				'Спланируй сравнение серий из 16 и 48 вращений с многократными повторами. Как измерить отклонение от 50 %? Почему по одной серии трудно судить о том, равны ли шансы?'
		},
		en: {
			title: 'Equal chances, different outcomes',
			description:
				'Ages 10–12 · 20 min. Investigate random variation and compare observed frequencies with 50 percent.',
			options: { ...fair, labelA: 'First wheel', labelB: 'Second wheel' },
			body: 'Both wheels have four sun slices out of eight equal slices. Make a table with three rows. Record the A and B sun counts, the size of their difference and the total number of spins in each row.',
			predict:
				'How many suns would you expect on average from 16 spins of each wheel? Do equal chances mean equal results in every trial?',
			fair: [
				'How can you study variation fairly?',
				[
					'Repeat only the sets with a large difference',
					'Change the slices on B',
					'Keep equal chances on both wheels and retain every set'
				],
				2
			],
			method:
				'Run three independent trials of 16 spins per wheel. After each trial also record the running proportion of suns on each wheel. Divide its total suns so far by its total spins.',
			measure:
				'Finish all six sets. Find the largest difference within a pair. Compare each wheel’s proportion after 16 and 48 spins with 50%. Did both get closer to 50%?',
			evidence: [
				'In one example a wheel gives 6, 9 and 9 suns. What proportion of the 48 spins gave a sun?',
				['50%', '37.5%', '56.25%'],
				0
			],
			explain:
				'There were 24 suns in 48 spins, or 50%. Each set has an expected count of 8, but the result can vary. Larger samples usually give less variable proportions, though a new spin can move the proportion farther from 50%.',
			improve:
				'Plan a comparison of many sets of 16 and 48 spins. How would you measure the distance from 50%? Why is one set weak evidence that a wheel favours one symbol?'
		}
	}
};
