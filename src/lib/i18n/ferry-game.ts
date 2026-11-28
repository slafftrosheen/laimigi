import type { Locale } from '#lib/types';
import type { FerryDock } from '#lib/learning/night-ferry';

const en = {
	title: 'Plot the night crossing',
	instructions: {
		'4-6':
			'Tap the island pictures on the chart in the order shown on your ticket. Finish at the lighthouse and set sail.',
		'7-9':
			'Visit every delivery stop in any order and finish at the lighthouse. The number on each channel is its oil cost. Plan a route your tank can cover.',
		'10-12':
			'Deliver in ticket order, then reach the lighthouse before your oil runs out. A gate opens when its symbol matches the harbour signal. Every move switches the signal. Waiting costs one oil.'
	},
	docks: {
		greenhouse: 'Greenhouse',
		reed: 'Reeds',
		heron: 'Heron',
		bell: 'Bell',
		willow: 'Willow',
		lighthouse: 'Lighthouse'
	} satisfies Record<FerryDock, string>,
	ticket: 'Delivery ticket',
	finish: 'Destination',
	chart: 'River chart',
	oil: 'Oil left',
	tide: 'Harbour signal',
	high: 'Amber triangle',
	low: 'Blue circle',
	highGate: 'Amber triangle gate',
	lowGate: 'Blue circle gate',
	here: 'Here',
	leg: 'Channel cost {cost}',
	channelGuide: 'Channel key',
	route: 'Planned course',
	picked: 'Planned course ends at {dock}.',
	home: 'At the greenhouse landing.',
	undo: 'Undo',
	hint: 'Hint',
	wait: 'Wait one turn',
	sail: 'Set sail',
	skip: 'Finish the crossing',
	sailing: 'The ferry is under way.',
	ready: 'Your course reaches the lighthouse.',
	undoHint: 'Moves to undo before trying a different route: {count}.',
	nextHint: 'Look for the channel to {dock}.',
	waitHint: 'Wait here for the other signal.',
	errors: {
		channel: 'Those landings have no direct channel. Follow a dotted line from your last stop.',
		tide: 'This gate needs the other signal. Wait or choose a different channel.',
		fuel: 'There is too little oil for this move. Undo a leg and look for a cheaper channel.',
		order: 'Check the next picture on your ticket.',
		unfinished: 'Complete the deliveries and finish at the lighthouse before setting sail.',
		wait: 'You can wait only on a crossing with signal gates.',
		arrived: 'The route already ends at the lighthouse. Set sail or undo the last move.'
	},
	arrived: 'The ferry made its delivery!',
	replay: 'Chart another crossing',
	plannedWait: 'Wait',
	received: 'Delivered',
	final: 'Ferry at {dock}',
	summary: {
		'4-6': 'You followed the picture trail from the greenhouse to the lighthouse.',
		'7-9': 'All deliveries are complete. You reached the lighthouse with {oil} oil left.',
		'10-12': 'Your route cleared the signal gates with {oil} oil left.'
	}
};

export const ferryGameCopy: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Iezīmē nakts prāmja ceļu',
		instructions: {
			'4-6':
				'Pieskaries kartē salu attēliem tādā secībā, kāda redzama biļetē. Visbeidzot izvēlies bāku un dodies ceļā.',
			'7-9':
				'Piestāj visās piegādes vietās jebkurā secībā un tad dodies uz bāku. Skaitlis uz ūdensceļa rāda, cik eļļas vajag šim posmam. Izplāno ceļu, kuram pietiks eļļas.',
			'10-12':
				'Piestāj vietās biļetē norādītajā secībā un sasniedz bāku, pirms beidzas eļļa. Vārti atveras, kad to zīme sakrīt ar ostas signālu. Pēc katra gājiena signāls mainās. Gaidīšana patērē vienu eļļas vienību.'
		},
		docks: {
			greenhouse: 'Siltumnīca',
			reed: 'Niedres',
			heron: 'Gārnis',
			bell: 'Zvans',
			willow: 'Vītols',
			lighthouse: 'Bāka'
		},
		ticket: 'Piegādes biļete',
		finish: 'Galamērķis',
		chart: 'Upes karte',
		oil: 'Atlikusī eļļa',
		tide: 'Ostas signāls',
		high: 'Dzeltens trijstūris',
		low: 'Zils aplis',
		highGate: 'Dzeltenā trijstūra vārti',
		lowGate: 'Zilā apļa vārti',
		here: 'Šeit',
		leg: 'Eļļas patēriņš: {cost}',
		channelGuide: 'Ūdensceļu apzīmējumi',
		route: 'Iezīmētais ceļš',
		picked: 'Iezīmētais ceļš beidzas piestātnē “{dock}”.',
		home: 'Pie siltumnīcas piestātnes.',
		undo: 'Atcelt soli',
		hint: 'Mājiens',
		wait: 'Gaidīt vienu gājienu',
		sail: 'Doties ceļā',
		skip: 'Pabeigt braucienu',
		sailing: 'Prāmis ir ceļā.',
		ready: 'Tavs ceļš ved līdz bākai.',
		undoHint: 'Atcel pēdējos soļus ({count}), lai izmēģinātu citu ceļu.',
		nextHint: 'Meklē ūdensceļu uz piestātni “{dock}”.',
		waitHint: 'Paliec šajā piestātnē, līdz mainās ostas signāls.',
		errors: {
			channel:
				'Starp šīm piestātnēm nav tieša ūdensceļa. Seko pārtrauktajai līnijai no pēdējās pieturas.',
			tide: 'Šiem vārtiem vajadzīgs cits signāls. Pagaidi vai izvēlies citu ceļu.',
			fuel: 'Šim posmam nepietiek eļļas. Atcel pēdējo soli un meklē ceļu, kas patērē mazāk.',
			order: 'Aplūko nākamo attēlu biļetē.',
			unfinished: 'Pabeidz piegādes un iezīmē ceļu līdz bākai, pirms izbrauc.',
			wait: 'Gaidīt var tad, ja maršrutā ir signālvārti.',
			arrived: 'Ceļš jau ved līdz bākai. Dodies ceļā vai atcel pēdējo soli.'
		},
		arrived: 'Prāmis piegādāja kravu!',
		replay: 'Iezīmēt citu ceļu',
		plannedWait: 'Gaidīt',
		received: 'Piegādāts',
		final: 'Prāmis piestātnē “{dock}”',
		summary: {
			'4-6': 'Tu sekoji attēliem un aizvedi prāmi no siltumnīcas līdz bākai.',
			'7-9': 'Visas piegādes pabeigtas. Atlikusī eļļa — {oil}.',
			'10-12': 'Tavs maršruts veda cauri vārtiem īstajā brīdī. Atlikusī eļļa — {oil}.'
		}
	},
	ru: {
		title: 'Проложи ночной маршрут',
		instructions: {
			'4-6':
				'Нажимай на острова на карте в том порядке, в каком они нарисованы на билете. В конце выбери маяк и отправляйся в путь.',
			'7-9':
				'Посети все причалы из билета в любом порядке, а затем доберись до маяка. Число на каждом переходе показывает расход масла. Спланируй маршрут, на который хватит запаса.',
			'10-12':
				'Доставь груз в порядке, указанном в билете, и доберись до маяка, пока есть масло. Ворота открыты, когда их знак совпадает с сигналом порта. Сигнал меняется после каждого хода. Ожидание стоит одну единицу масла.'
		},
		docks: {
			greenhouse: 'Теплица',
			reed: 'Камыши',
			heron: 'Цапля',
			bell: 'Колокол',
			willow: 'Ива',
			lighthouse: 'Маяк'
		},
		ticket: 'Билет на доставку',
		finish: 'Назначение',
		chart: 'Карта реки',
		oil: 'Запас масла',
		tide: 'Сигнал порта',
		high: 'Жёлтый треугольник',
		low: 'Синий круг',
		highGate: 'Ворота с жёлтым треугольником',
		lowGate: 'Ворота с синим кругом',
		here: 'Здесь',
		leg: 'Расход масла: {cost}',
		channelGuide: 'Обозначения на карте',
		route: 'Твой маршрут',
		picked: 'Конец намеченного маршрута — причал «{dock}».',
		home: 'У причала теплицы.',
		undo: 'Отменить ход',
		hint: 'Подсказка',
		wait: 'Подождать один ход',
		sail: 'Отчалить',
		skip: 'Завершить рейс',
		sailing: 'Паром в пути.',
		ready: 'Маршрут проложен до маяка.',
		undoHint: 'Отмени несколько последних ходов ({count}) и поищи другой путь.',
		nextHint: 'Поищи переход к причалу «{dock}».',
		waitHint: 'Останься у причала, пока не переключится сигнал.',
		errors: {
			channel: 'Эти причалы не соединены напрямую. Ищи пунктир от своей последней остановки.',
			tide: 'Для этих ворот нужен другой сигнал. Подожди или выбери другой переход.',
			fuel: 'На этот переход не хватит масла. Отмени ход и поищи более экономный путь.',
			order: 'Проверь следующую картинку в билете.',
			unfinished: 'Наметь все доставки и закончи маршрут у маяка, прежде чем отчалить.',
			wait: 'Ждать можно только на маршруте с сигнальными воротами.',
			arrived: 'Маршрут уже дошёл до маяка. Отчаливай или отмени последний ход.'
		},
		arrived: 'Паром доставил груз!',
		replay: 'Проложить новый маршрут',
		plannedWait: 'Ждать',
		received: 'Доставлено',
		final: 'Паром у причала «{dock}»',
		summary: {
			'4-6': 'Ты провёл паром по картинкам от теплицы до маяка.',
			'7-9': 'Все доставки выполнены. Остаток масла — {oil}.',
			'10-12': 'Твой маршрут прошёл через ворота вовремя. Остаток масла — {oil}.'
		}
	}
};
