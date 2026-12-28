// SADRŽAJ IGRE: ovde slobodno menjaš i dodaješ pitanja.
// Nivoi: 1 = 6–8 godina, 2 = 9–12 godina, 3 = odrasli.
// Znaš li: "Pitanje|tačan odgovor|pogrešan|pogrešan|pogrešan|zanimljivost"
var SADRZAJ = {
  kviz: {
    1: [
      "Koliko nogu ima pauk?|8|6|10|4|Pauk zato i nije insekt: insekti imaju 6 nogu.",
      "Šta pčele prave?|Med|Mleko|Hleb|Sok|Jedna pčela za ceo život napravi manje od jedne kašičice meda.",
      "Koje godišnje doba dolazi posle zime?|Proleće|Leto|Jesen|Opet zima|Tada drveće dobija nove listove.",
      "Koliko dana ima nedelja?|7|5|6|10|Pet radnih dana i dva dana vikenda.",
      "Koja životinja je najviša na svetu?|Žirafa|Slon|Kamila|Konj|I beba žirafa je viša od većine ljudi.",
      "Gde živi polarni medved?|Na Arktiku|U džungli|U pustinji|Na Antarktiku|Na Antarktiku žive pingvini, pa se njih dvoje u prirodi ne sreću.",
      "Koja boja nastane kad pomešaš plavu i žutu?|Zelena|Crvena|Ljubičasta|Braon|Probajte sa vodenim bojama!",
      "Šta biljci treba da bi rasla?|Voda i svetlost|Sok i mrak|Mleko i led|Samo kamen|Biljka od svetlosti, vode i vazduha pravi hranu.",
      "Kako se zove mladunče krave?|Tele|Jagnje|Ždrebe|Pile|Jagnje je od ovce, a ždrebe od konja.",
      "Kako se zove mladunče konja?|Ždrebe|Tele|Jare|Štene|Ždrebe ustane na noge ubrzo posle rođenja.",
      "Koliko meseci ima godina?|12|10|7|24|Najkraći je februar.",
      "Koja zvezda je najbliža Zemlji?|Sunce|Mesec|Mars|Severnjača|Sunce je zvezda, a Mesec i Mars nisu.",
      "Koji je glavni grad Srbije?|Beograd|Novi Sad|Niš|Kragujevac|Leži na ušću Save u Dunav.",
      "U šta se pretvori gusenica?|U leptira|U pauka|U pticu|U crva|Pre toga miruje u lutki.",
      "Koja od ovih ptica ne leti?|Pingvin|Roda|Vrabac|Orao|Pingvin ne leti, ali odlično pliva.",
      "Koliko minuta ima jedan sat?|60|30|100|24|A jedan minut ima 60 sekundi.",
      "Šta nastane kad se voda zaledi?|Led|Para|Sneg|Kiša|Voda se ledi na 0 stepeni.",
      "Čime riba diše pod vodom?|Škrgama|Plućima|Repom|Krljuštima|Kit ima pluća, pa mora da izroni po vazduh."
    ],
    2: [
      "Koja je najveća planeta Sunčevog sistema?|Jupiter|Saturn|Zemlja|Mars|U Jupiter bi stalo više od hiljadu Zemalja.",
      "Koji je najveći okean?|Tihi okean|Atlantski okean|Indijski okean|Severni ledeni okean|Pokriva skoro trećinu Zemlje.",
      "Koja životinja je najbrža na kopnu?|Gepard|Lav|Konj|Zec|Može da trči oko 100 km/h, ali samo kratko.",
      "Koji gas iz vazduha je ljudima potreban za disanje?|Kiseonik|Azot|Helijum|Vodonik|U vazduhu ga ima oko 21%.",
      "Koju planetu zovu Crvena planeta?|Mars|Venera|Merkur|Neptun|Crven je zbog rđe u tlu.",
      "Koji sisar ume da leti?|Slepi miš|Noj|Pingvin|Veverica|Leteća veverica samo jedri, ne maše krilima.",
      "Po čemu je poznat Nikola Tesla?|Po naizmeničnoj struji|Po teleskopu|Po parnoj mašini|Po avionu|Rođen je 1856. godine u Smiljanu.",
      "Koji je glavni grad Grčke?|Atina|Solun|Rim|Sofija|Ime je dobila po boginji Atini.",
      "Koji je glavni grad Italije?|Rim|Milano|Venecija|Napulj|U Rimu je i čuveni Koloseum.",
      "Koliko vremena treba Zemlji da obiđe Sunce?|Godinu dana|Jedan dan|Mesec dana|Nedelju dana|Zbog viška od oko šest sati imamo prestupne godine.",
      "Na kojoj temperaturi ključa voda (na nivou mora)?|100 °C|50 °C|0 °C|200 °C|Na visokoj planini ključa na nižoj temperaturi.",
      "Koliko srca ima oktopod?|3|1|2|8|I krv mu je plava!",
      "Koliko sekundi ima pet minuta?|300|250|500|60|5 × 60 = 300.",
      "Koji organ pumpa krv kroz telo?|Srce|Pluća|Želudac|Mozak|Otkuca oko 100.000 puta dnevno.",
      "Šta je radio Vuk Karadžić?|Reformisao je srpski jezik|Leteo je u svemir|Otkrio je Ameriku|Slikao je freske|Skupljao je i narodne pesme i priče.",
      "Koja je najviša planina na svetu iznad mora?|Mont Everest|Kilimandžaro|Mont Blan|Triglav|Visoka je skoro 8.849 metara.",
      "U kojoj zemlji su piramide u Gizi?|U Egiptu|U Meksiku|U Grčkoj|U Indiji|Keopsova piramida stara je oko 4.500 godina.",
      "Koliko strana ima šestougao?|6|5|7|8|Pčele prave šestougaone ćelije saća.",
      "Šta jedu biljojedi?|Biljke|Meso|Ribu|Insekte|Slon je biljojed, a pojede i preko 100 kg dnevno."
    ],
    3: [
      "Koji je glavni grad Australije?|Kanbera|Sidnej|Melburn|Pert|Izabrana je kao kompromis između Sidneja i Melburna.",
      "Koja planeta je najtoplija?|Venera|Merkur|Mars|Jupiter|Gusta atmosfera zadržava toplotu, oko 460 °C.",
      "Koji je hemijski simbol za zlato?|Au|Ag|Zl|Go|Od latinskog aurum.",
      "Koje godine je čovek prvi put kročio na Mesec?|1969.|1957.|1961.|1975.|Misija Apolo 11.",
      "Ko je naslikao „Devojku sa bisernom minđušom“?|Vermer|Rembrant|Van Gog|Rubens|Naslikana je oko 1665. godine.",
      "Koje godine je Ivo Andrić dobio Nobelovu nagradu?|1961.|1945.|1954.|1975.|Dobio ju je za književnost.",
      "Koliko je svetlosti sa Sunca potrebno da stigne do Zemlje?|Oko 8 minuta|Oko 8 sekundi|Oko 1 sat|Oko 1 dan|Sunce uvek vidimo onakvo kakvo je bilo pre 8 minuta.",
      "Koje jezero je najdublje na svetu?|Bajkalsko|Tanganjika|Kaspijsko|Ohridsko|Duboko je oko 1.640 metara.",
      "Ko je komponovao „Četiri godišnja doba“?|Vivaldi|Mocart|Bah|Betoven|Objavljena su 1725. godine.",
      "Koji je glavni grad Kanade?|Otava|Toronto|Montreal|Vankuver|Nalazi se u provinciji Ontario.",
      "Ko je prva žena dobitnica Nobelove nagrade?|Marija Kiri|Mileva Marić|Majka Tereza|Ada Lavlejs|Dobila je dve: za fiziku i za hemiju.",
      "Koji je najviši vrh Afrike?|Kilimandžaro|Atlas|Mont Kenija|Drakensberg|To je vulkan u Tanzaniji.",
      "Koji organ luči insulin?|Pankreas|Jetra|Bubreg|Slezina|Insulin reguliše šećer u krvi.",
      "Koje godine je bila bitka kod Vaterloa?|1815.|1789.|1848.|1804.|Napoleonov konačni poraz.",
      "Koja je najmanja država na svetu?|Vatikan|Monako|San Marino|Malta|Manja je od pola kvadratnog kilometra.",
      "Koliko stalnih zuba ima odrasla osoba, računajući umnjake?|32|28|30|36|Deca imaju 20 mlečnih zuba.",
      "Koji je najveći organ ljudskog tela?|Koža|Jetra|Pluća|Mozak|Kod odraslih ima oko 2 kvadratna metra.",
      "Koji jezik ima najviše izvornih govornika?|Mandarinski|Engleski|Španski|Hindi|Engleski vodi tek kad se dodaju oni koji su ga naučili."
    ]
  },
  // Uljez: "uljez|ostalo|ostalo|ostalo|objašnjenje"
  uljez: {
    1: [
      "🚗 Auto|🍎 Jabuka|🍌 Banana|🍇 Grožđe|Ostalo je voće.",
      "🍓 Jagoda|🐶 Pas|🐱 Mačka|🐰 Zec|Ostalo su životinje.",
      "🐟 Riba|🚌 Autobus|🚲 Bicikl|🚂 Voz|Ostalo su prevozna sredstva.",
      "👟 Patika|⚽ Fudbal|🏀 Košarka|🎾 Tenis|Ostalo su lopte.",
      "🐘 Slon|🐝 Pčela|🦋 Leptir|🐞 Bubamara|Ostalo su insekti.",
      "🎸 Gitara|👕 Majica|👖 Pantalone|👗 Haljina|Ostalo je odeća.",
      "🐄 Krava|🐬 Delfin|🐙 Oktopod|🐟 Riba|Ostali žive u moru.",
      "🌞 Sunce|🌧 Kiša|❄️ Sneg|⛈ Oluja|Kad je sunce, ništa ne pada s neba.",
      "🍕 Pica|🎂 Torta|🍦 Sladoled|🍩 Krofna|Ostalo je slatko.",
      "🐸 Žaba|🦁 Lav|🐯 Tigar|🐱 Mačka|Ostalo su mačke, velike i male.",
      "✏️ Olovka|🎹 Klavir|🎸 Gitara|🎺 Truba|Ostalo su instrumenti."
    ],
    2: [
      "Delfin|Ajkula|Šaran|Som|Delfin je sisar, a ostalo su ribe.",
      "Pingvin|Orao|Roda|Vrabac|Pingvin ne leti.",
      "15|4|8|22|15 je neparan broj.",
      "Kocka|Kvadrat|Trougao|Krug|Kocka je telo, a ostalo su ravne figure.",
      "Pauk|Mrav|Pčela|Leptir|Pauk ima 8 nogu i nije insekt.",
      "Utorak|Januar|Mart|Jun|Ostalo su meseci.",
      "Mesec|Zemlja|Mars|Jupiter|Mesec je satelit, a ostalo su planete.",
      "Truba|Violina|Gitara|Harfa|Truba nema žice.",
      "Polarni medved|Slon|Zebra|Lav|Ne živi u Africi.",
      "Paradajz|Krompir|Šargarepa|Cvekla|Ostalo raste pod zemljom.",
      "25|12|18|24|Ostalo je deljivo sa 6.",
      "Slepi miš|Orao|Golub|Sova|Slepi miš je sisar, a ostalo su ptice.",
      "Trčati|Kuća|Drvo|Sto|Trčati je glagol, ostalo su imenice."
    ],
    3: [
      "Istanbul|Beč|Prag|Lisabon|Istanbul nije glavni grad, već Ankara.",
      "9|2|3|11|9 nije prost broj.",
      "Pluton|Merkur|Venera|Neptun|Pluton je patuljasta planeta.",
      "Bronza|Zlato|Srebro|Bakar|Bronza je legura, ostalo su elementi.",
      "Crnjanski|Tesla|Pupin|Milanković|Crnjanski je pisac, ostali su naučnici.",
      "Oboa|Violončelo|Kontrabas|Viola|Oboa je duvački instrument.",
      "Nil|Dunav|Rajna|Volga|Nil nije u Evropi.",
      "48|16|25|36|Ostalo su kvadrati celih brojeva.",
      "Portugal|Švajcarska|Austrija|Mađarska|Portugal izlazi na more.",
      "Ajkula|Kit|Delfin|Foka|Ajkula je riba, ostalo su sisari.",
      "Kikiriki|Badem|Lešnik|Orah|Kikiriki je mahunarka i raste pod zemljom."
    ]
  },
  reci1: ["MAČKA|🐱","PAS|🐶","RIBA|🐟","KUĆA|🏠","SUNCE|🌞","JABUKA|🍎","BANANA|🍌","ŽABA|🐸","ZMIJA|🐍","MEDVED|🐻","SLON|🐘","LOPTA|⚽","CVET|🌸","MESEC|🌙","AVION|✈️","PČELA|🐝","KRAVA|🐄","TORTA|🎂","GITARA|🎸","LAV|🦁","ZEC|🐰","DRVO|🌳","PINGVIN|🐧","KIŠOBRAN|☂️"],
  reci: {
    2: ["PLANETA|Kruži oko zvezde","LEPTIR|Nekad je bio gusenica","KOMPAS|Pokazuje gde je sever","DELFIN|Pametan morski sisar","PIRAMIDA|Čuvena građevina u Egiptu","RAKETA|Njome se leti u svemir","OSTRVO|Kopno sa svih strana okruženo vodom","JESEN|Godišnje doba kad lišće opada","VULKAN|Planina koja izbacuje lavu","ŠKOLA|Mesto sa tablom i klupama","KIŠOBRAN|Čuva te da ne pokisneš","PEKARA|Odatle miriše hleb","SEMAFOR|Crveno, žuto, zeleno","MAGNET|Privlači gvožđe","PAPAGAJ|Ptica koja ume da ponavlja reči","TORNADO|Vetar u obliku levka"],
    3: ["FOTOSINTEZA|Tako biljke prave hranu","METAFORA|Stilska figura, skriveno poređenje","PARADOKS|Tvrdnja koja protivreči sama sebi","EKVATOR|Zamišljena linija na pola Zemlje","ARHIPELAG|Grupa ostrva","GRAVITACIJA|Zbog nje jabuka pada","RENESANSA|Doba Leonarda i Mikelanđela","ALGORITAM|Niz koraka koji rešava problem","BAROMETAR|Meri vazdušni pritisak","SIMETRIJA|Leva i desna strana kao u ogledalu","HORIZONT|Tamo se spajaju nebo i zemlja","EROZIJA|Voda i vetar polako odnose tlo","KONTINENT|Evropa je jedan od njih"]
  },
  pantomima: {
    1: ["Pingvin","Žaba","Slon","Majmun","Kad pereš zube","Robot","Kad jedeš špagete","Zmaj","Fudbaler koji je dao gol","Mačka","Pilot aviona","Kad je mnogo hladno","Zec","Kad pecaš ribu","Princeza","Kengur"],
    2: ["Astronaut na Mesecu","Kuvar koji okreće palačinke","Pauk koji plete mrežu","Golman","Kad voziš bicikl uzbrdo","Čarobnjak","Kornjača","Frizer","Kad te juri osa","Dirigent","Gusar","Kad nosiš tešku kutiju","Skijaš","Vatrogasac","Kad ti ispadne sladoled","Noj"],
    3: ["Kvar na liftu","Slaganje nameštaja bez uputstva","Prvi čas vožnje","Gužva u saobraćaju","Vulkan","Traženje parkinga","Lenjivac","Zubar","Turista koji se izgubio","Majstor koji kasni","Kad traže od tebe lozinku, a ti si je zaboravio","Kafa se preliva","Sudija na utakmici","Pas koji neće kući","Zumba instruktor"]
  },
  // Porodični zadatak: "tekst|sekunde"
  porodica: [
    "Svi stojite na jednoj nozi. Ko spusti nogu pre kraja, ruši ekipu!|20",
    "Napravite porodičnu piramidu od ruku: naizmenično, svako stavlja obe ruke. Pa onda još jednom!|20",
    "Svi se gledaju i niko ne sme da se nasmeje.|20",
    "Zajedno nabrojte 10 životinja koje žive u vodi.|40",
    "Zajedno nabrojte 8 država Evrope.|40",
    "Dodajte jastuk ukrug pet punih krugova, a da ne padne.|40",
    "Svi zajedno 15 čučnjeva, brojite naglas.|45",
    "Zajedno nabrojte 10 reči na slovo M.|40",
    "Svako kaže jednu lepu stvar o osobi levo od sebe.|45",
    "Zatvorenih očiju brojite do 12: svako kaže po jedan broj, bez dogovora. Ako dvoje kažu u isto vreme, ispočetka!|45",
    "Svi zajedno nacrtajte telom slovo „M“ da se vidi sa televizora.|30",
    "Nabrojte 7 stvari u ovoj sobi koje su okrugle.|30",
    "Pronađite i donesite nešto crveno, nešto plavo i nešto zeleno.|40",
    "Svi plešite dok vreme ne istekne. Ko stane, ruši ekipu!|25",
    "Otpevajte zajedno prvi stih neke pesme koju svi znate.|40",
    "Poređajte se po mesecu rođenja, ali bez reči.|40"
  ]
};
