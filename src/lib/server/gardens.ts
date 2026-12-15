import type { AgeBand, Locale } from '#lib/types';
import type { Investigation } from './stem';

export const gardens: Record<AgeBand, Record<Locale, Investigation>> = {
	'4-6': {
		lv: {
			title: 'Divas lapu dobes',
			description:
				'4–6 gadi · 10 min. Iestādi lapas divās dobēs un pārbaudi, vai garākā rindā vienmēr ir vairāk lapu.',
			body: 'Atver režģi kopā ar pieaugušo, kad nonāksi pie mērījumiem. Viena iekrāsota rūtiņa ir viena lapa. Vispirms sagatavo piecus lielus papīra kvadrātus vai izmanto pirkstus.',
			predict:
				'Dobē A būs četras lapas garā rindā. Dobē B būs divas īsas rindas, katrā divas lapas. Kurā dobē lapu būs vairāk? Vai tās var būt vienādas?',
			fair: [
				'Kā pārbaudīt lapu skaitu?',
				['Skatīties tikai uz garāko rindu', 'Pieskarties katrai lapai vienu reizi un skaitīt'],
				1
			],
			method:
				'Ar četriem papīra kvadrātiem izveido garu rindu. Pārliec tos divās rindās pa divi. Ja izmanto pirkstus, parādi četrus uz vienas rokas un pēc tam divus uz katras rokas.',
			measure:
				'Izvēlies A un iekrāso četras rūtiņas vienā rindā. Izvēlies B un izveido divas rindas pa divi. Salīdzini skaitļus pie A un B. Ja kļūdies, pieskaries rūtiņai vēlreiz.',
			evidence: [
				'Citā dobē aug trīs lapas. Pievieno vēl vienu. Cik lapu tagad ir dobē?',
				['Četras', 'Trīs', 'Piecas'],
				0
			],
			explain:
				'Trīs un vēl viena ir četras. Arī divas un divas ir četras. Pārkārtojot lapas, neviena nepazūd. Vai abās dobēs saskaitīji četras?',
			improve:
				'Atgriezies pie režģa. Pievieno B vienu lapu. Kur tagad ir vairāk? Noņem vienu lapu, lai atkal būtu vienādi. Pastāsti, ko mainīji.'
		},
		ru: {
			title: 'Две грядки с листьями',
			description:
				'4–6 лет · 10 мин. Посади листья на двух грядках и проверь, всегда ли в длинном ряду больше листьев.',
			body: 'Когда дойдёшь до измерений, открой сетку вместе со взрослым. Одна закрашенная клетка — один лист. Сначала приготовь пять крупных бумажных квадратов или используй пальцы.',
			predict:
				'На грядке A будет четыре листа в длинном ряду. На грядке B будет два коротких ряда по два листа. Где листьев больше? А может, поровну?',
			fair: [
				'Как проверить число листьев?',
				['Посмотреть только на длину ряда', 'Коснуться каждого листа один раз и посчитать'],
				1
			],
			method:
				'Выложи четыре бумажных квадрата в длинный ряд. Переложи их в два ряда по два. Если используешь пальцы, покажи четыре на одной руке, а потом по два на каждой.',
			measure:
				'Выбери A и закрась четыре клетки в ряд. Выбери B и сделай два ряда по две клетки. Сравни числа рядом с A и B. Если ошибёшься, нажми на клетку ещё раз.',
			evidence: [
				'На другой грядке три листа. Добавь ещё один. Сколько теперь листьев?',
				['Четыре', 'Три', 'Пять'],
				0
			],
			explain:
				'Три и один — четыре. Два и два тоже четыре. Если переложить листья, ни один не исчезнет. Получилось ли по четыре листа на обеих грядках?',
			improve:
				'Вернись к сетке. Добавь один лист на грядку B. Где теперь больше? Убери один лист, чтобы стало поровну. Расскажи, что изменилось.'
		},
		en: {
			title: 'Two little leaf beds',
			description:
				'Ages 4–6 · 10 min. Plant two beds and find out whether a longer row always has more leaves.',
			body: 'When you reach the measuring step, open the grid with a grown-up. Each coloured square is one leaf. First find five large paper squares or use your fingers.',
			predict:
				'Bed A will have four leaves in a long row. Bed B will have two short rows of two. Which will have more leaves? Could they be equal?',
			fair: [
				'How can you check how many leaves there are?',
				['Look only at the longest row', 'Touch each leaf once as you count'],
				1
			],
			method:
				'Put four paper squares in a long row. Move them into two rows of two. If you use fingers, show four on one hand, then two on each hand.',
			measure:
				'Choose A and colour four squares in a row. Choose B and make two rows of two. Compare the numbers beside A and B. Tap again to undo a square.',
			evidence: [
				'Another bed has three leaves. Add one more. How many leaves are there now?',
				['Four', 'Three', 'Five'],
				0
			],
			explain:
				'Three and one make four. Two and two also make four. Moving the leaves around does not take any away. Did you count four in both beds?',
			improve:
				'Go back to the grid. Add one leaf to B. Which bed has more now? Remove one leaf to make them equal again. Tell someone what you changed.'
		}
	},
	'7-9': {
		lv: {
			title: 'Pagriez stādu paplāti',
			description:
				'7–9 gadi · 15 min. Pārbaudi, kas notiek ar stādu skaitu, ja samaina vietām rindu un kolonnu skaitu.',
			body: 'Vajadzīgs režģis, zīmulis un papīrs. Viena rūtiņa ir vieta vienam stādam. Katrā variantā veido pilnu taisnstūri bez tukšumiem. Pirmais skaitlis norāda rindu skaitu, otrais — kolonnu skaitu.',
			predict:
				'Uzzīmē divas rindas pa trim stādiem un trīs rindas pa diviem. Vai viena paplāte uzņems vairāk stādu? Pamato savu minējumu.',
			fair: [
				'Kura paplāte ir 2 × 4 paplāte pēc ceturtdaļapgrieziena?',
				['4 × 3', '2 × 5', '4 × 2'],
				2
			],
			method:
				'Režģī izvēlies A1. Atver taisnstūra aizpildīšanas rīku, izvēlies divas rindas un trīs kolonnas un aizpildi. Pārbaudi skaitu ar saskaitīšanu 3 + 3. B1 izveido trīs rindas un divas kolonnas.',
			measure:
				'A2 izveido 2 × 4 un B2 izveido 4 × 2. A3 izveido 2 × 5 un B3 izveido 5 × 2. Katram pārim uzraksti abus reizināšanas piemērus. Salīdzini iekrāsoto rūtiņu skaitu katrā pārī.',
			evidence: [
				'Piemērā A ir trīs rindas pa četriem stādiem, B ir četras rindas pa trim. Cik stādu ir katrā paplātē?',
				['7', '12', '16'],
				1
			],
			explain:
				'4 + 4 + 4 = 12 un 3 + 3 + 3 + 3 = 12. Pagriežot paplāti, rindas kļūst par kolonnām. Vietu skaits nemainās. Vai visos trīs pāros rezultāti sakrita?',
			improve:
				'Izvēlies vienu pāri un aizstāj to ar jaunu paplāti un tās pagriezto variantu. Izmanto citus skaitļus no 1 līdz 6. Paredzi rezultātu, tad pārbaudi režģī. Kas notiks, ja vienu vietu atstāsi tukšu?'
		},
		ru: {
			title: 'Поверни лоток для рассады',
			description:
				'7–9 лет · 15 мин. Проверь, изменится ли число мест для растений, если поменять местами число рядов и столбцов.',
			body: 'Приготовь сетку, карандаш и бумагу. Одна клетка — место для одного растения. Заполняй прямоугольники без пропусков. Первое число означает количество рядов, второе — столбцов.',
			predict:
				'Нарисуй два ряда по три растения и три ряда по два. Поместится ли в один лоток больше растений? Объясни свой прогноз.',
			fair: [
				'Как выглядит лоток 2 × 4 после поворота на четверть оборота?',
				['4 × 3', '2 × 5', '4 × 2'],
				2
			],
			method:
				'Выбери A1. Открой инструмент заполнения прямоугольника, выбери два ряда и три столбца и заполни их. Проверь результат сложением 3 + 3. В B1 сделай три ряда и два столбца.',
			measure:
				'Сделай 2 × 4 в A2 и 4 × 2 в B2. Затем 2 × 5 в A3 и 5 × 2 в B3. Запиши по два примера на умножение для каждой пары. Сравни число закрашенных клеток в каждой паре.',
			evidence: [
				'В примере A — три ряда по четыре растения, B — четыре ряда по три. Сколько растений в каждом лотке?',
				['7', '12', '16'],
				1
			],
			explain:
				'4 + 4 + 4 = 12 и 3 + 3 + 3 + 3 = 12. При повороте ряды становятся столбцами. Число мест не меняется. Совпали ли результаты во всех трёх парах?',
			improve:
				'Замени одну пару новым лотком и его повёрнутым вариантом. Выбери другие числа от 1 до 6. Предскажи результат и проверь на сетке. Что будет, если оставить одно место пустым?'
		},
		en: {
			title: 'Turn the seedling tray',
			description:
				'Ages 7–9 · 15 min. Find out what happens to the number of plants when you swap rows and columns.',
			body: 'Use the grid, a pencil and paper. Each square holds one plant. Fill each rectangle without gaps. The first number tells you how many rows, the second how many columns.',
			predict:
				'Draw two rows of three plants and three rows of two. Will one tray hold more plants? Explain your prediction.',
			fair: ['Which tray is a quarter turn of a 2 × 4 tray?', ['4 × 3', '2 × 5', '4 × 2'], 2],
			method:
				'Choose A1. Open the rectangle tool, choose two rows and three columns, and fill them. Check the count by adding 3 + 3. In B1 make three rows and two columns.',
			measure:
				'Make 2 × 4 in A2 and 4 × 2 in B2. Then make 2 × 5 in A3 and 5 × 2 in B3. Write two multiplication equations for each pair. Compare the number of filled squares in each pair.',
			evidence: [
				'In one example A has three rows of four plants and B has four rows of three. How many plants fit in each tray?',
				['7', '12', '16'],
				1
			],
			explain:
				'4 + 4 + 4 = 12 and 3 + 3 + 3 + 3 = 12. Turning the tray turns rows into columns. The number of places stays the same. Did the totals match in all three pairs?',
			improve:
				'Replace one pair with a new tray and its rotated partner. Use different numbers from 1 to 6. Predict the result, then check on the grid. What if you leave one space empty?'
		}
	},
	'10-12': {
		lv: {
			title: 'Dārzs ar īsāko žogu',
			description:
				'10–12 gadi · 25 min. Izplāno 12 m² dārzu un meklē formu, kurai vajag vismazāk žoga.',
			body: 'Izmanto režģi un papīru skicēm. Vienas rūtiņas mala ir 1 m, laukums ir 1 m². Katram dārzam jābūt vienotam, bez caurumiem. Rūtiņām jāsaskaras ar malām. Katru brīvo malu norobežo ar žogu.',
			predict:
				'Salīdzini 2 × 6 un 3 × 4 taisnstūrus. Kuram būs īsāks žogs? Pirms zīmēšanas aprēķini abus perimetrus.',
			fair: [
				'Kura prasība jāievēro visos variantos, lai salīdzinātu formas?',
				['Vienmēr tieši 12 rūtiņas', 'Vienmēr tieši 12 brīvas malas', 'Vienāds rindu skaits'],
				0
			],
			method:
				'A1 aizpildi 2 × 6 taisnstūri, A2 aizpildi 3 × 4. A3 izveido 4 × 3. Pārbaudi katru perimetru, saskaitot ārējās malas. Kopīgajām malām žogu nevajag.',
			measure:
				'B1 izveido 3 × 4 taisnstūri. Noņem augšējo kreiso stūri un pievieno rūtiņu zem apakšējās rindas otrās rūtiņas. B2 un B3 izveido savus variantus. Pārbaudi, vai katrā ir 12 rūtiņas. Kura derīgā varianta perimetrs ir vismazākais?',
			evidence: [
				'Piemērā diviem 12 m² dārziem vajag 16 m un 14 m žoga. Viens metrs maksā 3 eiro. Cik ietaupīsi, izvēloties īsāko žogu?',
				['2 eiro', '6 eiro', '42 eiro'],
				1
			],
			explain:
				'Ietaupījums ir (16 − 14) × 3 = 6 eiro. Katra kopīga mala samazina brīvo malu kopskaitu par divām. Pagriežot vienu un to pašu dārzu, perimetrs nemainās. Salīdzini A2 un A3.',
			improve:
				'Mēģini B3 samazināt žoga garumu, pārvietojot vienu rūtiņu. Saglabā laukumu. Vai var iztikt ar 12 m? Pamato ar rindu un kolonnu skaitu. Katrā aizņemtā rindā un kolonnā ir vismaz divas brīvas gala malas.'
		},
		ru: {
			title: 'Сад с самой короткой оградой',
			description:
				'10–12 лет · 25 мин. Спроектируй сад площадью 12 м² и найди форму, для которой нужно меньше всего ограды.',
			body: 'Используй сетку и бумагу для эскизов. Сторона клетки равна 1 м, площадь равна 1 м². Сад должен быть единым, без отверстий. Клетки соединяются сторонами. Каждую свободную сторону нужно оградить.',
			predict:
				'Сравни прямоугольники 2 × 6 и 3 × 4. Где ограда будет короче? Вычисли оба периметра до построения.',
			fair: [
				'Какое условие нужно соблюдать во всех вариантах, чтобы сравнить формы?',
				['Всегда ровно 12 клеток', 'Всегда ровно 12 свободных сторон', 'Одинаковое число рядов'],
				0
			],
			method:
				'Заполни прямоугольник 2 × 6 в A1, 3 × 4 в A2 и 4 × 3 в A3. Проверь каждый периметр, посчитав внешние стороны. Между соседними клетками ограда не нужна.',
			measure:
				'В B1 заполни прямоугольник 3 × 4. Убери верхнюю левую клетку и добавь одну под второй клеткой нижнего ряда. В B2 и B3 придумай свои формы. Проверь, что в каждой 12 клеток. У какого подходящего варианта самый маленький периметр?',
			evidence: [
				'В примере для двух садов площадью 12 м² нужно 16 м и 14 м ограды. Один метр стоит 3 евро. Сколько можно сэкономить, выбрав более короткую ограду?',
				['2 евро', '6 евро', '42 евро'],
				1
			],
			explain:
				'Экономия равна (16 − 14) × 3 = 6 евро. Каждая общая сторона уменьшает число свободных сторон на две. При повороте сада периметр не меняется. Сравни A2 и A3.',
			improve:
				'Попробуй уменьшить периметр B3, переместив одну клетку. Сохрани площадь. Хватит ли 12 м ограды? Обоснуй ответ числом рядов и столбцов. В каждом занятом ряду и столбце есть хотя бы две свободные крайние стороны.'
		},
		en: {
			title: 'The shortest garden fence',
			description:
				'Ages 10–12 · 25 min. Design a 12 m² garden and look for the shape that needs the least fencing.',
			body: 'Use the grid and paper for sketches. Each square has sides of 1 m and an area of 1 m². Each garden must be one connected shape without holes. Squares must touch along edges. Fence every exposed edge.',
			predict:
				'Compare a 2 × 6 rectangle with a 3 × 4 rectangle. Which needs less fencing? Calculate both perimeters before drawing.',
			fair: [
				'What must stay fixed when comparing the shapes?',
				['Exactly 12 squares', 'Exactly 12 exposed edges', 'The number of rows'],
				0
			],
			method:
				'Fill a 2 × 6 rectangle in A1, a 3 × 4 in A2 and a 4 × 3 in A3. Check each perimeter by counting outside edges. Shared edges need no fence.',
			measure:
				'In B1 fill a 3 × 4 rectangle. Remove the top left square and add a square below the second square of the bottom row. Invent your own designs in B2 and B3. Check that each has 12 squares. Which valid design has the shortest perimeter?',
			evidence: [
				'Two example gardens of 12 m² need 16 m and 14 m of fencing. Each metre costs €3. How much does the shorter fence save?',
				['€2', '€6', '€42'],
				1
			],
			explain:
				'The saving is (16 − 14) × 3 = €6. Every shared edge reduces the total number of exposed edges by two. Rotating the same garden leaves its perimeter unchanged. Compare A2 and A3.',
			improve:
				'Try to reduce the perimeter of B3 by moving one square. Keep the area fixed. Could 12 m of fence be enough? Justify your answer using rows and columns. Every occupied row and column has at least two exposed ends.'
		}
	}
};
