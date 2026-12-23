/**
 * room-switch-card — smart plugs of a Home Assistant area with their power draw.
 * Uses src/shared.js. https://github.com/juju35/ha-room-card
 */

// ── i18n ─────────────────────────────────────────────────────────────────────
const RW_I18N = {
  en: {
    title: "Plugs",
    ed_columns_helper: "Mini card: columns of the zoomed-in view",
    all_off: "All off",
    on_one: "{n} on",
    on_many: "{n} on",
    no_plugs: "No plug",
    ed_navigation_path_helper: "Dashboard opened when tapping the title, e.g. /energy",
    ed_only_on: "Hide plugs that are off",
    ed_only_on_helper: "Only the plugs that are on stay visible",
    ed_hide_when_off: "Hide the card when everything is off",
    ed_hide_when_off_helper: "The card only appears when a plug is on",
    ed_show_power: "Show power draw",
    ed_show_power_helper: "Read from the power sensor of each plug",
    ed_overload_power: "Overload threshold",
    ed_overload_power_helper: "Total power of the plugs from which the header warns, in W (0: never)",
    ed_all_off_button_helper: "Tapping the status pill turns every plug of the card off",
    ed_include: "Plugs and switches to add",
    ed_include_helper: "From another room or without one, or a switch not recognised as a plug",
    ed_exclude: "Plugs to exclude",
    locked: "Locked: cannot be switched from the card",
    members: "Plugs of the group",
    ed_show_members: "Plugs of the groups",
    ed_show_members_helper: "A chevron on each group unfolds its plugs, switchable one by one",
    ed_read_only: "Read only",
    ed_read_only_helper: "Plugs show their state and power draw, but cannot be switched from the card",
    ed_locked: "Plugs that cannot be switched",
    ed_locked_helper: "Their state and power draw stay; a tap opens their details and “Turn everything off” leaves them on (a router, a fridge)",
    ed_entities_helper: "Replaces the automatic discovery: entity IDs, or {entity, name, icon, power}, power being the entity of its power sensor",
  },
  fr: {
    title: "Prises",
    ed_columns_helper: "Mini-carte : colonnes de la vue zoomée",
    all_off: "Tout est éteint",
    on_one: "{n} allumée",
    on_many: "{n} allumées",
    no_plugs: "Aucune prise",
    ed_navigation_path_helper: "Tableau de bord ouvert au tap sur le titre, par exemple /energy",
    ed_only_on: "Masquer les prises éteintes",
    ed_only_on_helper: "Seules les prises allumées restent affichées",
    ed_hide_when_off: "Masquer la carte quand tout est éteint",
    ed_hide_when_off_helper: "La carte n'apparaît que si une prise est allumée",
    ed_show_power: "Afficher la consommation",
    ed_show_power_helper: "Lue sur le capteur de puissance de chaque prise",
    ed_overload_power: "Seuil de surcharge",
    ed_overload_power_helper: "Puissance totale des prises à partir de laquelle l'en-tête alerte, en W (0 : jamais)",
    ed_all_off_button_helper: "Un tap sur la pastille éteint toutes les prises de la carte",
    ed_include: "Prises et interrupteurs à ajouter",
    ed_include_helper: "D'une autre pièce ou sans pièce, ou un interrupteur non reconnu comme prise",
    ed_exclude: "Prises à exclure",
    locked: "Protégée : ne peut pas être commutée depuis la carte",
    members: "Prises du groupe",
    ed_show_members: "Prises des groupes",
    ed_show_members_helper: "Un chevron sur chaque groupe déplie ses prises, commutables une par une",
    ed_read_only: "Lecture seule",
    ed_read_only_helper: "Les prises affichent leur état et leur consommation, sans pouvoir être allumées ou éteintes depuis la carte",
    ed_locked: "Prises protégées",
    ed_locked_helper: "Leur état et leur consommation restent affichés ; un tap ouvre leurs détails et « Tout éteindre » les laisse allumées (box internet, frigo)",
    ed_entities_helper: "Remplace la découverte automatique : des identifiants d'entités, ou {entity, name, icon, power}, power étant l'entité de son capteur de puissance",
  },
  de: {
    title: "Steckdosen",
    ed_columns_helper: "Mini-Karte: Spalten der vergrößerten Ansicht",
    all_off: "Alles aus",
    on_one: "{n} an",
    on_many: "{n} an",
    no_plugs: "Keine Steckdose",
    ed_navigation_path_helper: "Dashboard, das beim Tippen auf den Titel geöffnet wird, z. B. /energy",
    ed_only_on: "Ausgeschaltete Steckdosen ausblenden",
    ed_only_on_helper: "Nur eingeschaltete Steckdosen bleiben sichtbar",
    ed_hide_when_off: "Karte ausblenden, wenn alles aus ist",
    ed_hide_when_off_helper: "Die Karte erscheint nur, wenn eine Steckdose an ist",
    ed_show_power: "Leistungsaufnahme anzeigen",
    ed_show_power_helper: "Vom Leistungssensor jeder Steckdose gelesen",
    ed_overload_power: "Überlastschwelle",
    ed_overload_power_helper: "Gesamtleistung der Steckdosen, ab der der Kopfbereich warnt, in W (0: nie)",
    ed_all_off_button_helper: "Tippen auf die Statusanzeige schaltet alle Steckdosen der Karte aus",
    ed_include: "Hinzuzufügende Steckdosen und Schalter",
    ed_include_helper: "Aus einem anderen Raum oder ohne Raum, oder ein Schalter, der nicht als Steckdose erkannt wird",
    ed_exclude: "Auszuschließende Steckdosen",
    locked: "Gesperrt: kann nicht über die Karte geschaltet werden",
    members: "Steckdosen der Gruppe",
    ed_show_members: "Steckdosen der Gruppen",
    ed_show_members_helper: "Ein Pfeil an jeder Gruppe klappt ihre Steckdosen aus, einzeln schaltbar",
    ed_read_only: "Nur lesen",
    ed_read_only_helper: "Die Steckdosen zeigen Zustand und Verbrauch, lassen sich aber nicht über die Karte schalten",
    ed_locked: "Gesperrte Steckdosen",
    ed_locked_helper: "Zustand und Verbrauch bleiben sichtbar; ein Tippen öffnet die Details, „Alles ausschalten“ lässt sie an (Router, Kühlschrank)",
    ed_entities_helper: "Ersetzt die automatische Erkennung: Entitäts-IDs oder {entity, name, icon, power}, wobei power die Entität ihres Leistungssensors ist",
  },
  es: {
    title: "Enchufes",
    ed_columns_helper: "Minitarjeta: columnas de la vista ampliada",
    all_off: "Todo apagado",
    on_one: "{n} encendido",
    on_many: "{n} encendidos",
    no_plugs: "Ningún enchufe",
    ed_navigation_path_helper: "Panel que se abre al tocar el título, p. ej. /energy",
    ed_only_on: "Ocultar los enchufes apagados",
    ed_only_on_helper: "Solo quedan visibles los enchufes encendidos",
    ed_hide_when_off: "Ocultar la tarjeta cuando todo está apagado",
    ed_hide_when_off_helper: "La tarjeta solo aparece cuando hay un enchufe encendido",
    ed_show_power: "Mostrar el consumo",
    ed_show_power_helper: "Leído del sensor de potencia de cada enchufe",
    ed_overload_power: "Umbral de sobrecarga",
    ed_overload_power_helper: "Potencia total de los enchufes a partir de la cual avisa el encabezado, en W (0: nunca)",
    ed_all_off_button_helper: "Al tocar el indicador de estado se apagan todos los enchufes de la tarjeta",
    ed_include: "Enchufes e interruptores a añadir",
    ed_include_helper: "De otra habitación o sin habitación, o un interruptor no reconocido como enchufe",
    ed_exclude: "Enchufes a excluir",
    locked: "Bloqueado: no se puede conmutar desde la tarjeta",
    members: "Enchufes del grupo",
    ed_show_members: "Enchufes de los grupos",
    ed_show_members_helper: "Una flecha en cada grupo despliega sus enchufes, conmutables uno a uno",
    ed_read_only: "Solo lectura",
    ed_read_only_helper: "Los enchufes muestran su estado y consumo, pero no se pueden encender ni apagar desde la tarjeta",
    ed_locked: "Enchufes bloqueados",
    ed_locked_helper: "Su estado y consumo siguen visibles; un toque abre sus detalles y «Apagar todo» los deja encendidos (router, nevera)",
    ed_entities_helper: "Sustituye la detección automática: IDs de entidad, o {entity, name, icon, power}, siendo power la entidad de su sensor de potencia",
  },
  sr: {
    title: "Утичнице",
    ed_columns_helper: "Мини картица: колоне у увећаном приказу",
    all_off: "Све искључено",
    on_one: "{n} укључена",
    on_few: "{n} укључене",
    on_many: "{n} укључених",
    no_plugs: "Нема утичница",
    ed_navigation_path_helper: "Контролна табла која се отвара додиром на наслов, нпр. /energy",
    ed_only_on: "Сакриј утичнице које су искључене",
    ed_only_on_helper: "Остаће видљиве само утичнице које су укључене",
    ed_hide_when_off: "Сакриј картицу када је све искључено",
    ed_hide_when_off_helper: "Картица се приказује само када је нека утичница укључена",
    ed_show_power: "Прикажи потрошњу енергије",
    ed_show_power_helper: "Очитава се са сензора снаге сваке утичнице",
    ed_overload_power: "Праг преоптерећења",
    ed_overload_power_helper: "Укупна снага утичница од које заглавље упозорава, у W (0: никад)",
    ed_all_off_button_helper: "Додир на статусну пилулу искључује све утичнице на картици",
    ed_include: "Утичнице и прекидачи за додавање",
    ed_include_helper: "Из друге просторије или без ње, или прекидач који није препознат као утичница",
    ed_exclude: "Изостави утичнице",
    locked: "Закључано: не може се укључити ни искључити са картице",
    members: "Утичнице групе",
    ed_show_members: "Утичнице група",
    ed_show_members_helper: "Стрелица на свакој групи приказује њене утичнице, које се укључују појединачно",
    ed_read_only: "Само читање",
    ed_read_only_helper: "Утичнице приказују стање и потрошњу, али се не могу укључити ни искључити са картице",
    ed_locked: "Закључане утичнице",
    ed_locked_helper: "Стање и потрошња остају видљиви; додир отвара детаље, а „Искључи све“ их оставља укљученима (рутер, фрижидер)",
    ed_entities_helper:
      "Замењује аутоматско проналажење: ID-ови ентитета или {entity, name, icon, power}, где је power ентитет сензора снаге утичнице",
  },
  "sr-Latn": {
    title: "Utičnice",
    ed_columns_helper: "Mini kartica: kolone u uvećanom prikazu",
    all_off: "Sve isključeno",
    on_one: "{n} uključena",
    on_few: "{n} uključene",
    on_many: "{n} uključenih",
    no_plugs: "Nema utičnica",
    ed_navigation_path_helper: "Kontrolna tabla koja se otvara dodirom na naslov, npr. /energy",
    ed_only_on: "Sakrij utičnice koje su isključene",
    ed_only_on_helper: "Ostaće vidljive samo utičnice koje su uključene",
    ed_hide_when_off: "Sakrij karticu kada je sve isključeno",
    ed_hide_when_off_helper: "Kartica se prikazuje samo kada je neka utičnica uključena",
    ed_show_power: "Prikaži potrošnju energije",
    ed_show_power_helper: "Očitava se sa senzora snage svake utičnice",
    ed_overload_power: "Prag preopterećenja",
    ed_overload_power_helper: "Ukupna snaga utičnica od koje zaglavlje upozorava, u W (0: nikad)",
    ed_all_off_button_helper: "Dodir na statusnu pilulu isključuje sve utičnice na kartici",
    ed_include: "Utičnice i prekidači za dodavanje",
    ed_include_helper: "Iz druge prostorije ili bez nje, ili prekidač koji nije prepoznat kao utičnica",
    ed_exclude: "Izostavi utičnice",
    locked: "Zaključano: ne može se uključiti ni isključiti sa kartice",
    members: "Utičnice grupe",
    ed_show_members: "Utičnice grupa",
    ed_show_members_helper: "Strelica na svakoj grupi prikazuje njene utičnice, koje se uključuju pojedinačno",
    ed_read_only: "Samo čitanje",
    ed_read_only_helper: "Utičnice prikazuju stanje i potrošnju, ali se ne mogu uključiti ni isključiti sa kartice",
    ed_locked: "Zaključane utičnice",
    ed_locked_helper: "Stanje i potrošnja ostaju vidljivi; dodir otvara detalje, a „Isključi sve“ ih ostavlja uključenima (ruter, frižider)",
    ed_entities_helper:
      "Zamenjuje automatsko pronalaženje: ID-ovi entiteta ili {entity, name, icon, power}, gde je power entitet senzora snage utičnice",
  },
  it: {
    title: "Prese",
    ed_columns_helper: "Mini scheda: colonne della vista ingrandita",
    all_off: "Tutto spento",
    on_one: "{n} accesa",
    on_many: "{n} accese",
    no_plugs: "Nessuna presa",
    ed_navigation_path_helper: "Plancia aperta toccando il titolo, ad es. /energy",
    ed_only_on: "Nascondi le prese spente",
    ed_only_on_helper: "Restano visibili solo le prese accese",
    ed_hide_when_off: "Nascondi la scheda quando tutto è spento",
    ed_hide_when_off_helper: "La scheda appare solo quando una presa è accesa",
    ed_show_power: "Mostra il consumo",
    ed_show_power_helper: "Letto dal sensore di potenza di ogni presa",
    ed_overload_power: "Soglia di sovraccarico",
    ed_overload_power_helper: "Potenza totale delle prese oltre la quale l'intestazione avvisa, in W (0: mai)",
    ed_all_off_button_helper: "Toccando l'indicatore di stato si spengono tutte le prese della scheda",
    ed_include: "Prese e interruttori da aggiungere",
    ed_include_helper: "Da un'altra stanza o senza stanza, oppure un interruttore non riconosciuto come presa",
    ed_exclude: "Prese da escludere",
    locked: "Bloccata: non può essere commutata dalla scheda",
    members: "Prese del gruppo",
    ed_show_members: "Prese dei gruppi",
    ed_show_members_helper: "Una freccia su ogni gruppo mostra le sue prese, commutabili una per una",
    ed_read_only: "Sola lettura",
    ed_read_only_helper: "Le prese mostrano stato e consumo, ma non possono essere accese o spente dalla scheda",
    ed_locked: "Prese bloccate",
    ed_locked_helper: "Stato e consumo restano visibili; un tocco apre i dettagli e «Spegni tutto» le lascia accese (router, frigorifero)",
    ed_entities_helper: "Sostituisce il rilevamento automatico: ID entità o {entity, name, icon, power}, dove power è l'entità del suo sensore di potenza",
  },
  nl: {
    title: "Stekkers",
    ed_columns_helper: "Minikaart: kolommen van de vergrote weergave",
    all_off: "Alles uit",
    on_one: "{n} aan",
    on_many: "{n} aan",
    no_plugs: "Geen stekkers",
    ed_navigation_path_helper: "Dashboard dat opent bij een tik op de titel, bijv. /energy",
    ed_only_on: "Uitgeschakelde stekkers verbergen",
    ed_only_on_helper: "Alleen ingeschakelde stekkers blijven zichtbaar",
    ed_hide_when_off: "Kaart verbergen als alles uit is",
    ed_hide_when_off_helper: "De kaart verschijnt alleen als er een stekker aan is",
    ed_show_power: "Stroomverbruik tonen",
    ed_show_power_helper: "Gelezen van de vermogenssensor van elke stekker",
    ed_overload_power: "Overbelastingsdrempel",
    ed_overload_power_helper: "Totaal vermogen van de stekkers vanaf waar de koptekst waarschuwt, in W (0: nooit)",
    ed_all_off_button_helper: "Een tik op de statusindicator schakelt alle stekkers van de kaart uit",
    ed_include: "Toe te voegen stekkers en schakelaars",
    ed_include_helper: "Uit een andere ruimte of zonder ruimte, of een schakelaar die niet als stekker wordt herkend",
    ed_exclude: "Uit te sluiten stekkers",
    locked: "Vergrendeld: kan niet vanaf de kaart worden geschakeld",
    members: "Stekkers van de groep",
    ed_show_members: "Stekkers van de groepen",
    ed_show_members_helper: "Een pijl op elke groep klapt de stekkers uit, die apart te schakelen zijn",
    ed_read_only: "Alleen-lezen",
    ed_read_only_helper: "De stekkers tonen hun status en verbruik, maar kunnen niet vanaf de kaart worden geschakeld",
    ed_locked: "Vergrendelde stekkers",
    ed_locked_helper: "Status en verbruik blijven zichtbaar; een tik opent de details en ‘Alles uit’ laat ze aan (router, koelkast)",
    ed_entities_helper: "Vervangt de automatische detectie: entiteit-ID's of {entity, name, icon, power}, waarbij power de entiteit van de vermogenssensor is",
  },
  pt: {
    title: "Tomadas",
    ed_columns_helper: "Minicartão: colunas da vista ampliada",
    all_off: "Tudo desligado",
    on_one: "{n} ligada",
    on_many: "{n} ligadas",
    no_plugs: "Nenhuma tomada",
    ed_navigation_path_helper: "Painel aberto ao tocar no título, p. ex. /energy",
    ed_only_on: "Ocultar as tomadas desligadas",
    ed_only_on_helper: "Só ficam visíveis as tomadas ligadas",
    ed_hide_when_off: "Ocultar o cartão quando está tudo desligado",
    ed_hide_when_off_helper: "O cartão só aparece quando há uma tomada ligada",
    ed_show_power: "Mostrar o consumo",
    ed_show_power_helper: "Lido do sensor de potência de cada tomada",
    ed_overload_power: "Limite de sobrecarga",
    ed_overload_power_helper: "Potência total das tomadas a partir da qual o cabeçalho avisa, em W (0: nunca)",
    ed_all_off_button_helper: "Tocar no indicador de estado desliga todas as tomadas do cartão",
    ed_include: "Tomadas e interruptores a adicionar",
    ed_include_helper: "De outra divisão ou sem divisão, ou um interruptor não reconhecido como tomada",
    ed_exclude: "Tomadas a excluir",
    locked: "Bloqueada: não pode ser comutada a partir do cartão",
    members: "Tomadas do grupo",
    ed_show_members: "Tomadas dos grupos",
    ed_show_members_helper: "Uma seta em cada grupo mostra as suas tomadas, comutáveis uma a uma",
    ed_read_only: "Só de leitura",
    ed_read_only_helper: "As tomadas mostram o estado e o consumo, mas não podem ser ligadas ou desligadas a partir do cartão",
    ed_locked: "Tomadas bloqueadas",
    ed_locked_helper: "O estado e o consumo continuam visíveis; um toque abre os detalhes e «Desligar tudo» deixa-as ligadas (router, frigorífico)",
    ed_entities_helper: "Substitui a deteção automática: IDs de entidade, ou {entity, name, icon, power}, sendo power a entidade do seu sensor de potência",
  },
  pl: {
    title: "Gniazdka",
    ed_columns_helper: "Minikarta: kolumny widoku powiększonego",
    all_off: "Wyłączone",
    on_one: "Włączone: {n}",
    on_many: "Włączone: {n}",
    no_plugs: "Brak gniazdek",
    ed_navigation_path_helper: "Dashboard otwierany po dotknięciu tytułu, np. /energy",
    ed_only_on: "Ukryj wyłączone gniazdka",
    ed_only_on_helper: "Widoczne pozostają tylko włączone gniazdka",
    ed_hide_when_off: "Ukryj kartę, gdy wszystko jest wyłączone",
    ed_hide_when_off_helper: "Karta pojawia się tylko, gdy jakieś gniazdko jest włączone",
    ed_show_power: "Pokaż pobór mocy",
    ed_show_power_helper: "Odczytywany z czujnika mocy każdego gniazdka",
    ed_overload_power: "Próg przeciążenia",
    ed_overload_power_helper: "Łączna moc gniazdek, od której nagłówek ostrzega, w W (0: nigdy)",
    ed_all_off_button_helper: "Dotknięcie wskaźnika stanu wyłącza wszystkie gniazdka na karcie",
    ed_include: "Gniazdka i przełączniki do dodania",
    ed_include_helper: "Z innego pomieszczenia lub bez pomieszczenia albo przełącznik nierozpoznany jako gniazdko",
    ed_exclude: "Gniazdka do wykluczenia",
    locked: "Zablokowane: nie można przełączyć z karty",
    members: "Gniazdka grupy",
    ed_show_members: "Gniazdka grup",
    ed_show_members_helper: "Strzałka na każdej grupie rozwija jej gniazdka, przełączane pojedynczo",
    ed_read_only: "Tylko odczyt",
    ed_read_only_helper: "Gniazdka pokazują stan i pobór mocy, ale nie można ich włączyć ani wyłączyć z karty",
    ed_locked: "Zablokowane gniazdka",
    ed_locked_helper: "Stan i pobór mocy pozostają widoczne; dotknięcie otwiera szczegóły, a „Wyłącz wszystko” zostawia je włączone (router, lodówka)",
    ed_entities_helper: "Zastępuje automatyczne wykrywanie: identyfikatory encji lub {entity, name, icon, power}, gdzie power to encja czujnika mocy gniazdka",
  },
  ro: {
    title: "Prize",
    ed_columns_helper: "Mini-card: coloanele vizualizării mărite",
    all_off: "Totul oprit",
    on_one: "Pornite: {n}",
    on_many: "Pornite: {n}",
    no_plugs: "Nicio priză",
    ed_navigation_path_helper: "Tablou de bord deschis la atingerea titlului, de ex. /energy",
    ed_only_on: "Ascunde prizele oprite",
    ed_only_on_helper: "Rămân vizibile doar prizele pornite",
    ed_hide_when_off: "Ascunde cardul când totul e oprit",
    ed_hide_when_off_helper: "Cardul apare doar când o priză e pornită",
    ed_show_power: "Afișează consumul",
    ed_show_power_helper: "Citit de la senzorul de putere al fiecărei prize",
    ed_overload_power: "Prag de suprasarcină",
    ed_overload_power_helper: "Puterea totală a prizelor de la care antetul avertizează, în W (0: niciodată)",
    ed_all_off_button_helper: "Atingerea indicatorului de stare oprește toate prizele cardului",
    ed_include: "Prize și întrerupătoare de adăugat",
    ed_include_helper: "Din altă cameră sau fără cameră, ori un întrerupător nerecunoscut ca priză",
    ed_exclude: "Prize excluse",
    locked: "Blocată: nu poate fi comutată din card",
    members: "Prizele grupului",
    ed_show_members: "Prizele grupurilor",
    ed_show_members_helper: "O săgeată pe fiecare grup îi desfășoară prizele, comutabile una câte una",
    ed_read_only: "Doar citire",
    ed_read_only_helper: "Prizele își arată starea și consumul, dar nu pot fi pornite sau oprite din card",
    ed_locked: "Prize blocate",
    ed_locked_helper: "Starea și consumul rămân vizibile; o atingere deschide detaliile, iar „Oprește tot” le lasă pornite (router, frigider)",
    ed_entities_helper: "Înlocuiește detectarea automată: ID-uri de entitate sau {entity, name, icon, power}, power fiind entitatea senzorului său de putere",
  },
  da: {
    title: "Stik",
    ed_columns_helper: "Minikort: kolonner i den forstørrede visning",
    all_off: "Alt slukket",
    on_one: "{n} tændt",
    on_many: "{n} tændte",
    no_plugs: "Ingen stikkontakter",
    ed_navigation_path_helper: "Dashboard, der åbnes ved tryk på titlen, f.eks. /energy",
    ed_only_on: "Skjul slukkede stikkontakter",
    ed_only_on_helper: "Kun de tændte stikkontakter forbliver synlige",
    ed_hide_when_off: "Skjul kortet, når alt er slukket",
    ed_hide_when_off_helper: "Kortet vises kun, når en stikkontakt er tændt",
    ed_show_power: "Vis strømforbrug",
    ed_show_power_helper: "Aflæst fra hver stikkontakts effektsensor",
    ed_overload_power: "Overbelastningsgrænse",
    ed_overload_power_helper: "Samlet effekt for stikkene, hvorfra overskriften advarer, i W (0: aldrig)",
    ed_all_off_button_helper: "Et tryk på statusindikatoren slukker alle stikkontakter på kortet",
    ed_include: "Stikkontakter og kontakter, der tilføjes",
    ed_include_helper: "Fra et andet rum eller uden rum, eller en kontakt, der ikke genkendes som stikkontakt",
    ed_exclude: "Stikkontakter, der udelades",
    locked: "Låst: kan ikke slås til eller fra fra kortet",
    members: "Gruppens stikkontakter",
    ed_show_members: "Gruppernes stikkontakter",
    ed_show_members_helper: "En pil på hver gruppe folder dens stikkontakter ud, som kan tændes og slukkes enkeltvis",
    ed_read_only: "Skrivebeskyttet",
    ed_read_only_helper: "Stikkontakterne viser tilstand og forbrug, men kan ikke slås til eller fra fra kortet",
    ed_locked: "Låste stikkontakter",
    ed_locked_helper: "Tilstand og forbrug vises stadig; et tryk åbner detaljerne, og “Sluk alt” lader dem være tændt (router, køleskab)",
    ed_entities_helper: "Erstatter den automatiske registrering: enheds-id'er eller {entity, name, icon, power}, hvor power er enheden for dens effektsensor",
  },
  sv: {
    title: "Uttag",
    ed_columns_helper: "Minikort: kolumner i inzoomad vy",
    all_off: "Allt avstängt",
    on_one: "{n} på",
    on_many: "{n} på",
    no_plugs: "Inga uttag",
    ed_navigation_path_helper: "Instrumentpanel som öppnas vid tryck på titeln, t.ex. /energy",
    ed_only_on: "Dölj avstängda uttag",
    ed_only_on_helper: "Bara påslagna uttag förblir synliga",
    ed_hide_when_off: "Dölj kortet när allt är avstängt",
    ed_hide_when_off_helper: "Kortet visas bara när ett uttag är på",
    ed_show_power: "Visa effektförbrukning",
    ed_show_power_helper: "Läses från varje uttags effektsensor",
    ed_overload_power: "Överbelastningsgräns",
    ed_overload_power_helper: "Total effekt för uttagen från vilken rubriken varnar, i W (0: aldrig)",
    ed_all_off_button_helper: "Ett tryck på statusindikatorn stänger av alla uttag på kortet",
    ed_include: "Uttag och brytare att lägga till",
    ed_include_helper: "Från ett annat rum eller utan rum, eller en brytare som inte känns igen som uttag",
    ed_exclude: "Uttag att utesluta",
    locked: "Låst: kan inte slås på eller av från kortet",
    members: "Gruppens uttag",
    ed_show_members: "Gruppernas uttag",
    ed_show_members_helper: "En pil på varje grupp fäller ut dess uttag, som kan slås på och av ett i taget",
    ed_read_only: "Skrivskyddad",
    ed_read_only_helper: "Uttagen visar tillstånd och förbrukning men kan inte slås på eller av från kortet",
    ed_locked: "Låsta uttag",
    ed_locked_helper: "Tillstånd och förbrukning visas fortfarande; ett tryck öppnar detaljerna och ”Stäng av allt” låter dem vara på (router, kylskåp)",
    ed_entities_helper: "Ersätter den automatiska identifieringen: entitets-ID:n eller {entity, name, icon, power}, där power är entiteten för dess effektsensor",
  },
  bg: {
    title: "Контакти",
    ed_columns_helper: "Мини карта: колони в увеличения изглед",
    all_off: "Всичко е изключено",
    on_one: "{n} включен",
    on_many: "{n} включени",
    no_plugs: "Няма контакти",
    ed_navigation_path_helper: "Табло, което се отваря с докосване на заглавието, напр. /energy",
    ed_only_on: "Скрий изключените контакти",
    ed_only_on_helper: "Остават видими само включените контакти",
    ed_hide_when_off: "Скрий картата, когато всичко е изключено",
    ed_hide_when_off_helper: "Картата се показва само когато има включен контакт",
    ed_show_power: "Показвай консумацията",
    ed_show_power_helper: "Отчита се от сензора за мощност на всеки контакт",
    ed_overload_power: "Праг на претоварване",
    ed_overload_power_helper: "Обща мощност на контактите, от която заглавието предупреждава, във W (0: никога)",
    ed_all_off_button_helper: "Докосването на индикатора за състояние изключва всички контакти от картата",
    ed_include: "Контакти и ключове за добавяне",
    ed_include_helper: "От друга стая или без стая, или ключ, който не е разпознат като контакт",
    ed_exclude: "Контакти за пропускане",
    locked: "Заключен: не може да се превключва от картата",
    members: "Контакти в групата",
    ed_show_members: "Контакти в групите",
    ed_show_members_helper: "Стрелка на всяка група разгъва контактите ѝ, които се превключват поотделно",
    ed_read_only: "Само за четене",
    ed_read_only_helper: "Контактите показват състоянието и консумацията си, но не могат да се включват или изключват от картата",
    ed_locked: "Заключени контакти",
    ed_locked_helper: "Състоянието и консумацията остават видими; докосване отваря детайлите, а „Изключи всичко“ ги оставя включени (рутер, хладилник)",
    ed_entities_helper: "Заменя автоматичното откриване: ID на обекти или {entity, name, icon, power}, където power е обектът на сензора му за мощност",
  },
  ru: {
    title: "Розетки",
    ed_columns_helper: "Мини-карточка: столбцы развёрнутого вида",
    all_off: "Всё выключено",
    on_one: "Включено: {n}",
    on_many: "Включено: {n}",
    no_plugs: "Нет розеток",
    ed_navigation_path_helper: "Панель, открываемая нажатием на заголовок, например /energy",
    ed_only_on: "Скрыть выключенные розетки",
    ed_only_on_helper: "Видны только включённые розетки",
    ed_hide_when_off: "Скрывать карточку, когда всё выключено",
    ed_hide_when_off_helper: "Карточка появляется, только когда включена хотя бы одна розетка",
    ed_show_power: "Показывать потребление",
    ed_show_power_helper: "Считывается с датчика мощности каждой розетки",
    ed_overload_power: "Порог перегрузки",
    ed_overload_power_helper: "Суммарная мощность розеток, с которой заголовок предупреждает, в Вт (0: никогда)",
    ed_all_off_button_helper: "Нажатие на индикатор состояния выключает все розетки карточки",
    ed_include: "Добавить розетки и выключатели",
    ed_include_helper: "Из другой комнаты или без комнаты, либо выключатель, не распознанный как розетка",
    ed_exclude: "Исключить розетки",
    locked: "Заблокировано: нельзя переключить с карточки",
    members: "Розетки группы",
    ed_show_members: "Розетки групп",
    ed_show_members_helper: "Стрелка на каждой группе раскрывает её розетки, которые переключаются по отдельности",
    ed_read_only: "Только чтение",
    ed_read_only_helper: "Розетки показывают состояние и потребление, но их нельзя включить или выключить с карточки",
    ed_locked: "Заблокированные розетки",
    ed_locked_helper: "Состояние и потребление остаются видны; нажатие открывает подробности, а «Выключить всё» их не выключает (роутер, холодильник)",
    ed_entities_helper: "Заменяет автоматическое обнаружение: ID объектов или {entity, name, icon, power}, где power — объект её датчика мощности",
  },
  uk: {
    title: "Розетки",
    ed_columns_helper: "Міні-картка: стовпці розгорнутого вигляду",
    all_off: "Усе вимкнено",
    on_one: "Увімкнено: {n}",
    on_many: "Увімкнено: {n}",
    no_plugs: "Немає розеток",
    ed_navigation_path_helper: "Панель, що відкривається натисканням на заголовок, наприклад /energy",
    ed_only_on: "Приховати вимкнені розетки",
    ed_only_on_helper: "Видимими залишаються лише ввімкнені розетки",
    ed_hide_when_off: "Приховувати картку, коли все вимкнено",
    ed_hide_when_off_helper: "Картка з'являється, лише коли ввімкнено хоча б одну розетку",
    ed_show_power: "Показувати споживання",
    ed_show_power_helper: "Зчитується з датчика потужності кожної розетки",
    ed_overload_power: "Поріг перевантаження",
    ed_overload_power_helper: "Сумарна потужність розеток, з якої заголовок попереджає, у Вт (0: ніколи)",
    ed_all_off_button_helper: "Натискання на індикатор стану вимикає всі розетки картки",
    ed_include: "Додати розетки й вимикачі",
    ed_include_helper: "З іншої кімнати або без кімнати, або вимикач, не розпізнаний як розетка",
    ed_exclude: "Виключити розетки",
    locked: "Заблоковано: не можна перемкнути з картки",
    members: "Розетки групи",
    ed_show_members: "Розетки груп",
    ed_show_members_helper: "Стрілка на кожній групі розгортає її розетки, які перемикаються окремо",
    ed_read_only: "Лише читання",
    ed_read_only_helper: "Розетки показують стан і споживання, але їх не можна ввімкнути чи вимкнути з картки",
    ed_locked: "Заблоковані розетки",
    ed_locked_helper: "Стан і споживання лишаються видимими; натискання відкриває подробиці, а «Вимкнути все» їх не вимикає (роутер, холодильник)",
    ed_entities_helper: "Замінює автоматичне виявлення: ID сутностей або {entity, name, icon, power}, де power — сутність її датчика потужності",
  },
  hu: {
    title: "Aljzatok",
    ed_columns_helper: "Mini kártya: a nagyított nézet oszlopai",
    all_off: "Minden kikapcsolva",
    on_one: "{n} bekapcsolva",
    on_many: "{n} bekapcsolva",
    no_plugs: "Nincs konnektor",
    ed_navigation_path_helper: "A címre koppintva megnyíló irányítópult, pl. /energy",
    ed_only_on: "Kikapcsolt konnektorok elrejtése",
    ed_only_on_helper: "Csak a bekapcsolt konnektorok maradnak láthatók",
    ed_hide_when_off: "A kártya elrejtése, ha minden ki van kapcsolva",
    ed_hide_when_off_helper: "A kártya csak akkor jelenik meg, ha egy konnektor be van kapcsolva",
    ed_show_power: "Teljesítményfelvétel megjelenítése",
    ed_show_power_helper: "Az egyes konnektorok teljesítményérzékelőjéből olvasva",
    ed_overload_power: "Túlterhelési küszöb",
    ed_overload_power_helper: "Az aljzatok összteljesítménye, amelytől a fejléc figyelmeztet, W-ban (0: soha)",
    ed_all_off_button_helper: "Az állapotjelzőre koppintva a kártya összes konnektora kikapcsol",
    ed_include: "Hozzáadandó konnektorok és kapcsolók",
    ed_include_helper: "Másik helyiségből vagy helyiség nélkül, illetve konnektorként fel nem ismert kapcsoló",
    ed_exclude: "Kihagyott konnektorok",
    locked: "Zárolva: a kártyáról nem kapcsolható",
    members: "A csoport konnektorai",
    ed_show_members: "A csoportok konnektorai",
    ed_show_members_helper: "Minden csoporton egy nyíl nyitja le a konnektorokat, amelyek egyenként kapcsolhatók",
    ed_read_only: "Csak olvasható",
    ed_read_only_helper: "A konnektorok mutatják állapotukat és fogyasztásukat, de a kártyáról nem kapcsolhatók",
    ed_locked: "Zárolt konnektorok",
    ed_locked_helper: "Állapotuk és fogyasztásuk látható marad; egy koppintás megnyitja a részleteket, a „Minden kikapcsolása” bekapcsolva hagyja őket (router, hűtő)",
    ed_entities_helper: "Felülírja az automatikus felismerést: entitásazonosítók vagy {entity, name, icon, power}, ahol power a konnektor teljesítményérzékelőjének entitása",
  },
  sk: {
    title: "Zásuvky",
    ed_columns_helper: "Minikarta: stĺpce priblíženého zobrazenia",
    all_off: "Všetko vypnuté",
    on_one: "Zapnuté: {n}",
    on_many: "Zapnuté: {n}",
    no_plugs: "Žiadne zásuvky",
    ed_navigation_path_helper: "Ovládací panel otvorený ťuknutím na názov, napr. /energy",
    ed_only_on: "Skryť vypnuté zásuvky",
    ed_only_on_helper: "Viditeľné zostanú len zapnuté zásuvky",
    ed_hide_when_off: "Skryť kartu, keď je všetko vypnuté",
    ed_hide_when_off_helper: "Karta sa zobrazí len vtedy, keď je nejaká zásuvka zapnutá",
    ed_show_power: "Zobraziť príkon",
    ed_show_power_helper: "Načítaný zo senzora výkonu každej zásuvky",
    ed_overload_power: "Prah preťaženia",
    ed_overload_power_helper: "Celkový výkon zásuviek, od ktorého hlavička upozorní, vo W (0: nikdy)",
    ed_all_off_button_helper: "Ťuknutie na indikátor stavu vypne všetky zásuvky na karte",
    ed_include: "Zásuvky a vypínače na pridanie",
    ed_include_helper: "Z inej miestnosti alebo bez miestnosti, alebo vypínač nerozpoznaný ako zásuvka",
    ed_exclude: "Vynechané zásuvky",
    locked: "Zamknutá: z karty sa nedá prepnúť",
    members: "Zásuvky skupiny",
    ed_show_members: "Zásuvky skupín",
    ed_show_members_helper: "Šípka na každej skupine rozbalí jej zásuvky, ktoré sa dajú prepínať jednotlivo",
    ed_read_only: "Iba na čítanie",
    ed_read_only_helper: "Zásuvky zobrazujú stav a spotrebu, ale z karty sa nedajú zapnúť ani vypnúť",
    ed_locked: "Zamknuté zásuvky",
    ed_locked_helper: "Stav a spotreba zostávajú viditeľné; ťuknutie otvorí podrobnosti a „Vypnúť všetko“ ich nechá zapnuté (router, chladnička)",
    ed_entities_helper: "Nahrádza automatické vyhľadávanie: ID entít alebo {entity, name, icon, power}, kde power je entita jej senzora výkonu",
  },
  cs: {
    title: "Zásuvky",
    ed_columns_helper: "Minikarta: sloupce přiblíženého zobrazení",
    all_off: "Vše vypnuto",
    on_one: "Zapnuto: {n}",
    on_many: "Zapnuto: {n}",
    no_plugs: "Žádné zásuvky",
    ed_navigation_path_helper: "Ovládací panel otevřený klepnutím na název, např. /energy",
    ed_only_on: "Skrýt vypnuté zásuvky",
    ed_only_on_helper: "Viditelné zůstanou jen zapnuté zásuvky",
    ed_hide_when_off: "Skrýt kartu, když je vše vypnuto",
    ed_hide_when_off_helper: "Karta se zobrazí jen tehdy, když je nějaká zásuvka zapnutá",
    ed_show_power: "Zobrazit příkon",
    ed_show_power_helper: "Načtený ze senzoru výkonu každé zásuvky",
    ed_overload_power: "Práh přetížení",
    ed_overload_power_helper: "Celkový výkon zásuvek, od kterého záhlaví upozorní, ve W (0: nikdy)",
    ed_all_off_button_helper: "Klepnutí na indikátor stavu vypne všechny zásuvky na kartě",
    ed_include: "Zásuvky a vypínače k přidání",
    ed_include_helper: "Z jiné místnosti nebo bez místnosti, nebo vypínač nerozpoznaný jako zásuvka",
    ed_exclude: "Vynechané zásuvky",
    locked: "Zamčená: z karty ji nelze přepnout",
    members: "Zásuvky skupiny",
    ed_show_members: "Zásuvky skupin",
    ed_show_members_helper: "Šipka u každé skupiny rozbalí její zásuvky, které lze přepínat jednotlivě",
    ed_read_only: "Jen pro čtení",
    ed_read_only_helper: "Zásuvky zobrazují stav a spotřebu, ale z karty je nelze zapnout ani vypnout",
    ed_locked: "Zamčené zásuvky",
    ed_locked_helper: "Stav a spotřeba zůstávají vidět; klepnutí otevře podrobnosti a „Vypnout vše“ je nechá zapnuté (router, lednice)",
    ed_entities_helper: "Nahrazuje automatické vyhledávání: ID entit nebo {entity, name, icon, power}, kde power je entita jejího senzoru výkonu",
  },
  sl: {
    title: "Vtičnice",
    ed_columns_helper: "Mini kartica: stolpci povečanega pogleda",
    all_off: "Vse izklopljeno",
    on_one: "Vklopljeno: {n}",
    on_many: "Vklopljeno: {n}",
    no_plugs: "Ni vtičnic",
    ed_navigation_path_helper: "Nadzorna plošča, ki se odpre ob dotiku naslova, npr. /energy",
    ed_only_on: "Skrij izklopljene vtičnice",
    ed_only_on_helper: "Vidne ostanejo samo vklopljene vtičnice",
    ed_hide_when_off: "Skrij kartico, ko je vse izklopljeno",
    ed_hide_when_off_helper: "Kartica se prikaže samo, ko je kakšna vtičnica vklopljena",
    ed_show_power: "Prikaži porabo",
    ed_show_power_helper: "Prebrano s senzorja moči vsake vtičnice",
    ed_overload_power: "Prag preobremenitve",
    ed_overload_power_helper: "Skupna moč vtičnic, od katere glava opozori, v W (0: nikoli)",
    ed_all_off_button_helper: "Dotik indikatorja stanja izklopi vse vtičnice na kartici",
    ed_include: "Vtičnice in stikala za dodajanje",
    ed_include_helper: "Iz drugega prostora ali brez prostora ali stikalo, ki ni prepoznano kot vtičnica",
    ed_exclude: "Izpuščene vtičnice",
    locked: "Zaklenjena: ni je mogoče preklopiti s kartice",
    members: "Vtičnice skupine",
    ed_show_members: "Vtičnice skupin",
    ed_show_members_helper: "Puščica na vsaki skupini razpre njene vtičnice, ki se preklapljajo posamično",
    ed_read_only: "Samo za branje",
    ed_read_only_helper: "Vtičnice prikazujejo stanje in porabo, vendar jih s kartice ni mogoče vklopiti ali izklopiti",
    ed_locked: "Zaklenjene vtičnice",
    ed_locked_helper: "Stanje in poraba ostaneta vidna; dotik odpre podrobnosti, »Izklopi vse« pa jih pusti vklopljene (usmerjevalnik, hladilnik)",
    ed_entities_helper: "Nadomesti samodejno zaznavanje: ID-ji entitet ali {entity, name, icon, power}, kjer je power entiteta njenega senzorja moči",
  },
  lv: {
    title: "Ligzdas",
    ed_columns_helper: "Mini karte: palielinātā skata kolonnas",
    all_off: "Viss izslēgts",
    on_one: "Ieslēgtas: {n}",
    on_many: "Ieslēgtas: {n}",
    no_plugs: "Nav kontaktligzdu",
    ed_navigation_path_helper: "Informācijas panelis, kas tiek atvērts, pieskaroties virsrakstam, piem., /energy",
    ed_only_on: "Paslēpt izslēgtās kontaktligzdas",
    ed_only_on_helper: "Redzamas paliek tikai ieslēgtās kontaktligzdas",
    ed_hide_when_off: "Paslēpt karti, kad viss ir izslēgts",
    ed_hide_when_off_helper: "Karte parādās tikai tad, kad kāda kontaktligzda ir ieslēgta",
    ed_show_power: "Rādīt patēriņu",
    ed_show_power_helper: "Nolasīts no katras kontaktligzdas jaudas sensora",
    ed_overload_power: "Pārslodzes slieksnis",
    ed_overload_power_helper: "Kontaktligzdu kopējā jauda, no kuras galvene brīdina, W (0: nekad)",
    ed_all_off_button_helper: "Pieskaroties statusa indikatoram, tiek izslēgtas visas kartes kontaktligzdas",
    ed_include: "Pievienojamās kontaktligzdas un slēdži",
    ed_include_helper: "No citas telpas vai bez telpas, vai slēdzis, kas nav atpazīts kā kontaktligzda",
    ed_exclude: "Izslēdzamās kontaktligzdas",
    locked: "Bloķēta: no kartītes to nevar pārslēgt",
    members: "Grupas kontaktligzdas",
    ed_show_members: "Grupu kontaktligzdas",
    ed_show_members_helper: "Bultiņa pie katras grupas izvērš tās kontaktligzdas, kuras var pārslēgt pa vienai",
    ed_read_only: "Tikai lasīšanai",
    ed_read_only_helper: "Kontaktligzdas rāda stāvokli un patēriņu, bet no kartītes tās nevar ieslēgt vai izslēgt",
    ed_locked: "Bloķētās kontaktligzdas",
    ed_locked_helper: "Stāvoklis un patēriņš paliek redzami; pieskāriens atver detaļas, un “Izslēgt visu” tās atstāj ieslēgtas (maršrutētājs, ledusskapis)",
    ed_entities_helper: "Aizstāj automātisko noteikšanu: vienību ID vai {entity, name, icon, power}, kur power ir tās jaudas sensora vienība",
  },
  el: {
    title: "Πρίζες",
    ed_columns_helper: "Μίνι κάρτα: στήλες της μεγεθυμένης προβολής",
    all_off: "Όλα σβηστά",
    on_one: "{n} ενεργή",
    on_many: "{n} ενεργές",
    no_plugs: "Καμία πρίζα",
    ed_navigation_path_helper: "Πίνακας ελέγχου που ανοίγει με πάτημα στον τίτλο, π.χ. /energy",
    ed_only_on: "Απόκρυψη ανενεργών πριζών",
    ed_only_on_helper: "Μένουν ορατές μόνο οι ενεργές πρίζες",
    ed_hide_when_off: "Απόκρυψη της κάρτας όταν όλα είναι κλειστά",
    ed_hide_when_off_helper: "Η κάρτα εμφανίζεται μόνο όταν μια πρίζα είναι ενεργή",
    ed_show_power: "Εμφάνιση κατανάλωσης",
    ed_show_power_helper: "Διαβάζεται από τον αισθητήρα ισχύος κάθε πρίζας",
    ed_overload_power: "Όριο υπερφόρτωσης",
    ed_overload_power_helper: "Συνολική ισχύς των πριζών από την οποία η κεφαλίδα προειδοποιεί, σε W (0: ποτέ)",
    ed_all_off_button_helper: "Το πάτημα της ένδειξης κατάστασης απενεργοποιεί όλες τις πρίζες της κάρτας",
    ed_include: "Πρίζες και διακόπτες προς προσθήκη",
    ed_include_helper: "Από άλλο δωμάτιο ή χωρίς δωμάτιο, ή διακόπτης που δεν αναγνωρίζεται ως πρίζα",
    ed_exclude: "Πρίζες προς εξαίρεση",
    locked: "Κλειδωμένη: δεν αλλάζει κατάσταση από την κάρτα",
    members: "Πρίζες της ομάδας",
    ed_show_members: "Πρίζες των ομάδων",
    ed_show_members_helper: "Ένα βέλος σε κάθε ομάδα εμφανίζει τις πρίζες της, που αλλάζουν κατάσταση μία μία",
    ed_read_only: "Μόνο ανάγνωση",
    ed_read_only_helper: "Οι πρίζες δείχνουν κατάσταση και κατανάλωση, αλλά δεν ανάβουν ούτε σβήνουν από την κάρτα",
    ed_locked: "Κλειδωμένες πρίζες",
    ed_locked_helper: "Η κατάσταση και η κατανάλωση παραμένουν ορατές· ένα πάτημα ανοίγει τις λεπτομέρειες και το «Απενεργοποίηση όλων» τις αφήνει αναμμένες (router, ψυγείο)",
    ed_entities_helper: "Αντικαθιστά τον αυτόματο εντοπισμό: αναγνωριστικά οντοτήτων ή {entity, name, icon, power}, όπου power η οντότητα του αισθητήρα ισχύος της",
  },
};

// "Prise Machine à café" → "Machine à café", "Coffee Machine Plug" → "Coffee Machine",
// "Prise Caméra Terrasse" in Terrasse → "Caméra"
const RW_PREFIX = /^(prise|multiprise|plug|smart plug|outlet)\s+/i;
const RW_SUFFIX = /\s+(prise|plug|smart plug|outlet|socket)$/i;

// What is on first, the most power-hungry first, then by name.
const RW_ORDER = (a, b) => b.on - a.on || (b.watts ?? -1) - (a.watts ?? -1) || a.name.localeCompare(b.name);

// ── Card ─────────────────────────────────────────────────────────────────────
// Default power drawn by the plugs of a room together from which the header warns of an overload (`overload_power`).
const RW_OVERLOAD_W = 3000;

class RoomSwitchCard extends RcToggleCard {
  static tag = "room-switch-card";
  static i18n = RW_I18N;
  static needsArea = true;
  static sources = ["entities", "include", "groups"];
  static includeDomains = ["switch"];
  static headIcons = ["mdi:power-socket-fr", "mdi:power-plug-off-outline"];
  static emptyKey = "no_plugs";
  static sceneTheme = "plugs";
  static defaults = {
    columns: 2,
    layout: "compact",
    only_on: false,
    hide_when_off: false,
    show_power: true,
    overload_power: RW_OVERLOAD_W,
    all_off_button: false,
    read_only: false,
    show_members: true,
    groups: [],
    locked: [],
    exclude: [],
  };

  constructor() {
    super();
    // The groups unfolded (#188): a click anywhere else folds them back.
    this._openGroups = new Set();
    this._onFoldGroups = (ev) => {
      if (rcOutside(this, ev)) this._foldGroups();
    };
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._groupsOutside ??= watchOutside(this, this._onFoldGroups);
    this._groupsOutside.on();
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._groupsOutside?.off();
    this._foldGroups();
  }

  _foldGroups() {
    if (!this._openGroups.size) return;
    this._openGroups.clear();
    this._render();
  }

  _toggleGroup(id) {
    if (!this._openGroups.delete(id)) this._openGroups.add(id);
    this._render();
  }

  // A plug that cannot be switched from the card (#170): every plug with `read_only`, or one listed in `locked` (the
  // router, a fridge, a camera). It keeps its state and power draw; a tap opens its details, and the
  // turn-everything-off pill leaves it on.
  _isLocked(id) {
    const c = this._config || {};
    return c.read_only === true || rcLockedPlugs(this._hass, c.locked).includes(id);
  }

  _candidate(id) {
    return rcMatchPlug(this._hass, id) || rcMatchPlugGroup(this._hass, id);
  }

  // The plugs of the card, each once, and its groups (#188): the `groups` of the config (`entities`, or the `entity` of
  // a Home Assistant group), then the `switch` groups found or listed. A group stands for its members, whatever their
  // room; the ones in `exclude` stay out of a Home Assistant group.
  _plan() {
    const h = this._hass;
    const c = this._config;
    const base = super._entries();
    const plugs = new Map(base.filter((e) => !rcSwitchMembers(h, e.entity)).map((e) => [e.entity, e]));
    const exclude = new Set(c.exclude || []);
    const groups = [];
    const add = (id, g, list) => {
      const members = [];
      for (const e of list.map((m) => (typeof m === "string" ? { entity: m } : m))) {
        if (!e?.entity || !h.states[e.entity] || members.includes(e.entity)) continue;
        // The member's own `name`, `icon` and `power` win over the ones it has outside the group.
        plugs.set(e.entity, { ...(c.names?.[e.entity] ? { name: c.names[e.entity] } : {}), ...plugs.get(e.entity), ...e });
        members.push(e.entity);
      }
      // A Home Assistant group whose members are not known yet (unavailable since the page loaded) keeps its tile.
      if (members.length || (g.entity && h.states[g.entity].state === "unavailable")) groups.push({ id, entity: g.entity, name: g.name, icon: g.icon, members });
    };
    const helper = (g) => add(g.entity, g, rcSwitchMembers(h, g.entity).filter((m) => !exclude.has(m)));
    rcList(c.groups).forEach((item, n) => {
      const g = typeof item === "string" ? { entity: item } : item;
      const entities = rcList(g?.entities);
      if (entities.length) {
        add(`group:${n}`, { name: g.name, icon: g.icon }, entities.flatMap((m) => rcSwitchMembers(h, m?.entity ?? m) ?? [m]));
      } else if (g?.entity && rcSwitchMembers(h, g.entity)) helper({ ...g, name: g.name ?? c.names?.[g.entity] });
    });
    for (const e of base) if (rcSwitchMembers(h, e.entity) && !groups.some((g) => g.id === e.entity)) helper(e);
    return { plugs: [...plugs.values()], groups };
  }

  // Every plug, and the Home Assistant groups, for the editor's lists (exclude, locked, names).
  _entries() {
    const { plugs, groups } = this._plan();
    return [...plugs, ...groups.filter((g) => g.entity).map((g) => ({ entity: g.entity, name: g.name, icon: g.icon }))];
  }

  // The plugs, counted once each whatever their groups (the header, the Room card), then the groups made of them.
  _collect() {
    const { plugs, groups } = this._plan();
    const items = this._plugItems(plugs);
    const byId = new Map(items.map((i) => [i.id, i]));
    this._groups = groups.map((g) => this._groupItem(g, g.members.map((id) => byId.get(id)))).sort(RW_ORDER);
    return items;
  }

  // A group as a tile: on when one of its members is, their count and power draw together.
  _groupItem(g, members) {
    const st = this._hass.states[g.entity];
    members.sort(RW_ORDER);
    const lit = members.filter((i) => i.on);
    const on = lit.length > 0;
    const watts = rcSumWatts(lit);
    const unavailable = members.every((i) => i.unavailable);
    const count = `${lit.length}/${members.length}`;
    const name = g.name ?? (st ? rcCleanName(st.attributes.friendly_name, this._areaName(), RW_PREFIX, RW_SUFFIX) : members.map((i) => i.name).join(", "));
    const label = on ? this._t(rcPluralKey(RW_I18N, this._lang(), "on", lit.length), { n: count }) : this._t("off");
    return {
      id: g.id,
      entity: g.entity,
      group: true,
      members,
      on,
      unavailable,
      locked: members.length > 0 && members.every((i) => i.locked),
      watts,
      count,
      name,
      icon: g.icon ?? this._hass.entities?.[g.entity]?.icon ?? st?.attributes.icon ?? (on ? "mdi:power-socket-fr" : "mdi:power-plug-off-outline"),
      state: unavailable ? this._t("unavailable") : `${label}${watts != null ? ` · ${rcWatts(watts, this._lang())}` : ""}`,
    };
  }

  _sigExtra() {
    return (this._groups || []).map((g) => [g.id, g.name, g.icon, g.members.map((i) => i.id), this._openGroups.has(g.id)]);
  }

  // The groups among the plugs that are in none, what is on first.
  _laidOut(items) {
    const groups = this._groups || [];
    if (!groups.length) return items;
    const grouped = new Set(groups.flatMap((g) => g.members.map((i) => i.id)));
    return [...groups, ...items.filter((i) => !grouped.has(i.id))].sort(RW_ORDER);
  }

  _plugItems(entries) {
    const h = this._hass;
    const areaName = this._areaName();
    const power = rcPowerSensors(h);
    return entries
      .map((e) => {
        const st = h.states[e.entity];
        const unavailable = rcUnavailable(st);
        const on = st.state === "on";
        const sensor = e.power ?? rcDevicePower(h, power, h.entities?.[e.entity]?.device_id);
        const watts = this._config.show_power ? rcWattsOf(h, sensor) : null;
        const item = {
          id: e.entity,
          on,
          unavailable,
          locked: this._isLocked(e.entity),
          watts,
          sensor,
          name: e.name ?? rcCleanName(st.attributes.friendly_name, areaName, RW_PREFIX, RW_SUFFIX),
          icon:
            e.icon ??
            h.entities?.[e.entity]?.icon ??
            st.attributes.icon ??
            (on ? "mdi:power-socket-fr" : "mdi:power-plug-off-outline"),
        };
        item.state = unavailable
          ? this._t("unavailable")
          : `${this._t(on ? "on" : "off")}${on && watts != null ? ` · ${rcWatts(watts, this._lang())}` : ""}`;
        return item;
      })
      .sort(RW_ORDER);
  }

  _sigOf(i) {
    return [i.id, i.on, i.unavailable, i.locked, i.watts == null ? null : Math.round(i.watts), i.name, i.icon];
  }

  _tileOf(i) {
    if (i.group) return this._groupTile(i);
    return this._tile(i, {
      cls: i.locked ? " locked" : "",
      ...(i.locked ? { title: `${i.name} — ${i.state} · ${this._t("locked")}` } : {}),
      extra: i.locked ? `<ha-icon class="lock" icon="mdi:lock" title="${rcEsc(this._t("locked"))}"></ha-icon>` : "",
      state: rcEsc(i.state),
    });
  }

  // A group (#188): its tile, the chevron that unfolds it, then a tile per member once unfolded.
  _groupTile(g) {
    const foldable = this._config.show_members !== false && g.members.length > 0;
    const open = foldable && this._openGroups.has(g.id);
    const lock = g.locked ? ` · ${this._t("locked")}` : "";
    const tile = this._tile(g, {
      cls: ` grp${g.locked ? " locked" : ""}`,
      title: `${g.name} — ${g.state}${lock}`,
      extra: g.locked ? `<ha-icon class="lock" icon="mdi:lock" title="${rcEsc(this._t("locked"))}"></ha-icon>` : "",
      state: rcEsc(g.state),
    });
    const label = rcEsc(`${this._t("members")} — ${g.name}`);
    const more = foldable
      ? `<button class="more" data-group="${rcEsc(g.id)}" aria-expanded="${open}" aria-label="${label}" title="${label}"><span class="chev"></span></button>`
      : "";
    return `
      <div class="group${foldable ? " foldable" : ""}${open ? " open" : ""}" data-id="${rcEsc(g.id)}">
        <div class="gh">${tile}${more}</div>
        ${open ? `<div class="grid members">${g.members.map((i) => this._tileOf(i)).join("")}</div>` : ""}
      </div>`;
  }

  // A tap on a group: its plugs off when one is on, on otherwise. The service is called on the members themselves, so
  // that the locked ones are never switched, even in a Home Assistant group.
  _switchGroup(g) {
    const free = g.members.filter((i) => !i.locked && !i.unavailable);
    const off = free.some((i) => i.on);
    const ids = free.filter((i) => i.on === off).map((i) => i.id);
    if (ids.length) rcCall(this._hass, "homeassistant", off ? "turn_off" : "turn_on", { entity_id: ids });
  }

  // A hold, or a tap on a group whose plugs are all locked: a Home Assistant group's details, else its members.
  _groupDetails(g) {
    if (g.entity) rcMoreInfo(this, g.entity);
    else if (this._config.show_members !== false) this._toggleGroup(g.id);
  }

  _bindAfter(root) {
    for (const el of root.querySelectorAll(".more")) el.addEventListener("click", () => this._toggleGroup(el.dataset.group), this._on);
  }

  // Tap toggles, unless the plug is locked: then, like a hold, it opens the details.
  _bindTile(el, item) {
    const g = item ? null : this._groups?.find((x) => x.id === el.dataset.id);
    if (g) {
      this._bindPress(el, { onTap: () => (g.locked ? this._groupDetails(g) : this._switchGroup(g)), onHold: () => this._groupDetails(g) });
      return;
    }
    if (!item?.locked) return super._bindTile(el, item);
    this._bindPress(el, { onTap: () => rcMoreInfo(this, el.dataset.id), onHold: () => rcMoreInfo(this, el.dataset.id) });
  }

  // Total power of the plugs that are on (null when none reports it).
  _watts(items) {
    return rcSumWatts(items.filter((i) => i.on));
  }

  // From `overload_power` W drawn by the plugs together (3 kW by default, 0 never), the header warns: amber icon,
  // the panel in alert on the banner.
  _overloaded(items) {
    const v = Number(this._config?.overload_power ?? RW_OVERLOAD_W);
    const limit = Number.isFinite(v) && v >= 0 ? v : RW_OVERLOAD_W;
    return limit > 0 && (this._watts(items) ?? 0) >= limit;
  }

  _summary(items, ofTotal) {
    const s = super._summary(items, ofTotal);
    if (s && s.level === "on" && this._overloaded(items)) s.level = "high";
    return s;
  }

  // The banner's electrical panel and three plugs (the ones on first).
  _sceneState() {
    const items = this._items || [];
    return {
      on: items.slice(0, 3).map((i) => i.on),
      total: items.filter((i) => i.on).length,
      high: this._overloaded(items),
    };
  }

  // Total power of the plugs that are on, when at least one of them reports it.
  _statusExtra(lit) {
    const total = rcSumWatts(lit);
    return total == null ? "" : ` · ${rcWatts(total, this._lang())}`;
  }

  static styles = `
    ha-card.lvl-on  { --c: var(--rc-plug); }
    ha-card.lvl-off { --c: var(--rc-idle); }
    ha-card.lvl-high { --c: var(--rc-warn); }
    .tile { --t: var(--rc-plug); }
    .tile.off { --t: var(--rc-idle); }
    .tile.off .ic { background: color-mix(in srgb, var(--t) 12%, transparent); }
    .tile.locked { padding-right: 22px; }
    .tile .lock { position: absolute; top: 4px; right: 4px; --mdc-icon-size: 14px; color: var(--secondary-text-color); opacity: .8; }
    /* A group (#188): one tile and its chevron; unfolded, it takes the whole row, its members under it. */
    .group { min-width: 0; }
    .gh { position: relative; display: flex; height: 100%; }
    .gh > .tile { flex: 1; }
    .group.foldable .tile.grp { padding-right: 34px; }
    .group.foldable .tile.grp.locked .lock { right: 30px; }
    .group.open { grid-column: 1 / -1; padding: 5px; border-radius: 10px; border: 1px solid var(--divider-color, rgba(127,127,127,.2)); }
    .group.open .gh { height: auto; }
    .group .members { margin-top: 6px; }
    .more { all: unset; position: absolute; inset: 0 0 0 auto; width: 32px; display: grid; place-items: center; cursor: pointer; border-radius: 10px; }
    .more:hover { background: color-mix(in srgb, var(--rc-idle) 16%, transparent); }
    .more:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
    .chev { width: 7px; height: 7px; border-right: 2px solid var(--secondary-text-color); border-bottom: 2px solid var(--secondary-text-color);
            transform: translateX(-2px) rotate(-45deg); transition: transform .2s; }
    .group.open .chev { transform: translateY(-2px) rotate(45deg); }
    @media (prefers-reduced-motion: reduce) { .chev { transition: none; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
// The plugs that cannot be switched (`locked`), picked among those the card shows.
const rwLockedField = (card, hass, config) => {
  const ids =
    hass && (config?.area || config?.include?.length || config?.entities?.length)
      ? rcProbe(card, hass, { ...config, locked: [] })
          ._entries()
          .map((e) => e.entity)
      : [];
  // Plugs already locked stay in the list, even when the card no longer finds them.
  return rcEntitiesField("locked", [...new Set([...ids, ...rcLockedIds(config?.locked)])]);
};

const RoomSwitchCardEditor = rcEditor({
  card: RoomSwitchCard,
  helpers: ["title", "navigation_path", "layout", "only_on", "hide_when_off", "show_power", "overload_power", "all_off_button", "read_only", "show_members", "include", "locked", "names", ...RC_ADVANCED_HELPERS],
  schema: (lang, hass, config) => [
    ...rcAreaFields(true),
    rcLayoutField(RW_I18N, lang),
    ...rcBooleans("show_title", "only_on", "hide_when_off", "show_power", "all_off_button", "read_only", "show_members"),
    { name: "overload_power", selector: { number: { min: 0, step: 100, mode: "box", unit_of_measurement: "W" } } },
    ...rcIllustrationFields(RW_I18N, lang, true),
    ...rcIncludeField(RoomSwitchCard, hass, config),
    ...rcExcludeField(RoomSwitchCard, hass, config),
    ...rwLockedField(RoomSwitchCard, hass, config),
    ...rcRenameField(RoomSwitchCard, hass, config),
    ...rcAdvanced(RW_I18N, lang, "entities", "language"),
  ],
});

rcRegister(
  RoomSwitchCard,
  RoomSwitchCardEditor,
  "Room Switch Card",
  "Smart plugs of a room with their power draw: tap to toggle, hold for details",
);

// ── Mini card ────────────────────────────────────────────────────────────────
// The room on two lines: the badge, title and status (*2/4 on · 1.2 kW*, with the button turning every plug off
// when `all_off_button` is set), then a pill with its name and power draw for each plug that is on, the icon alone
// for the others. The zoom button switches to the full Plugs card and back. `columns` only shapes the zoomed-in view.
class RoomSwitchMiniCard extends rcToggleMini(
  RoomSwitchCard,
  "room-switch-mini-card",
  ".r.on { --t: var(--rc-plug); } .r .lock { --mdc-icon-size: 11px; opacity: .7; }",
) {
  // A plug that is on: its power draw, and a lock when it cannot be switched (#170). A group (#188): how many of its
  // plugs are on first.
  _chipExtra(i) {
    const draw = i.watts != null ? rcWatts(i.watts, this._lang()) : "";
    const text = [i.group ? i.count : "", draw].filter(Boolean).join(" · ");
    const watts = text ? `<small>${rcEsc(text)}</small>` : "";
    return `${watts}${i.locked ? `<ha-icon class="lock" icon="mdi:lock" title="${rcEsc(this._t("locked"))}"></ha-icon>` : ""}`;
  }

  // A group of the config has no entity to open: the card zooms in, the group unfolded.
  _chipTap(id) {
    const g = this._groups?.find((x) => x.id === id);
    if (!g || g.entity) {
      super._chipTap(id);
      return;
    }
    if (this._config.zoom === false) return;
    this._zoomed = true;
    this._openGroups.add(id);
    this._sig = null;
    this._render();
  }
}

const RoomSwitchMiniCardEditor = rcEditor({
  card: RoomSwitchMiniCard,
  helpers: ["title", "navigation_path", "layout", "columns", "only_on", "hide_when_off", "show_power", "overload_power", "all_off_button", "read_only", "show_members", "zoom", "include", "locked", "names", ...RC_ADVANCED_HELPERS],
  schema: (lang, hass, config) => [
    ...rcAreaFields(true),
    rcLayoutField(RW_I18N, lang),
    ...rcBooleans("show_title", "only_on", "hide_when_off", "show_power", "all_off_button", "read_only", "show_members", "zoom"),
    { name: "overload_power", selector: { number: { min: 0, step: 100, mode: "box", unit_of_measurement: "W" } } },
    ...rcIllustrationFields(RW_I18N, lang, true),
    ...rcIncludeField(RoomSwitchMiniCard, hass, config),
    ...rcExcludeField(RoomSwitchMiniCard, hass, config),
    ...rwLockedField(RoomSwitchMiniCard, hass, config),
    ...rcRenameField(RoomSwitchMiniCard, hass, config),
    ...rcAdvanced(RW_I18N, lang, "entities", "language"),
  ],
});

rcRegister(
  RoomSwitchMiniCard,
  RoomSwitchMiniCardEditor,
  "Room Switch Mini Card",
  "The plugs of a room on two lines: how many are on, their power draw, and a zoom to the full card",
);
