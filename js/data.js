/* ==========================================================================
   Rynek pracy / PL — dane
   Wszystkie serie pochodzą z publikacji GUS, MRPiPS, PFRON i Barometru zawodów
   2026. Szczegółowe źródła: sekcja „Metodologia” w index.html.
   ========================================================================== */

const DATA = (() => {

  /* --- bezrobocie rejestrowane: szereg miesięczny 2024–2026 --- */
  const months = [
    "2024-01","2024-02","2024-03","2024-04","2024-05","2024-06",
    "2024-07","2024-08","2024-09","2024-10","2024-11","2024-12",
    "2025-01","2025-02","2025-03","2025-04","2025-05","2025-06",
    "2025-07","2025-08","2025-09","2025-10","2025-11","2025-12",
    "2026-01","2026-02","2026-03","2026-04","2026-05","2026-06",
    "2026-07","2026-08","2026-09","2026-10"
  ];

  const rateMonthly = [
    5.4,5.4,5.3,5.1,5.0,4.9,5.0,5.0,5.0,4.9,5.0,5.1,
    5.4,5.5,5.4,5.2,5.1,5.1,5.4,5.5,5.6,5.6,5.6,5.7,
    6.0,6.1,6.1,6.0,5.9,5.8,5.8,5.8,5.8,5.8
  ];

  const countMonthly = [
    837.1,845.3,822.2,797.1,776.6,762.2,765.4,772.3,769.6,765.5,774.5,786.2,
    837.6,846.6,829.9,802.7,782.8,797.0,830.8,856.3,866.1,867.3,873.6,887.9,
    934.1,954.9,949.8,934.3,915.9,901.5,906.4,909.5,907.0,905.3
  ];

  /* --- szereg roczny 1990–2026 (grudzień; 2026 — październik) --- */
  const longSeries = [
    [1990,6.5],[1991,12.2],[1992,14.3],[1993,16.4],[1994,16.0],[1995,14.9],
    [1996,13.2],[1997,10.3],[1998,10.4],[1999,13.1],[2000,15.1],[2001,17.5],
    [2002,20.0],[2003,20.0],[2004,19.0],[2005,17.6],[2006,14.8],[2007,11.2],
    [2008,9.5],[2009,12.1],[2010,12.4],[2011,12.5],[2012,13.4],[2013,13.4],
    [2014,11.4],[2015,9.7],[2016,8.2],[2017,6.6],[2018,5.8],[2019,5.2],
    [2020,6.3],[2021,5.4],[2022,5.2],[2023,5.1],[2024,5.1],[2025,5.7],[2026,5.8]
  ];

  /* --- województwa, październik 2026 --- */
  const regions = [
    { name: "dolnośląskie",       rate: 5.5, change: 0.3 },
    { name: "kujawsko-pomorskie", rate: 7.7, change: 0.0 },
    { name: "lubelskie",          rate: 8.0, change: 0.1 },
    { name: "lubuskie",           rate: 5.9, change: 0.4 },
    { name: "łódzkie",            rate: 6.4, change: 0.2 },
    { name: "małopolskie",        rate: 5.0, change: 0.4 },
    { name: "mazowieckie",        rate: 4.4, change: 0.1 },
    { name: "opolskie",           rate: 6.2, change: 0.0 },
    { name: "podkarpackie",       rate: 9.0, change: 0.0 },
    { name: "podlaskie",          rate: 7.4, change: 0.1 },
    { name: "pomorskie",          rate: 5.4, change: 0.2 },
    { name: "śląskie",            rate: 4.8, change: 0.5 },
    { name: "świętokrzyskie",     rate: 8.4, change: 0.3 },
    { name: "warmińsko-mazurskie",rate: 9.3, change: 0.3 },
    { name: "wielkopolskie",      rate: 3.8, change: 0.3 },
    { name: "zachodniopomorskie", rate: 7.8, change: 0.4 }
  ];

  const POLAND_RATE = 5.8;

  /* --- struktura bezrobotnych, październik 2026 (tys.) --- */
  const structure = [
    { label: "Bez prawa do zasiłku", value: 795.4, share: 87.9 },
    { label: "Długotrwale bezrobotni", value: 467.3, share: 51.6 },
    { label: "Kobiety", value: 446.2, share: 49.3 },
    { label: "Bez kwalifikacji", value: 306.2, share: 33.8 },
    { label: "W wieku 50+", value: 240.5, share: 26.6 },
    { label: "W wieku do 30 lat", value: 220.6, share: 24.4 },
    { label: "Nigdy nie pracowali", value: 121.3, share: 13.4 },
    { label: "Z niepełnosprawnością", value: 56.7, share: 6.3 },
    { label: "Absolwenci", value: 36.7, share: 4.1 }
  ];

  /* --- struktura wieku ludności (% populacji) --- */
  const ageStructure = {
    years: [1990, 2000, 2010, 2020, 2025, 2030, 2040, 2050, 2060],
    forecastFrom: 5, // indeks, od którego zaczyna się prognoza
    pre:  [29.0, 24.4, 18.8, 18.4, 17.7, 16.8, 15.0, 15.5, 15.6],
    work: [40.1, 39.8, 40.0, 37.1, 34.3, null, null, null, null], // wiek mobilny 18–44
    post: [12.8, 14.8, 16.8, 22.2, 24.2, 25.1, 28.7, 33.7, 35.5]
  };

  /* Udział wieku produkcyjnego ogółem (mobilny + niemobilny) */
  const workingShare = [
    [1990,58.1],[2000,60.4],[2010,64.4],[2020,59.4],[2025,58.1],
    [2030,58.1],[2040,56.4],[2050,50.8],[2060,48.8]
  ];

  /* --- BAEL: stopa bezrobocia według wieku, III kw. 2026 --- */
  const baelAge = [
    { label: "15–24", rate: 12.7 },
    { label: "25–34", rate: 4.5 },
    { label: "35–44", rate: 2.6 },
    { label: "45–89", rate: 2.3 }
  ];

  /* --- Barometr zawodów 2026: zawody deficytowe --- */
  const deficit = [
    { name: "Kierowcy samochodów ciężarowych i ciągników siodłowych", branch: "TSL", counties: 326, change: -5 },
    { name: "Lekarze", branch: "medyczno-opiekuńcza", counties: 323, change: 8 },
    { name: "Psycholodzy i terapeuci", branch: "medyczno-opiekuńcza", counties: 309, change: -25 },
    { name: "Pielęgniarki i położne", branch: "medyczno-opiekuńcza", counties: 287, change: -13 },
    { name: "Spawacze", branch: "produkcyjno-przetwórcza", counties: 274, change: -23 },
    { name: "Pracownicy służb mundurowych", branch: "ochrony i bezpieczeństwa", counties: 260, change: -33 },
    { name: "Elektrycy i energetycy", branch: "elektro-energetyczna", counties: 258, change: -36 },
    { name: "Nauczyciele praktycznej nauki zawodu", branch: "edukacyjna", counties: 256, change: 10 },
    { name: "Nauczyciele przedmiotów zawodowych", branch: "edukacyjna", counties: 252, change: -15 },
    { name: "Operatorzy i mechanicy sprzętu do robót ziemnych", branch: "budowlana", counties: 252, change: -11 },
    { name: "Nauczyciele szkół specjalnych i oddziałów integracyjnych", branch: "edukacyjna", counties: 243, change: -8 },
    { name: "Kierowcy autobusów", branch: "TSL", counties: 232, change: -39 },
    { name: "Samodzielni księgowi", branch: "finansowo-prawna", counties: 226, change: -30 },
    { name: "Opiekunowie osoby starszej lub z niepełnosprawnością", branch: "medyczno-opiekuńcza", counties: 202, change: 5 },
    { name: "Magazynierzy", branch: "TSL", counties: 198, change: -15 },
    { name: "Monterzy instalacji budowlanych", branch: "budowlana", counties: 196, change: -14 },
    { name: "Nauczyciele przedmiotów ogólnokształcących i języków obcych", branch: "edukacyjna", counties: 196, change: -11 }
  ];

  const surplus = [
    { name: "technicy ekonomiści", counties: 88, change: -30 },
    { name: "technicy informatycy", counties: 64, change: 13 },
    { name: "pracownicy administracyjni i biurowi", counties: 48, change: 3 },
    { name: "specjaliści ds. badań społeczno-ekonomicznych i analizy danych", counties: 39, change: 16 },
    { name: "specjaliści nauk humanistycznych", counties: 35, change: -3 },
    { name: "pracownicy biur podróży", counties: 30, change: -5 }
  ];

  const branchLabels = {
    "medyczno-opiekuńcza": "Medycyna i opieka",
    "TSL": "Transport i logistyka",
    "edukacyjna": "Edukacja",
    "budowlana": "Budownictwo",
    "produkcyjno-przetwórcza": "Produkcja",
    "ochrony i bezpieczeństwa": "Ochrona",
    "elektro-energetyczna": "Elektroenergetyka",
    "finansowo-prawna": "Finanse i prawo"
  };

  /* --- kolor dla branż (RGB, żeby działał z alpha) --- */
  const branchColors = {
    "medyczno-opiekuńcza": [29, 92, 86],
    "TSL": [184, 66, 28],
    "edukacyjna": [201, 138, 30],
    "budowlana": [91, 107, 122],
    "produkcyjno-przetwórcza": [122, 96, 72],
    "ochrony i bezpieczeństwa": [74, 86, 74],
    "elektro-energetyczna": [140, 90, 130],
    "finansowo-prawna": [70, 108, 126]
  };

  return {
    months, rateMonthly, countMonthly, longSeries,
    regions, POLAND_RATE, structure,
    ageStructure, workingShare, baelAge,
    deficit, surplus, branchLabels, branchColors
  };
})();
