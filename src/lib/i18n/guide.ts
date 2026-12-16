import type { AgeBand, LessonBlock, Locale, WorldLocation } from '#lib/types';

const line = (lv: string, ru: string, en: string): Record<Locale, string> => ({ lv, ru, en });
export const ask = line('Pajautā', 'Спросить', 'Ask');
export const cheer = line('Izdevās!', 'Получилось!', 'You did it!');
export const tips = {
	school: line(
		'Pārbaudi savu likumu katrā piemērā.',
		'Проверь своё правило на каждом примере.',
		'Try your rule on every example.'
	),
	pattern: line(
		'Nosauc figūras skaļi. Kur raksts sākas no jauna?',
		'Назови фигуры вслух. Где узор начинается снова?',
		'Say the shapes aloud. Where does the pattern start again?'
	),
	observatory: line(
		'Atrodi burtu augšā un skaitli sānos. Kur tie satiekas?',
		'Найди букву вверху и число сбоку. Где они встречаются?',
		'Find the letter at the top and the number on the side. Where do they meet?'
	),
	stars: line(
		'Nosauc nākamo skaitli un atrodi tā zvaigzni.',
		'Назови следующее число и найди его звезду.',
		'Say the next number and find its star.'
	),
	bearing: line(
		'Sāc no pēdējās zelta zvaigznes. Ziemeļi ir augšā.',
		'Начни с последней золотой звезды. Север вверху.',
		'Start from the last gold star. North is up.'
	),
	workshop: line(
		'Ar pirkstu izseko ūdens ceļam. Kur tas apstājas?',
		'Проведи пальцем по пути воды. Где она остановится?',
		'Trace the water with your finger. Where does it stop?'
	),
	library: line(
		'Ar pirkstu parādi vaboles ceļu. Kur tai jāpagriežas?',
		'Покажи пальцем путь жука. Где ему нужно повернуть?',
		'Trace the beetle’s path. Where does it need to turn?'
	),
	garden: line(
		'Katram stādam salīdzini sākuma un beigu augstumu.',
		'Сравни высоту каждого ростка в начале и в конце.',
		'Compare each plant’s height at the start and end.'
	),
	seed: line(
		'Kas parādās vispirms — asns vai zieds?',
		'Что появится раньше — росток или цветок?',
		'Which comes first, a sprout or a flower?'
	),
	fair: line(
		'Kuriem diviem stādiem atšķiras tikai viens apstāklis?',
		'У каких двух растений отличается только одно условие?',
		'Which pair of plants has just one condition different?'
	),
	tree: line(
		'Saskaiti atsvarus katrā pusē. Kura puse ir smagāka?',
		'Сложи массы на каждой стороне. Какая сторона тяжелее?',
		'Add up the weights on each side. Which side is heavier?'
	),
	balance: line(
		'Kas mainās, ja to pašu atsvaru pārvieto tālāk no balsta?',
		'Что изменится, если передвинуть ту же гирю дальше от опоры?',
		'What changes if you move the same weight farther from the pivot?'
	),
	beacon: line(
		'Seko staram no lampas. Kuru spoguli tas skar pirmo?',
		'Проследи за лучом от лампы. Какое зеркало он встретит первым?',
		'Follow the beam from the lamp. Which mirror does it hit first?'
	),
	greenhouse: line(
		'Pirms dodies uz vārtiem, pārbaudi katru atzīmēto dobi.',
		'Перед выходом к воротам проверь каждую отмеченную грядку.',
		'Check every marked bed before you head for the gate.'
	),
	ferry: line(
		'Atrodi visas pieturas uz kartes. Kura jāapmeklē pēdējā?',
		'Найди все остановки на карте. Какая будет последней?',
		'Find all your stops on the chart. Which one comes last?'
	),
	signal: line(
		'Sāc ar norādi, kurai der tikai viena vieta.',
		'Начни с подсказки, для которой подходит только одно место.',
		'Start with a clue that only fits one slot.'
	),
	archive: line(
		'Atrodi šaurāko stūri. Kura detaļa tur iederas?',
		'Найди самый узкий угол. Какая деталь туда подойдёт?',
		'Look for a tight corner. Which piece could fit there?'
	),
	survey: line(
		'Pārbaudi pa vienai pazīmei. Kuri ieraksti vēl der?',
		'Проверяй по одному признаку. Какие записи ещё подходят?',
		'Check one clue at a time. Which records still fit?'
	),
	ranger: line(
		'Atrodi mērķi un izseko takai atpakaļ līdz nometnei.',
		'Найди цель и проследи путь обратно до лагеря.',
		'Find your destination and trace the path back to camp.'
	),
	tool: line(
		'Ko vajag izdarīt? Izvēlies tam piemērotu rīku.',
		'Что нужно сделать? Подбери для этого инструмент.',
		'What job needs doing? Pick a tool for that job.'
	),
	mail: line(
		'Izseko ceļam līdz katrai vēstulei. Kur vajadzēs aprīkojumu?',
		'Проследи путь до каждого письма. Где понадобится снаряжение?',
		'Trace the route to each letter. Where will you need gear?'
	),
	reading: line(
		'Apstājies pēc vienas domas. Kā tu to izstāstītu draugam?',
		'Остановись на одной мысли. Как ты объяснишь её другу?',
		'Pause after one idea. How would you explain it to a friend?'
	),
	choice: line(
		'Izsaki minējumu. Kas palīdzēs to pārbaudīt?',
		'Сделай предположение. Как его проверить?',
		'Make a guess. What could help you check it?'
	),
	reflection: line(
		'Ko tu pamanīji? Ko vēl gribētos pārbaudīt?',
		'Что удалось заметить? Что ещё хочется проверить?',
		'What did you notice? What would you like to test next?'
	),
	measure: line(
		'Pirms mērīšanas uzmini rezultātu. Abās reizēs lieto vienu mērvienību.',
		'Угадай результат до измерения. Оба раза используй одну и ту же единицу.',
		'Predict the result first. Use the same unit both times.'
	),
	tiles: line(
		'Pārvieto vienu rūtiņu. Vai laukums mainījās?',
		'Перемести одну клетку. Изменилась ли площадь?',
		'Move one square. Did the area change?'
	),
	fence: line(
		'Seko ārmalai. Vai vari mainīt tās garumu, saglabājot rūtiņu skaitu?',
		'Обведи край. Можно ли изменить его длину, сохранив число клеток?',
		'Trace the outside edge. Can you change its length with the same number of squares?'
	),
	spinner: line(
		'Paredzi rezultātu. Vai lielākais sektors uzvar katru reizi?',
		'Предскажи результат. Всегда ли выигрывает самый большой сектор?',
		'Predict the result. Does the biggest sector win every time?'
	)
};
export type GuideTopic = keyof typeof tips | 'flight' | 'lanterns' | 'lift' | 'gears';
export function gameTip(
	scene: WorldLocation | 'beacon' | 'greenhouse' | 'ferry' | 'signal' | 'archive' | 'survey',
	band: AgeBand
): GuideTopic {
	if (scene === 'school' && band === '4-6') return 'pattern';
	if (scene === 'observatory')
		return band === '4-6' ? 'stars' : band === '10-12' ? 'bearing' : scene;
	if (scene === 'garden') return band === '4-6' ? 'seed' : band === '10-12' ? 'fair' : scene;
	if (scene === 'tree' && band === '10-12') return 'balance';
	return scene;
}
export function lessonTip(block: LessonBlock): GuideTopic {
	if (block.type !== 'reflection') return block.type;
	switch (block.unit) {
		case 'balance':
		case 'spinner':
		case 'tiles':
		case 'fence':
			return block.unit;
		case 'off':
		case undefined:
			return 'reflection';
		default:
			return 'measure';
	}
}
