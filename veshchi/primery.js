// НАСТРОЙКИ ДЛЯ ПОКАЗА. Отсюда удобно копировать: взяли блок нужной вещи, поменяли на данные клиента, вставили на его страницу.
// Все студии, люди, цены и свободные места здесь вымышлены.
window.PRIMERY = {

  // ---------- Возраст или уровень ----------
  vozrast_cifra: { vid: 'cifra', vopros: 'Сколько лет ребёнку?', ot: 3, do: 14, nachalo: 7, gruppy: [
    { ot: 3, do: 5, imya: 'Малыши', cvet: '#FFC53D', dni: [1, 3], vremya: '17:00', minut: 45, trener: 'Ирина', cena: 3800, za: 'за 8 занятий', tekst: 'Игра, кувырки, баланс. Мама может сидеть в зале.' },
    { ot: 6, do: 9, imya: 'Младшие', cvet: '#2A8C5A', dni: [2, 4, 6], vremya: '17:30', minut: 60, trener: 'Руслан', cena: 4500, za: 'за 12 занятий', tekst: 'Первый месяц учимся падать, потом броски.' },
    { ot: 10, do: 14, imya: 'Старшие', cvet: '#1F4FA3', dni: [1, 3, 5], vremya: '19:00', minut: 90, trener: 'Артём', cena: 4900, za: 'за 12 занятий', tekst: 'Техника, выносливость и первые соревнования по желанию.' }] },
  vozrast_rostomer: { vid: 'rostomer', vopros: 'Сколько лет танцору?', ot: 4, do: 15, nachalo: 6, knopka: 'Прийти на пробное', gruppy: [
    { ot: 4, do: 6, imya: 'Капельки', dni: [2, 4], vremya: '16:30', minut: 45, trener: 'Соня', cena: 3600, za: 'в месяц', tekst: 'Ритм, осанка, танцы-сказки.' },
    { ot: 7, do: 10, imya: 'Ручейки', dni: [1, 3, 5], vremya: '17:30', minut: 60, trener: 'Вера', cena: 4200, za: 'в месяц', tekst: 'База, растяжка и номер к весне.' },
    { ot: 11, do: 15, imya: 'Реки', dni: [2, 4, 6], vremya: '18:30', minut: 90, trener: 'Вера', cena: 4800, za: 'в месяц', tekst: 'Современный танец, свои постановки.' }] },
  vozrast_uroven: { vid: 'cifra', vopros: 'Как давно вы на пилоне?', ot: 0, do: 4, nachalo: 0, metki: ['Ни разу', 'Пара занятий', 'Полгода', 'Год', 'Больше двух'], podskazka: 'Ведите пальцем', knopka: 'Записаться в эту группу', gruppy: [
    { ot: 0, do: 1, imya: 'Пилон с нуля', cvet: '#FF5C8A', dni: [2, 4], vremya: '19:00', minut: 60, trener: 'Аня', cena: 900, za: 'за занятие', tekst: 'Без растяжки и подготовки. Шорты, футболка и вода.' },
    { ot: 2, do: 3, imya: 'Средний уровень', cvet: '#B14BE0', dni: [1, 3, 6], vremya: '20:00', minut: 75, trener: 'Лера', cena: 900, za: 'за занятие', tekst: 'Связки, перевороты, работа над чистотой.' },
    { ot: 4, do: 4, imya: 'Сильная группа', cvet: '#FFC247', dni: [5], vremya: '20:30', minut: 90, trener: 'Лера', cena: 1100, za: 'за занятие', knopka: 'Записаться на просмотр', tekst: 'Сложные трюки и постановки. Берём после просмотра.' }] },

  // ---------- Сеанс по минутам ----------
  seans_banya: { vid: 'ciferblat', usluga: 'Баня', vopros: 'Что будет за два часа в бане?', nachala: ['11:00', '14:00', '17:00', '20:00'], ed: '°', cena: 6000, za: 'за сеанс, до шести человек', knopka: 'Занять это время', etapy: [
    { min: 15, imya: 'Раздеться и согреться', znach: 24, tekst: 'Простыня, шапка и тапки уже лежат.' },
    { min: 10, imya: 'Первый пар', znach: 55, tekst: 'Нижняя полка, без веника. Привыкаем.' },
    { min: 20, imya: 'Отдых', znach: 24, tekst: 'Травяной чай, спешить некуда.' },
    { min: 10, imya: 'Второй пар', znach: 80, tekst: 'Верхняя полка и веник.' },
    { min: 5, imya: 'Купель', znach: 8, tekst: 'Пять секунд с головой, и сразу жарко.' },
    { min: 60, imya: 'Самовар', znach: 24, tekst: 'Стол ваш до конца сеанса.' }] },
  seans_joga: { vid: 'gora', usluga: 'Первое занятие', vopros: 'Как проходит занятие?', nachala: ['10:00', '19:00'], cena: 600, za: 'первое занятие', knopka: 'Прийти на первое', etapy: [
    { min: 10, imya: 'Дыхание', znach: 1, tekst: 'Садимся, как удобно. Телефоны выключены.' },
    { min: 15, imya: 'Суставы и шея', znach: 3, tekst: 'Разогреваемся медленно, без рывков.' },
    { min: 20, imya: 'Позы стоя', znach: 6, tekst: 'Ноги и баланс. Новичку тренер даст опору.' },
    { min: 12, imya: 'Самая трудная часть', znach: 9, tekst: 'Прогибы. Можно пропустить и полежать.' },
    { min: 18, imya: 'Растяжка лёжа', znach: 3, tekst: 'Тянемся на выдохе, никто не давит.' },
    { min: 15, imya: 'Лежим', znach: 0, tekst: 'Плед и тишина. Ради этого многие и ходят.' }] },

  // ---------- Размер тату ----------
  razmer_list: { vid: 'list', vopros: 'Сколько будет стоить моя тату?', nachalo: 13, stili: [{ imya: 'Линия', k: 1 }, { imya: 'Тени', k: 1.3 }, { imya: 'Цвет', k: 1.6 }], knopka: 'Обсудить эскиз',
    ceny: [[4, 4000, 60], [8, 7000, 120], [12, 12000, 200], [18, 20000, 300], [24, 32000, 420]] },
  razmer_transfer: { vid: 'transfer', vopros: 'Какого размера делать?', do: 20, nachalo: 13, eskizy: [{ imya: 'Кинжал', ris: 'kinzhal' }, { imya: 'Ветка', ris: 'vetka' }], mesta: ['Предплечье', 'Плечо', 'Нога', 'Спина'], knopka: 'Показать мастеру' },

  // ---------- Ресницы и брови ----------
  vzglyad_resnicy: { vid: 'resnicy', vopros: 'Какой эффект мне пойдёт?', dlinnye: { ot: 13, tekst: 'Такую длину мастер сначала примерит на ваши ресницы.' }, obyomy: [{ imya: 'Классика', puchok: 1, cena: 2000, min: 120 }, { imya: '2D', puchok: 2, cena: 2500, min: 150 }, { imya: '3D', puchok: 3, cena: 2900, min: 180 }, { imya: '5D', puchok: 5, cena: 3400, min: 200 }] },
  vzglyad_brovi: { vid: 'brovi', vopros: 'Какую форму бровей сделать?', vybran: 2, podskazka: 'Ведите бусину вверх: изгиб станет круче', obyomy: [
    { imya: 'Сейчас', cena: 0, min: 0, gustota: .6, lishnie: 1 }, { imya: 'Коррекция', cena: 800, min: 30, gustota: .6 }, { imya: 'Коррекция и цвет', cena: 1300, min: 50, gustota: .85, ton: .34 }, { imya: 'Ламинирование', cena: 2000, min: 60, vverh: .8, ton: .12 }] },

  // ---------- Ногти ----------
  nogti_ruka: { vid: 'ruka', vopros: 'Какую форму и длину взять?' },
  nogti_veer: { vid: 'veer', vopros: 'Какой цвет выбрать?', cvet: 3, nachalo: 8, forma0: 3, cveta: [{ imya: 'Лёд', c: '#cfe0ea' }, { imya: 'Незабудка', c: '#7f9fd6' }, { imya: 'Черника', c: '#3a3470' }, { imya: 'Ежевика', c: '#6a2c70' }, { imya: 'Малина', c: '#c02e63' }, { imya: 'Персик', c: '#f2a68a' }, { imya: 'Лимон', c: '#f3dc6b' }] },

  // ---------- Барбершоп ----------
  mashinka_zony: { vid: 'mashinka', vopros: 'Как объяснить барберу, что я хочу?', volosy: '#5A3A22' },
  mashinka_fejd: { vid: 'fejd', vopros: 'Низкий, средний или высокий фейд?', nasadka: 0, nasadki: [{ mm: .5 }, { mm: 1.5 }, { mm: 3 }], knopka: 'Записаться на фейд' },

  // ---------- Расписание и места ----------
  raspisanie_joga: { vid: 'dni', mesta: 'kovriki', vopros: 'Когда есть место?', vperedi: 'Преподаватель', knopka: 'Занять коврик', zanyatiya: [
    { den: 1, vremya: '10:00', minut: 75, imya: 'Мягкая йога', trener: 'Ольга', cena: 600, vsego: 8, zanyato: 3 }, { den: 1, vremya: '19:00', minut: 75, imya: 'Хатха', trener: 'Ольга', cena: 600, vsego: 8, zanyato: 6 },
    { den: 2, vremya: '18:30', minut: 60, imya: 'Йога для спины', trener: 'Дарья', cena: 600, vsego: 8, zanyato: 5 }, { den: 3, vremya: '10:00', minut: 75, imya: 'Мягкая йога', trener: 'Ольга', cena: 600, vsego: 8, zanyato: 2 },
    { den: 3, vremya: '19:00', minut: 75, imya: 'Хатха', trener: 'Ольга', cena: 600, vsego: 8, zanyato: 8 }, { den: 4, vremya: '18:30', minut: 60, imya: 'Йога для спины', trener: 'Дарья', cena: 600, vsego: 8, zanyato: 4 },
    { den: 5, vremya: '19:00', minut: 75, imya: 'Хатха', trener: 'Ольга', cena: 600, vsego: 8, zanyato: 4 }, { den: 6, vremya: '11:00', minut: 90, imya: 'Долгая практика', trener: 'Дарья', cena: 800, vsego: 8, zanyato: 1 }] },
  raspisanie_pilon: { vid: 'setka', mesta: 'pilony', vRyad: 6, vopros: 'Где есть свободный пилон?', vperedi: 'Ведёт', knopka: 'Занять пилон', zanyatiya: [
    { den: 1, vremya: '18:00', minut: 60, imya: 'Растяжка', mesta: 'kovriki', knopka: 'Занять коврик', trener: 'Аня', cena: 700, vsego: 6, zanyato: 2, cvet: '#8f7bff' }, { den: 1, vremya: '20:00', minut: 75, imya: 'Средний уровень', trener: 'Лера', cena: 900, vsego: 6, zanyato: 4 },
    { den: 2, vremya: '19:00', minut: 60, imya: 'Пилон с нуля', trener: 'Аня', cena: 900, vsego: 6, zanyato: 3 }, { den: 3, vremya: '18:00', minut: 60, imya: 'Растяжка', mesta: 'kovriki', knopka: 'Занять коврик', trener: 'Аня', cena: 700, vsego: 6, zanyato: 1, cvet: '#8f7bff' },
    { den: 3, vremya: '20:00', minut: 75, imya: 'Средний уровень', trener: 'Лера', cena: 900, vsego: 6, zanyato: 5 }, { den: 4, vremya: '19:00', minut: 60, imya: 'Пилон с нуля', trener: 'Аня', cena: 900, vsego: 6, zanyato: 2 },
    { den: 5, vremya: '20:00', minut: 90, imya: 'Сильная группа', trener: 'Лера', cena: 1100, vsego: 6, zanyato: 3 }, { den: 6, vremya: '12:00', minut: 75, imya: 'Экзот', trener: 'Лера', cena: 900, vsego: 6, zanyato: 4 }] },

  // ---------- Абонемент ----------
  abonement_bilet: { vid: 'bilet', probit: 'Пробить занятие', vopros: 'Какой абонемент мне взять?', nachalo: 2, srok: 30, pakety: [{ n: 1, cena: 700 }, { n: 4, cena: 2600 }, { n: 8, cena: 4500 }, { n: 12, cena: 6000 }, { n: 16, cena: 7500, dnej: 60 }] },
  abonement_shtampy: { vid: 'shtampy', probit: 'Отметить визит', vopros: 'Сколько занятий брать?', studiya: 'Танцы на Лесной', nachalo: 1, srok: 30, raz0: 0, pakety: [{ n: 4, cena: 2400 }, { n: 8, cena: 4200 }, { n: 12, cena: 5700 }] },

  // ---------- Гостиница и домики ----------
  nomera_dom: { vid: 'fasad', vopros: 'Какой номер свободен и что из окна?', dom: 'Гостевой дом «Причал»', skidki: [{ ot: 5, proc: 10 }], sezony: [{ ot: '12-30', do: '01-08', k: 1.5 }], nomera: [
    { nomer: '1', etazh: 1, imya: 'Двухместный во двор', cena: 2900, tekst: 'Тихо, рядом кухня. Из окна яблони.' }, { nomer: '2', etazh: 1, imya: 'Двухместный во двор', cena: 2900, zanyat: true }, { nomer: '3', etazh: 1, imya: 'Семейный', cena: 4200, tekst: 'Две комнаты, детская кроватка по просьбе.' },
    { nomer: '4', etazh: 2, imya: 'С видом на реку', cena: 3900, zanyat: true }, { nomer: '5', etazh: 2, imya: 'С видом на реку', cena: 3900, tekst: 'Балкон, по утрам солнце.' }, { nomer: '6', etazh: 2, imya: 'Угловой люкс', cena: 5600, tekst: 'Окна на реку и на закат, ванна.' }] },
  nomera_uchastok: { vid: 'plan', vopros: 'Какой домик выбрать?', knopka: 'Забронировать домик', nochej: 3, primer: 'Свободные домики показаны для примера', nomera: [
    { nomer: 'Берег', x: 62, y: 22, imya: 'Дом «Берег»', cena: 8900, tekst: 'У самой воды, свой мостик. На четверых.' }, { nomer: 'Сосна', x: 18, y: 40, imya: 'Дом «Сосна»', cena: 6500, tekst: 'Под соснами, печка. На двоих.' }, { nomer: 'Кедр', x: 84, y: 48, imya: 'Дом «Кедр»', cena: 7200, zanyat: true },
    { nomer: 'Поляна', x: 28, y: 76, imya: 'Дом «Поляна»', cena: 5900, tekst: 'Место под мангал и гамак. На троих.' }, { nomer: 'С баней', x: 80, y: 82, imya: 'Дом с баней', cena: 11000, tekst: 'Баня топится к приезду. На шестерых.' }] },

  // ---------- Сертификат ----------
  sertifikat_lenta: { vid: 'lenta', vopros: 'Что подарить, если не знаю что?', studiya: 'Студия «Лён»', nachalo: 3500, uslugi: [{ imya: 'Маникюр', cena: 2000 }, { imya: 'Ресницы', cena: 2500 }, { imya: 'Массаж, час', cena: 3500 }, { imya: 'День на двоих', cena: 9000 }] },
  sertifikat_list: { vid: 'list', vopros: 'На сколько хватит сертификата?', studiya: 'Мастерская «Игла»', ot: 3000, do: 30000, shag: 1000, nachalo: 7000, srok: '1 год', uslugi: [{ imya: 'Тату до 5 см', cena: 4000 }, { imya: 'Тату с ладонь', cena: 7000 }, { imya: 'Сеанс, 4 часа', cena: 14000 }, { imya: 'Рукав, первый день', cena: 25000 }] }
};
