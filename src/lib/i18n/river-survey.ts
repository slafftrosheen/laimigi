import type { Locale } from '#lib/types';

const en = {
	title: 'River Survey',
	open: 'Open the River Survey',
	locked: 'File a map in the River Archive for this age group to open the survey.',
	intro: 'Read the field notes from three river sites and find the wildlife record that fits.',
	progress: '{count} of {total} surveys filed on this device',
	heroProgress: '{count} of {total} surveys filed',
	case: 'Survey {number}',
	filed: 'Filed',
	animals: { frog: 'Frogs', duck: 'Ducks', dragonfly: 'Dragonflies' },
	sites: { reeds: 'Reed bank', bend: 'Willow bend', island: 'Pebble island' },
	instructions: {
		count: 'At which site did the explorers count exactly {count}?',
		rise: 'At which site did the count rise the most from visit 1 to visit 2?',
		steady: 'At which site did the count stay the same between visits?',
		fall: 'At which site did the count fall the most from visit 1 to visit 2?',
		double: 'Find the site where the count doubled between two 10-minute visits.',
		half: 'Find the site where the count fell to half between two 10-minute visits.',
		equal: 'Find the site where the count stayed the same between two 10-minute visits.'
	},
	visit: 'Visit {number}',
	duration: '{count} min',
	compare: 'Both visits lasted 10 minutes at every site.',
	pickEvidence: 'Choose a site and select the two visits that support your answer.',
	evidence: 'Evidence at {site}',
	check: 'Check the survey',
	next: 'Next survey',
	done: 'Return to the expedition',
	feedback: {
		choose: 'Choose one of the three sites.',
		pair: 'Select two visits at your chosen site.',
		duration: 'Look at the minutes. Both visits need to last 10 minutes.',
		count: 'Count the animals at that site one at a time.',
		change: 'Compare the first and later count again. Do they show the change in your brief?'
	},
	success: 'Survey filed',
	explainCount: '{site} recorded {count}.',
	explainChange: '{site} recorded {first} on the earlier visit and {last} on the later visit.',
	explainEvidence:
		'Visit {firstVisit} and visit {lastVisit} at {site} both lasted 10 minutes. The counts were {first} and {last}.'
};

export const surveyText: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Upes novērojumi',
		open: 'Sākt upes novērojumus',
		locked: 'Iesniedz savas vecuma grupas karti Upes arhīvā, lai sāktu novērojumus.',
		intro: 'Izlasi pierakstus no trim vietām pie upes un atrodi uzdevumam atbilstošo novērojumu.',
		progress: 'Šajā ierīcē pabeigti {count} no {total} novērojumiem',
		heroProgress: 'Pabeigti {count} no {total} novērojumiem',
		case: '{number}. novērojums',
		filed: 'Pabeigts',
		animals: { frog: 'Vardes', duck: 'Pīles', dragonfly: 'Spāres' },
		sites: { reeds: 'Niedru krasts', bend: 'Vītolu līkums', island: 'Oļu sala' },
		instructions: {
			count: 'Kurā vietā pētnieki saskaitīja tieši {count}?',
			rise: 'Kurā vietā skaits no pirmās līdz otrajai reizei pieauga visvairāk?',
			steady: 'Kurā vietā skaits abās novērojumu reizēs bija vienāds?',
			fall: 'Kurā vietā skaits no pirmās līdz otrajai reizei samazinājās visvairāk?',
			double: 'Atrodi vietu, kur divos 10 minūšu novērojumos skaits dubultojās.',
			half: 'Atrodi vietu, kur divos 10 minūšu novērojumos skaits saruka uz pusi.',
			equal: 'Atrodi vietu, kur divos 10 minūšu novērojumos skaits bija vienāds.'
		},
		visit: '{number}. reize',
		duration: '{count} min',
		compare: 'Abas novērojumu reizes katrā vietā ilga 10 minūtes.',
		pickEvidence: 'Izvēlies vietu un atzīmē divus novērojumus, kas pamato atbildi.',
		evidence: 'Pierādījumi vietā «{site}»',
		check: 'Pārbaudīt novērojumu',
		next: 'Nākamais novērojums',
		done: 'Atgriezties ekspedīcijā',
		feedback: {
			choose: 'Izvēlies vienu no trim vietām.',
			pair: 'Atzīmē divus novērojumus izvēlētajā vietā.',
			duration: 'Paskaties, cik minūtes pagāja. Abām reizēm jāilgst 10 minūtes.',
			count: 'Saskaiti dzīvniekus izvēlētajā vietā pa vienam.',
			change: 'Vēlreiz salīdzini abus skaitļus. Vai tie parāda uzdevumā aprakstītās pārmaiņas?'
		},
		success: 'Novērojums pabeigts',
		explainCount: 'Vietā «{site}» saskaitīja {count}.',
		explainChange: 'Vietā «{site}» pirmajā reizē saskaitīja {first}, bet otrajā — {last}.',
		explainEvidence:
			'Abas reizes ({firstVisit}. un {lastVisit}.) vietā «{site}» ilga 10 minūtes. Pierakstītie skaitļi bija {first} un {last}.'
	},
	ru: {
		title: 'Наблюдения у реки',
		open: 'Начать наблюдения у реки',
		locked: 'Сдай карту своей возрастной группы в Речной архив, чтобы начать наблюдения.',
		intro: 'Изучи записи с трёх участков реки и найди наблюдение, которое подходит к заданию.',
		progress: 'На этом устройстве завершено наблюдений: {count} из {total}',
		heroProgress: 'Завершено наблюдений: {count} из {total}',
		case: 'Наблюдение {number}',
		filed: 'Завершено',
		animals: { frog: 'Лягушки', duck: 'Утки', dragonfly: 'Стрекозы' },
		sites: { reeds: 'Камышовый берег', bend: 'Ивовая излучина', island: 'Галечный остров' },
		instructions: {
			count: 'На каком участке исследователи насчитали ровно {count}?',
			rise: 'На каком участке число выросло сильнее всего от первого наблюдения ко второму?',
			steady: 'На каком участке число осталось прежним?',
			fall: 'На каком участке число уменьшилось сильнее всего от первого наблюдения ко второму?',
			double: 'Найди участок, где число удвоилось между двумя наблюдениями по 10 минут.',
			half: 'Найди участок, где число уменьшилось вдвое между двумя наблюдениями по 10 минут.',
			equal: 'Найди участок, где число было одинаковым в двух наблюдениях по 10 минут.'
		},
		visit: 'Визит {number}',
		duration: '{count} мин',
		compare: 'На каждом участке оба наблюдения длились по 10 минут.',
		pickEvidence: 'Выбери участок и отметь два наблюдения, которые подтверждают твой ответ.',
		evidence: 'Записи с участка «{site}»',
		check: 'Проверить наблюдение',
		next: 'Следующее наблюдение',
		done: 'Вернуться к экспедиции',
		feedback: {
			choose: 'Выбери один из трёх участков.',
			pair: 'Отметь два наблюдения на выбранном участке.',
			duration: 'Проверь время. Оба наблюдения должны длиться по 10 минут.',
			count: 'Пересчитай животных на этом участке по одному.',
			change: 'Сравни числа ещё раз. Показывают ли они изменение из задания?'
		},
		success: 'Наблюдение записано',
		explainCount: 'На участке «{site}» насчитали {count}.',
		explainChange: 'На участке «{site}» сначала насчитали {first}, а позже — {last}.',
		explainEvidence:
			'Наблюдения {firstVisit} и {lastVisit} на участке «{site}» длились по 10 минут. В записях указаны числа {first} и {last}.'
	}
};
