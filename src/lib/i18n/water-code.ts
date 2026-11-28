import type { Locale } from '#lib/types';
import { fieldActivities } from './field-activities';

const en = {
	workshop: [
		[
			'The branching waterway',
			'Turn the pipes to connect the pump to both beds. Test the water and repair any leaking joints.',
			'A junction splits the water into branches. Every opening needs a matching pipe.'
		],
		[
			'Irrigation engineer',
			'Seal the pipes to all three beds. Use the pump schedule to set both valves, then test the system.',
			'The flow to the three beds adds up to the pump output. Opening one valve leaves less water for another branch.'
		]
	],
	library: [
		[
			'The missing pages',
			'Write a program that visits pages 1 and 2 in order, then ends at the return desk. Plan around the shelves.',
			'Your program used checkpoints. Arriving at the desk only worked after the beetle had collected both pages.'
		],
		[
			'The code archivist',
			'Collect pages 1 and 2 in order, then finish at the desk. Memory is limited. Repeat the last arrow to pack two or three steps into one slot.',
			'A repeated command describes several steps using one memory slot. The beetle travels just as far with a shorter program.'
		]
	],
	test: 'Test water',
	pump: 'Pump',
	bed: 'Bed',
	stone: 'Stone',
	wet: 'Watered beds',
	leak: 'Water escapes at the marked joints. Check where each pipe opens.',
	dry: 'Some beds are still dry. Trace the branches from the pump.',
	valves: 'The pipes are sealed. Check the flow for each bed against the schedule.',
	schedule:
		'Pump capacity: {total} L/min. Bed 2 needs twice the flow of bed 1. Bed 3 needs {third} L/min.',
	flow: 'Flow',
	page: 'Page',
	desk: 'Return desk',
	memory: 'Memory slots',
	repeat: 'Repeat last arrow',
	pages: 'Pages',
	order: 'The beetle found page 2 before page 1. Change the route.',
	missing: 'The program ended before both pages were collected.',
	return: 'Both pages are aboard. Finish the program at the desk.',
	command: 'Command',
	trace: 'Leaking joint',
	obstacle: 'Shelf or wall ahead. Edit this command.'
};
export const waterCodeText: Record<Locale, typeof en> = {
	en,
	lv: {
		workshop: [
			[
				'Sazarotais ūdensvads',
				'Pagriez caurules un savieno sūkni ar abām dobēm. Palaid ūdeni un salabo savienojumus, kuros ir noplūde.',
				'Atzarojumā ūdens plūsma sadalās. Katram vaļējam galam jāpievieno cita caurule.'
			],
			[
				'Apūdeņošanas inženieris',
				'Savieno visas trīs dobes ar sūkni tā, lai ūdens nekur nenoplūstu. Pēc plāna noregulē abus vārstus un pārbaudi sistēmu.',
				'Visas trīs dobes kopā saņem tik ūdens, cik dod sūknis. Palielinot plūsmu vienā atzarā, pārējiem paliek mazāk ūdens.'
			]
		],
		library: [
			[
				'Pazudušās lappuses',
				'Uzraksti programmu, lai vabole savāktu vispirms 1., tad 2. lappusi un apstātos pie nodošanas galda. Apej plauktus.',
				'Tavai programmai bija kontrolpunkti. Vabole varēja nodot grāmatu tikai tad, kad bija savākusi abas lappuses.'
			],
			[
				'Kodu arhivārs',
				'Savāc 1. un 2. lappusi pēc kārtas un pabeidz ceļu pie galda. Atmiņā ir maz vietas. Atkārto pēdējo bultiņu, lai vienā vietā saglabātu divus vai trīs soļus.',
				'Atkārtota komanda ieraksta vairākus soļus vienā atmiņas vietā. Vabole veic tikpat garu ceļu ar īsāku programmu.'
			]
		],
		test: 'Palaist ūdeni',
		pump: 'Sūknis',
		bed: 'Dobe',
		stone: 'Akmens',
		wet: 'Aplaistītās dobes',
		leak: 'Atzīmētajās vietās noplūst ūdens. Pārbaudi, uz kurieni vērsti cauruļu gali.',
		dry: 'Dažas dobes vēl ir sausas. Izseko atzarus, sākot no sūkņa.',
		valves: 'Ūdensvads ir hermētisks. Salīdzini katras dobes plūsmu ar plānu.',
		schedule:
			'Sūknis dod {total} L/min. Otrajai dobei vajag divreiz vairāk ūdens nekā pirmajai. Trešajai vajag {third} L/min.',
		flow: 'Plūsma',
		page: 'Lappuse',
		desk: 'Nodošanas galds',
		memory: 'Atmiņas vietas',
		repeat: 'Atkārtot pēdējo bultiņu',
		pages: 'Lappuses',
		order: 'Vabole atrada 2. lappusi pirms 1. lappuses. Maini maršrutu.',
		missing: 'Programma beidzās, pirms vabole savāca abas lappuses.',
		return: 'Abas lappuses ir savāktas. Noslēdz programmu pie galda.',
		command: 'Komanda',
		trace: 'Savienojums ar noplūdi',
		obstacle: 'Priekšā ir plaukts vai siena. Maini šo komandu.'
	},
	ru: {
		workshop: [
			[
				'Разветвлённый водопровод',
				'Поверни трубы и соедини насос с обеими грядками. Пусти воду и исправь соединения, в которых обнаружишь течь.',
				'В узле поток делится на ветви. К каждому открытому концу должна подходить соседняя труба.'
			],
			[
				'Инженер полива',
				'Подведи воду ко всем трём грядкам без протечек. Настрой два вентиля по плану полива и испытай систему.',
				'Вместе три грядки получают столько воды, сколько даёт насос. Если открыть один вентиль сильнее, другим ветвям достанется меньше.'
			]
		],
		library: [
			[
				'Пропавшие страницы',
				'Напиши программу, чтобы жук собрал сначала страницу 1, потом страницу 2 и остановился у стойки возврата. Обойди стеллажи.',
				'В программе были контрольные точки. Жук смог сдать книгу только после того, как собрал обе страницы.'
			],
			[
				'Код для архивариуса',
				'Собери страницы 1 и 2 по порядку и закончи путь у стойки. Памяти мало. Повторяй последнюю стрелку, чтобы записать два или три шага в одну ячейку.',
				'Одна команда с повтором описывает несколько шагов. Жук проходит то же расстояние с более короткой программой.'
			]
		],
		test: 'Пустить воду',
		pump: 'Насос',
		bed: 'Грядка',
		stone: 'Камень',
		wet: 'Политые грядки',
		leak: 'В отмеченных соединениях протечка. Проверь, куда направлены концы труб.',
		dry: 'Некоторые грядки ещё сухие. Проследи путь воды от насоса.',
		valves: 'В трубах нет протечек. Сравни расход каждой грядки с планом.',
		schedule:
			'Насос даёт {total} л/мин. Грядке 2 нужно вдвое больше воды, чем грядке 1. Грядке 3 нужно {third} л/мин.',
		flow: 'Расход',
		page: 'Страница',
		desk: 'Стойка возврата',
		memory: 'Ячейки памяти',
		repeat: 'Повторить последнюю стрелку',
		pages: 'Страницы',
		order: 'Жук нашёл страницу 2 раньше страницы 1. Измени маршрут.',
		missing: 'Программа закончилась до того, как жук собрал обе страницы.',
		return: 'Обе страницы собраны. Заверши программу у стойки.',
		command: 'Команда',
		trace: 'Протечка',
		obstacle: 'Впереди стеллаж или стена. Исправь эту команду.'
	}
};

export function waterCodeBrief(locale: Locale, location: 'workshop' | 'library', level: number) {
	if (level === 0) return fieldActivities[locale][location];
	const [title, instruction, discovery] = waterCodeText[locale][location][level - 1];
	return { title, instruction, discovery };
}
