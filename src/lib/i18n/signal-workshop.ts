import { formatMessage } from './index';
import type { Locale } from '#lib/types';
import type { SignalClue } from '#lib/learning/signal-workshop';

const en = {
	title: 'Signal Workshop',
	locked: 'Carry the moonflowers across the river to open the workshop for this age group.',
	ready: 'Build a message for the lighthouse. The keeper can read it when every clue fits.',
	done: 'The keeper received your message. Try a new blueprint or return to the atlas.',
	view: 'View workshop',
	enter: 'Open the workshop',
	sail: 'Go to the ferry',
	replay: 'Try a new blueprint',
	returnMap: 'See the workshop on the map',
	award: 'Signal Maker',
	earned: 'Signal Maker earned',
	clues: 'Blueprint clues',
	pattern: 'Copy the pattern from left to right.',
	board: 'Signal board',
	tray: 'Signal blocks',
	pick: 'Choose a slot, then tap a block to place it.',
	resumed: 'Your unfinished signal is back on the board.',
	empty: 'empty',
	slot: 'Slot {slot}: {signal}',
	fixed: 'Put {signal} in slot {slot}.',
	ends: 'Use the same block at both ends.',
	before: 'Put {left} immediately before {right}.',
	count: 'Use exactly {count} of this block: {signal}.',
	gap: 'Leave exactly {count} slots between the two {signal} blocks.',
	tally: '{filled} of {total} placed',
	check: 'Test the signal',
	clear: 'Clear the board',
	incomplete: 'Fill every slot before testing.',
	retry: 'Read this clue again: {clue}',
	wave: 'Wave',
	leaf: 'Leaf',
	sun: 'Sun'
};

export const signalText: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Signālu darbnīca',
		locked: 'Nogādā mēnesspuķes otrā krastā, lai atvērtu darbnīcu šai vecuma grupai.',
		ready: 'Saliec ziņu bākai. Sargs to varēs izlasīt, kad būs ievēroti visi nosacījumi.',
		done: 'Bākas sargs saņēma tavu ziņu. Izmēģini jaunu shēmu vai atgriezies kartē.',
		view: 'Apskatīt darbnīcu',
		enter: 'Atvērt darbnīcu',
		sail: 'Doties uz prāmi',
		replay: 'Izmēģināt jaunu shēmu',
		returnMap: 'Apskatīt darbnīcu kartē',
		award: 'Signālu meistars',
		earned: 'Iegūta zīme «Signālu meistars»',
		clues: 'Shēmas nosacījumi',
		pattern: 'Atkārto rakstu no kreisās uz labo pusi.',
		board: 'Signālu rinda',
		tray: 'Signālu klucīši',
		pick: 'Izvēlies vietu un pieskaries klucītim, lai to ieliktu.',
		resumed: 'Tavs nepabeigtais signāls ir atjaunots.',
		empty: 'tukša',
		slot: '{slot}. vieta: {signal}',
		fixed: '{slot}. vietā ieliec klucīti «{signal}».',
		ends: 'Abos galos ieliec vienādus klucīšus.',
		before: 'Ieliec klucīti «{left}» tieši pirms klucīša «{right}».',
		count: 'Izmanto tieši {count} klucīšus «{signal}».',
		gap: 'Starp abiem klucīšiem «{signal}» atstāj tieši {count} vietas.',
		tally: 'Ielikti {filled} no {total}',
		check: 'Pārbaudīt signālu',
		clear: 'Notīrīt rindu',
		incomplete: 'Pirms pārbaudes aizpildi visas vietas.',
		retry: 'Izlasi vēlreiz šo nosacījumu: {clue}',
		wave: 'Vilnis',
		leaf: 'Lapa',
		sun: 'Saule'
	},
	ru: {
		title: 'Мастерская сигналов',
		locked: 'Доставь лунные цветы на другой берег, чтобы открыть мастерскую для этого возраста.',
		ready: 'Собери послание для маяка. Смотритель прочтёт его, когда все условия будут выполнены.',
		done: 'Смотритель маяка получил твоё послание. Попробуй новую схему или вернись к карте.',
		view: 'Посмотреть мастерскую',
		enter: 'Открыть мастерскую',
		sail: 'Отправиться к парому',
		replay: 'Попробовать новую схему',
		returnMap: 'Увидеть мастерскую на карте',
		award: 'Мастер сигналов',
		earned: 'Получен значок «Мастер сигналов»',
		clues: 'Условия схемы',
		pattern: 'Повтори узор слева направо.',
		board: 'Ряд сигналов',
		tray: 'Кубики с сигналами',
		pick: 'Выбери ячейку, затем нажми на кубик, чтобы поставить его.',
		resumed: 'Твой незаконченный сигнал снова на доске.',
		empty: 'пусто',
		slot: 'Ячейка {slot}: {signal}',
		fixed: 'В ячейку {slot} поставь кубик «{signal}».',
		ends: 'Поставь одинаковые кубики на оба конца ряда.',
		before: 'Поставь кубик «{left}» прямо перед кубиком «{right}».',
		count: 'Используй ровно {count} кубика «{signal}».',
		gap: 'Между двумя кубиками «{signal}» должно быть ровно {count} ячейки.',
		tally: 'Заполнено {filled} из {total}',
		check: 'Проверить сигнал',
		clear: 'Очистить ряд',
		incomplete: 'Перед проверкой заполни все ячейки.',
		retry: 'Перечитай это условие: {clue}',
		wave: 'Волна',
		leaf: 'Лист',
		sun: 'Солнце'
	}
};

export function describeSignalClue(t: typeof en, clue: SignalClue) {
	switch (clue.kind) {
		case 'slot':
			return formatMessage(t.fixed, { slot: clue.slot + 1, signal: t[clue.signal] });
		case 'ends':
			return t.ends;
		case 'before':
			return formatMessage(t.before, { left: t[clue.left], right: t[clue.right] });
		case 'count':
			return formatMessage(t.count, { count: clue.count, signal: t[clue.signal] });
		case 'gap':
			return formatMessage(t.gap, { count: clue.between, signal: t[clue.signal] });
	}
}
