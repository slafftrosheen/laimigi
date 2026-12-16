import type { Locale } from '#lib/types';
const words = {
	title: ['Debesu osta', 'Небесная гавань', 'Sky Harbour'],
	intro: [
		'Nogādā kravu mākoņos un iedarbini ostas zobratus.',
		'Подними груз к облакам и запусти шестерни гавани.',
		'Carry cargo into the clouds and set the harbour gears in motion.'
	],
	enter: ['Uz ostu', 'В гавань', 'Visit the harbour'],
	lift: ['Gaisa baloni', 'Воздушный груз', 'Balloon cargo'],
	gears: ['Zobratu darbnīca', 'Мастерская шестерёнок', 'Gear works'],
	tools: ['Debesu ostas izmēģinājumi', 'Опыты в гавани', 'Harbour experiments'],
	liftTip: [
		'Saskaiti, cik kastu paceļ katrs balons. Cik vēl paliek?',
		'Сосчитай, сколько ящиков поднимает каждый шар. Сколько осталось?',
		'Count how many crates each balloon can carry. How many are left?'
	],
	gearsTip: [
		'Kad A pagriežas vienu reizi, cik zobu paiet garām B? Katrs zobratu pāris griežas pretējos virzienos.',
		'Сколько зубьев проходит мимо B за оборот A? Соседние шестерни крутятся в разные стороны.',
		'How many teeth pass B in one turn of A? Neighbouring gears turn in opposite directions.'
	],
	youngLift: [
		'Katrai kastei vajag vienu balonu. Saskaiti kastes!',
		'На каждый ящик нужен один шар. Сосчитай ящики!',
		'Each crate needs one balloon. Count the crates!'
	],
	plan: [
		'Izvēlies balonus tieši tik kastēm, cik jāaizved. Skaitlis pie balona rāda, cik kastu tas nes.',
		'Подбери шары точно под груз. Число рядом с шаром показывает, сколько ящиков он несёт.',
		'Match the cargo exactly. The number beside each balloon is how many crates it can carry.'
	],
	turn: [
		'Pagriez A tik reižu, cik rāda uzdevums. Vēro B!',
		'Поверни A столько раз, сколько указано в задании. Следи за B!',
		'Turn A as many times as the target shows. Watch B!'
	],
	wheel: [
		'Maini A zobu skaitu un apgriezienus, lai B sasniegtu mērķi. B ir 8 zobi.',
		'Меняй число зубьев и оборотов A, чтобы B достигла цели. У B восемь зубьев.',
		'Change the teeth and turns of A to reach the target for B. B has 8 teeth.'
	],
	direction: [
		'Ievēro arī B virzienu.',
		'Учитывай и направление B.',
		'Match the direction of B too.'
	],
	red: ['Sarkanie', 'Красные', 'Red balloons'],
	blue: ['Zilie', 'Синие', 'Blue balloons'],
	target: ['Mērķis', 'Цель', 'Target'],
	max: ['Balonu limits', 'Лимит шаров', 'Balloon limit'],
	crates: ['Kastes', 'Ящики', 'Crates'],
	run: ['Izmēģināt', 'Испытать', 'Test it'],
	input: ['A apgriezieni', 'Обороты A', 'Turns of A'],
	teeth: ['A zobi', 'Зубья A', 'Teeth on A'],
	output: ['B apgriezieni', 'Обороты B', 'Turns of B'],
	idler: ['Vidējais zobrats', 'Средняя шестерня', 'Middle gear'],
	cw: ['Pulksteņrādītāja virzienā', 'По часовой стрелке', 'Clockwise'],
	ccw: ['Pretēji pulksteņrādītāja virzienam', 'Против часовой стрелки', 'Counterclockwise'],
	win: ['Precīzi!', 'Точно!', 'Spot on!'],
	low: [
		'Dažas kastes palika ostā.',
		'Часть груза осталась в гавани.',
		'Some crates are still on the dock.'
	],
	high: [
		'Ir brīvas vietas. Izmēģini mazāku ietilpību.',
		'Остались пустые места. Уменьши вместимость.',
		'There is space left over. Try a smaller capacity.'
	],
	limit: [
		'Par daudz balonu. Izmēģini citu kombināciju.',
		'Слишком много шаров. Попробуй другое сочетание.',
		'Too many balloons. Try a different combination.'
	],
	few: ['B jāgriežas vairāk reižu.', 'Нужно больше оборотов B.', 'B needs more turns.'],
	many: ['B pagriezās par daudz reižu.', 'У B слишком много оборотов.', 'B turned too many times.'],
	reverse: [
		'Apgriezienu skaits ir pareizs. Maini virzienu!',
		'Число оборотов верное. Измени направление!',
		'Right number of turns. Change the direction!'
	],
	medals: ['Manas medaļas', 'Мои медали', 'My medals'],
	earned: ['Iegūts', 'Получено', 'Earned'],
	oak: ['Zelta ozols', 'Золотой дуб', 'Golden oak'],
	cup: ['Spārnotais kauss', 'Крылатый кубок', 'Winged cup'],
	oakGoal: [
		'Pabeidz visus sešus kartes uzdevumus šajā vecuma grupā.',
		'Пройди все шесть заданий на карте в этой возрастной группе.',
		'Complete all six map stations for this age group.'
	],
	cupGoal: [
		'Iegūsti pārējās piecas medaļas.',
		'Собери остальные пять медалей.',
		'Collect the other five medals.'
	],
	gameGoal: [
		'Pabeidz visas trīs spēles kārtas.',
		'Пройди все три раунда игры.',
		'Solve all three rounds of the game.'
	],
	medalHelp: [
		'Izvēlies medaļu, lai redzētu uzdevumu.',
		'Выбери медаль, чтобы увидеть задание.',
		'Pick a medal to see its challenge.'
	],
	celebrate: ['Svinam!', 'Праздновать!', 'Celebrate!'],
	tryAgain: ['Mēģini vēlreiz', 'Попробовать снова', 'Try again'],
	pilot: ['Lidojam!', 'Взлетаем!', 'Lift off!'],
	breeze: ['Ķer vēju!', 'Лови ветер!', 'Catch the wind!'],
	build: ['Būvējam!', 'Мастерим!', 'Let’s build!']
} as const;
export function skyText(locale: Locale) {
	const i = locale === 'lv' ? 0 : locale === 'ru' ? 1 : 2;
	return Object.fromEntries(Object.entries(words).map(([k, v]) => [k, v[i]])) as Record<
		keyof typeof words,
		string
	>;
}
