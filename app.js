'use strict';
/* Mesa del coleccionista — PWA sin servidor.
   Datos del usuario en localStorage (offline-first) + copia opcional a su Google Drive.
   Catálogo y precios: TCGdex (api.tcgdex.net/v2/es), precios Cardmarket EUR diarios. */
const API = 'https://api.tcgdex.net/v2/es';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (n==null || isNaN(n)) ? '—' : Number(n).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const uid = () => Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4);
const today = () => new Date().toISOString().slice(0,10);
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

/* ---------- especies / generaciones / legendarios ---------- */
const SPECIES = ["Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran♀", "Nidorina", "Nidoqueen", "Nidoran♂", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch'd", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew", "Chikorita", "Bayleef", "Meganium", "Cyndaquil", "Quilava", "Typhlosion", "Totodile", "Croconaw", "Feraligatr", "Sentret", "Furret", "Hoothoot", "Noctowl", "Ledyba", "Ledian", "Spinarak", "Ariados", "Crobat", "Chinchou", "Lanturn", "Pichu", "Cleffa", "Igglybuff", "Togepi", "Togetic", "Natu", "Xatu", "Mareep", "Flaaffy", "Ampharos", "Bellossom", "Marill", "Azumarill", "Sudowoodo", "Politoed", "Hoppip", "Skiploom", "Jumpluff", "Aipom", "Sunkern", "Sunflora", "Yanma", "Wooper", "Quagsire", "Espeon", "Umbreon", "Murkrow", "Slowking", "Misdreavus", "Unown", "Wobbuffet", "Girafarig", "Pineco", "Forretress", "Dunsparce", "Gligar", "Steelix", "Snubbull", "Granbull", "Qwilfish", "Scizor", "Shuckle", "Heracross", "Sneasel", "Teddiursa", "Ursaring", "Slugma", "Magcargo", "Swinub", "Piloswine", "Corsola", "Remoraid", "Octillery", "Delibird", "Mantine", "Skarmory", "Houndour", "Houndoom", "Kingdra", "Phanpy", "Donphan", "Porygon2", "Stantler", "Smeargle", "Tyrogue", "Hitmontop", "Smoochum", "Elekid", "Magby", "Miltank", "Blissey", "Raikou", "Entei", "Suicune", "Larvitar", "Pupitar", "Tyranitar", "Lugia", "Ho-Oh", "Celebi", "Treecko", "Grovyle", "Sceptile", "Torchic", "Combusken", "Blaziken", "Mudkip", "Marshtomp", "Swampert", "Poochyena", "Mightyena", "Zigzagoon", "Linoone", "Wurmple", "Silcoon", "Beautifly", "Cascoon", "Dustox", "Lotad", "Lombre", "Ludicolo", "Seedot", "Nuzleaf", "Shiftry", "Taillow", "Swellow", "Wingull", "Pelipper", "Ralts", "Kirlia", "Gardevoir", "Surskit", "Masquerain", "Shroomish", "Breloom", "Slakoth", "Vigoroth", "Slaking", "Nincada", "Ninjask", "Shedinja", "Whismur", "Loudred", "Exploud", "Makuhita", "Hariyama", "Azurill", "Nosepass", "Skitty", "Delcatty", "Sableye", "Mawile", "Aron", "Lairon", "Aggron", "Meditite", "Medicham", "Electrike", "Manectric", "Plusle", "Minun", "Volbeat", "Illumise", "Roselia", "Gulpin", "Swalot", "Carvanha", "Sharpedo", "Wailmer", "Wailord", "Numel", "Camerupt", "Torkoal", "Spoink", "Grumpig", "Spinda", "Trapinch", "Vibrava", "Flygon", "Cacnea", "Cacturne", "Swablu", "Altaria", "Zangoose", "Seviper", "Lunatone", "Solrock", "Barboach", "Whiscash", "Corphish", "Crawdaunt", "Baltoy", "Claydol", "Lileep", "Cradily", "Anorith", "Armaldo", "Feebas", "Milotic", "Castform", "Kecleon", "Shuppet", "Banette", "Duskull", "Dusclops", "Tropius", "Chimecho", "Absol", "Wynaut", "Snorunt", "Glalie", "Spheal", "Sealeo", "Walrein", "Clamperl", "Huntail", "Gorebyss", "Relicanth", "Luvdisc", "Bagon", "Shelgon", "Salamence", "Beldum", "Metang", "Metagross", "Regirock", "Regice", "Registeel", "Latias", "Latios", "Kyogre", "Groudon", "Rayquaza", "Jirachi", "Deoxys", "Turtwig", "Grotle", "Torterra", "Chimchar", "Monferno", "Infernape", "Piplup", "Prinplup", "Empoleon", "Starly", "Staravia", "Staraptor", "Bidoof", "Bibarel", "Kricketot", "Kricketune", "Shinx", "Luxio", "Luxray", "Budew", "Roserade", "Cranidos", "Rampardos", "Shieldon", "Bastiodon", "Burmy", "Wormadam", "Mothim", "Combee", "Vespiquen", "Pachirisu", "Buizel", "Floatzel", "Cherubi", "Cherrim", "Shellos", "Gastrodon", "Ambipom", "Drifloon", "Drifblim", "Buneary", "Lopunny", "Mismagius", "Honchkrow", "Glameow", "Purugly", "Chingling", "Stunky", "Skuntank", "Bronzor", "Bronzong", "Bonsly", "Mime Jr.", "Happiny", "Chatot", "Spiritomb", "Gible", "Gabite", "Garchomp", "Munchlax", "Riolu", "Lucario", "Hippopotas", "Hippowdon", "Skorupi", "Drapion", "Croagunk", "Toxicroak", "Carnivine", "Finneon", "Lumineon", "Mantyke", "Snover", "Abomasnow", "Weavile", "Magnezone", "Lickilicky", "Rhyperior", "Tangrowth", "Electivire", "Magmortar", "Togekiss", "Yanmega", "Leafeon", "Glaceon", "Gliscor", "Mamoswine", "Porygon-Z", "Gallade", "Probopass", "Dusknoir", "Froslass", "Rotom", "Uxie", "Mesprit", "Azelf", "Dialga", "Palkia", "Heatran", "Regigigas", "Giratina", "Cresselia", "Phione", "Manaphy", "Darkrai", "Shaymin", "Arceus", "Victini", "Snivy", "Servine", "Serperior", "Tepig", "Pignite", "Emboar", "Oshawott", "Dewott", "Samurott", "Patrat", "Watchog", "Lillipup", "Herdier", "Stoutland", "Purrloin", "Liepard", "Pansage", "Simisage", "Pansear", "Simisear", "Panpour", "Simipour", "Munna", "Musharna", "Pidove", "Tranquill", "Unfezant", "Blitzle", "Zebstrika", "Roggenrola", "Boldore", "Gigalith", "Woobat", "Swoobat", "Drilbur", "Excadrill", "Audino", "Timburr", "Gurdurr", "Conkeldurr", "Tympole", "Palpitoad", "Seismitoad", "Throh", "Sawk", "Sewaddle", "Swadloon", "Leavanny", "Venipede", "Whirlipede", "Scolipede", "Cottonee", "Whimsicott", "Petilil", "Lilligant", "Basculin", "Sandile", "Krokorok", "Krookodile", "Darumaka", "Darmanitan", "Maractus", "Dwebble", "Crustle", "Scraggy", "Scrafty", "Sigilyph", "Yamask", "Cofagrigus", "Tirtouga", "Carracosta", "Archen", "Archeops", "Trubbish", "Garbodor", "Zorua", "Zoroark", "Minccino", "Cinccino", "Gothita", "Gothorita", "Gothitelle", "Solosis", "Duosion", "Reuniclus", "Ducklett", "Swanna", "Vanillite", "Vanillish", "Vanilluxe", "Deerling", "Sawsbuck", "Emolga", "Karrablast", "Escavalier", "Foongus", "Amoonguss", "Frillish", "Jellicent", "Alomomola", "Joltik", "Galvantula", "Ferroseed", "Ferrothorn", "Klink", "Klang", "Klinklang", "Tynamo", "Eelektrik", "Eelektross", "Elgyem", "Beheeyem", "Litwick", "Lampent", "Chandelure", "Axew", "Fraxure", "Haxorus", "Cubchoo", "Beartic", "Cryogonal", "Shelmet", "Accelgor", "Stunfisk", "Mienfoo", "Mienshao", "Druddigon", "Golett", "Golurk", "Pawniard", "Bisharp", "Bouffalant", "Rufflet", "Braviary", "Vullaby", "Mandibuzz", "Heatmor", "Durant", "Deino", "Zweilous", "Hydreigon", "Larvesta", "Volcarona", "Cobalion", "Terrakion", "Virizion", "Tornadus", "Thundurus", "Reshiram", "Zekrom", "Landorus", "Kyurem", "Keldeo", "Meloetta", "Genesect", "Chespin", "Quilladin", "Chesnaught", "Fennekin", "Braixen", "Delphox", "Froakie", "Frogadier", "Greninja", "Bunnelby", "Diggersby", "Fletchling", "Fletchinder", "Talonflame", "Scatterbug", "Spewpa", "Vivillon", "Litleo", "Pyroar", "Flabébé", "Floette", "Florges", "Skiddo", "Gogoat", "Pancham", "Pangoro", "Furfrou", "Espurr", "Meowstic", "Honedge", "Doublade", "Aegislash", "Spritzee", "Aromatisse", "Swirlix", "Slurpuff", "Inkay", "Malamar", "Binacle", "Barbaracle", "Skrelp", "Dragalge", "Clauncher", "Clawitzer", "Helioptile", "Heliolisk", "Tyrunt", "Tyrantrum", "Amaura", "Aurorus", "Sylveon", "Hawlucha", "Dedenne", "Carbink", "Goomy", "Sliggoo", "Goodra", "Klefki", "Phantump", "Trevenant", "Pumpkaboo", "Gourgeist", "Bergmite", "Avalugg", "Noibat", "Noivern", "Xerneas", "Yveltal", "Zygarde", "Diancie", "Hoopa", "Volcanion", "Rowlet", "Dartrix", "Decidueye", "Litten", "Torracat", "Incineroar", "Popplio", "Brionne", "Primarina", "Pikipek", "Trumbeak", "Toucannon", "Yungoos", "Gumshoos", "Grubbin", "Charjabug", "Vikavolt", "Crabrawler", "Crabominable", "Oricorio", "Cutiefly", "Ribombee", "Rockruff", "Lycanroc", "Wishiwashi", "Mareanie", "Toxapex", "Mudbray", "Mudsdale", "Dewpider", "Araquanid", "Fomantis", "Lurantis", "Morelull", "Shiinotic", "Salandit", "Salazzle", "Stufful", "Bewear", "Bounsweet", "Steenee", "Tsareena", "Comfey", "Oranguru", "Passimian", "Wimpod", "Golisopod", "Sandygast", "Palossand", "Pyukumuku", "Type: Null", "Silvally", "Minior", "Komala", "Turtonator", "Togedemaru", "Mimikyu", "Bruxish", "Drampa", "Dhelmise", "Jangmo-o", "Hakamo-o", "Kommo-o", "Tapu Koko", "Tapu Lele", "Tapu Bulu", "Tapu Fini", "Cosmog", "Cosmoem", "Solgaleo", "Lunala", "Nihilego", "Buzzwole", "Pheromosa", "Xurkitree", "Celesteela", "Kartana", "Guzzlord", "Necrozma", "Magearna", "Marshadow", "Poipole", "Naganadel", "Stakataka", "Blacephalon", "Zeraora", "Meltan", "Melmetal", "Grookey", "Thwackey", "Rillaboom", "Scorbunny", "Raboot", "Cinderace", "Sobble", "Drizzile", "Inteleon", "Skwovet", "Greedent", "Rookidee", "Corvisquire", "Corviknight", "Blipbug", "Dottler", "Orbeetle", "Nickit", "Thievul", "Gossifleur", "Eldegoss", "Wooloo", "Dubwool", "Chewtle", "Drednaw", "Yamper", "Boltund", "Rolycoly", "Carkol", "Coalossal", "Applin", "Flapple", "Appletun", "Silicobra", "Sandaconda", "Cramorant", "Arrokuda", "Barraskewda", "Toxel", "Toxtricity", "Sizzlipede", "Centiskorch", "Clobbopus", "Grapploct", "Sinistea", "Polteageist", "Hatenna", "Hattrem", "Hatterene", "Impidimp", "Morgrem", "Grimmsnarl", "Obstagoon", "Perrserker", "Cursola", "Sirfetch'd", "Mr. Rime", "Runerigus", "Milcery", "Alcremie", "Falinks", "Pincurchin", "Snom", "Frosmoth", "Stonjourner", "Eiscue", "Indeedee", "Morpeko", "Cufant", "Copperajah", "Dracozolt", "Arctozolt", "Dracovish", "Arctovish", "Duraludon", "Dreepy", "Drakloak", "Dragapult", "Zacian", "Zamazenta", "Eternatus", "Kubfu", "Urshifu", "Zarude", "Regieleki", "Regidrago", "Glastrier", "Spectrier", "Calyrex", "Wyrdeer", "Kleavor", "Ursaluna", "Basculegion", "Sneasler", "Overqwil", "Enamorus", "Sprigatito", "Floragato", "Meowscarada", "Fuecoco", "Crocalor", "Skeledirge", "Quaxly", "Quaxwell", "Quaquaval", "Lechonk", "Oinkologne", "Tarountula", "Spidops", "Nymble", "Lokix", "Pawmi", "Pawmo", "Pawmot", "Tandemaus", "Maushold", "Fidough", "Dachsbun", "Smoliv", "Dolliv", "Arboliva", "Squawkabilly", "Nacli", "Naclstack", "Garganacl", "Charcadet", "Armarouge", "Ceruledge", "Tadbulb", "Bellibolt", "Wattrel", "Kilowattrel", "Maschiff", "Mabosstiff", "Shroodle", "Grafaiai", "Bramblin", "Brambleghast", "Toedscool", "Toedscruel", "Klawf", "Capsakid", "Scovillain", "Rellor", "Rabsca", "Flittle", "Espathra", "Tinkatink", "Tinkatuff", "Tinkaton", "Wiglett", "Wugtrio", "Bombirdier", "Finizen", "Palafin", "Varoom", "Revavroom", "Cyclizar", "Orthworm", "Glimmet", "Glimmora", "Greavard", "Houndstone", "Flamigo", "Cetoddle", "Cetitan", "Veluza", "Dondozo", "Tatsugiri", "Annihilape", "Clodsire", "Farigiraf", "Dudunsparce", "Kingambit", "Great-Tusk", "Scream-Tail", "Brute-Bonnet", "Flutter-Mane", "Slither-Wing", "Sandy-Shocks", "Iron-Treads", "Iron-Bundle", "Iron-Hands", "Iron-Jugulis", "Iron-Moth", "Iron-Thorns", "Frigibax", "Arctibax", "Baxcalibur", "Gimmighoul", "Gholdengo", "Wo-Chien", "Chien-Pao", "Ting-Lu", "Chi-Yu", "Roaring-Moon", "Iron-Valiant", "Koraidon", "Miraidon", "Walking-Wake", "Iron-Leaves", "Dipplin", "Poltchageist", "Sinistcha", "Okidogi", "Munkidori", "Fezandipiti", "Ogerpon", "Archaludon", "Hydrapple", "Gouging-Fire", "Raging-Bolt", "Iron-Boulder", "Iron-Crown", "Terapagos", "Pecharunt"];
const GENS = [[1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025]];
const LEGENDARY = new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721,772,773,785,786,787,788,789,790,791,792,800,801,802,807,808,809,888,889,890,891,892,893,894,895,896,897,898,905,1001,1002,1003,1004,1007,1008,1014,1015,1016,1017,1024,1025]);
const genOf = dex => GENS.findIndex(([a,b]) => dex>=a && dex<=b) + 1;

/* ---------- estado ---------- */
const LS_KEY = 'triaje-v1', LS_CACHE = 'triaje-cache-v1';
const defaultState = () => ({
  copies: [], priceOverrides: {}, imageOverrides: {},        // {id,cardId,qty,lang,variant,condition,locationId,page,slot,treatment,note,addedAt,source}
  locations: [       // binders / carpetas / cajas
    {id:'loc-binder-pokedex', kind:'binder', name:'Binder Pokédex', color:'#31435c'},
    {id:'loc-cambios', kind:'carpeta', name:'Carpeta de cambios', color:'#5c4a31'},
    {id:'loc-bulk', kind:'caja', name:'Caja bulk', color:'#3a3f47'},
    {id:'loc-hits', kind:'caja', name:'Caja de hits', color:'#4a3131'},
  ],
  goals: [],         // {id,type,title,params,manual:[cardId],createdAt}
  pokedexSlots: {},  // dex -> {cardId, history:[{cardId,from,to}]}
  purchases: [],     // {id,date,kind:'sellado'|'suelta',label,cost,cardId?}
  budgets: {monthly:70, quarterly:0, semiannual:0, annual:0},
  openings: [],      // {id,date,label,cost,cardIds:[],newForGoals,sellableValue}
  snapshots: [],     // {date,total,topMovers:[{cardId,name,from,to}]}
  trackers: [],      // {id,kind:'card'|'sealed',cardId?,label,setName,productType,targetPrice,paidPrice,createdAt,history:[{date,price,manual}]}
  decks: [],         // {id,name,needs:[{cardId,qty}],createdAt}
  wishlist: [],      // {cardId,maxPrice}
  settings: {lang:'es', byokProvider:'gemini', byokKey:'', driveClientId:'', sound:true,
    scanDest:{bulk:'loc-bulk', hits:'loc-hits', venta:'loc-cambios', binder:'loc-binder-pokedex'},
    scanSet:''},
  meta: {lastPriceCheck:0, lastSnapshot:'', dirty:false, driveFileId:''},
});
let S = loadState();
for(const t of S.trackers){ t.kind = t.kind || 'card'; t.history = t.history || []; }
function loadState(){
  try{ const raw = localStorage.getItem(LS_KEY); if(raw) return Object.assign(defaultState(), JSON.parse(raw)); }catch(e){}
  return defaultState();
}
function save(){
  S.priceOverrides = S.priceOverrides || {}; S.imageOverrides = S.imageOverrides || {};
  S.meta.dirty = true;
  try{ localStorage.setItem(LS_KEY, JSON.stringify(S)); }catch(e){ toast('Almacenamiento lleno: exporta una copia'); }
  renderSyncPill();
}
let cache = {};
try{ cache = JSON.parse(localStorage.getItem(LS_CACHE) || '{}'); }catch(e){ cache = {}; }
function saveCache(){ try{ localStorage.setItem(LS_CACHE, JSON.stringify(cache)); }catch(e){ cache = {}; } }

/* ---------- API TCGdex ---------- */
async function api(path, {force=false, ttl=1000*60*60*24*7} = {}){
  const hit = cache[path];
  if(!force && hit && Date.now()-hit.t < ttl) return hit.d;
  const res = await fetch(API + path);
  if(!res.ok) throw new Error('TCGdex ' + res.status);
  const d = await res.json();
  cache[path] = {t: Date.now(), d};
  saveCache();
  return d;
}
const getSeries = () => api('/series');
const getSets = () => api('/sets');
const getSet = id => api('/sets/' + encodeURIComponent(id));
/* McDonald's 2026 (M26): TCGdex aun no tiene la coleccion. Catalogo
   local de las 15 promos para que escaneo y busqueda las reconozcan. */
const M26_NAMES = ['Decidueye','Chandelure','Palafin','Pikachu','Mimikyu','Lucario','Hawlucha','Tyranitar','Absol','Zoroark','Metagross','Jirachi','Eevee','Snorlax','Wooloo'];
const M26_HOLO = new Set([2,3,4,5,6,8,12]);
const LOCAL_CARDS = {};
M26_NAMES.forEach((name,i) => {
  const n = i+1, localId = String(n).padStart(3,'0');
  LOCAL_CARDS['m26-'+localId] = {id:'m26-'+localId, localId, name, category:'Pokémon',
    rarity: M26_HOLO.has(n) ? 'Promo holo confeti' : 'Promo',
    set:{id:'m26', name:"McDonald's 2026"},
    variants: M26_HOLO.has(n) ? {holo:true} : {normal:true}, image:null, pricing:null};
});
const getCard = async (id, force=false) => {
  if(LOCAL_CARDS[id]){ cache['/cards/'+id] = {t:Date.now(), d:LOCAL_CARDS[id]}; return LOCAL_CARDS[id]; }
  return api('/cards/' + encodeURIComponent(id), {force, ttl:1000*60*60*12});
};
async function searchCards(q){
  q = q.trim(); if(!q) return [];
  const local = Object.values(LOCAL_CARDS).filter(c => c.name.toLowerCase().includes(q.toLowerCase()));
  const list = [...local, ...await api('/cards?name=' + encodeURIComponent(q), {ttl:1000*60*60})];
  // Promos y expansiones recientes primero: la promo de la ETB (mep-117)
  // quedaba la 17a de los Kyogre y no salia en los 12 primeros.
  const rank = id => /^(mep|svp)-/.test(id) ? 0 : /^me\d/.test(id) ? 1 : /^sv\d/.test(id) ? 2 : 3;
  return [...list].sort((a,b) => rank(a.id) - rank(b.id));
}
/* TCGdex tarda en subir imagen de promos nuevas (Kyogre MEP 117 sin
   imagen en ningun idioma). Limitless si la tiene, en espanol:
   tpci/MEP/MEP_117_R_ES_LG.png. Se intenta ese patron para promos. */
const limitlessImg = card => {
  if(!card || !card.set) return '';
  const set = String(card.set.id || '').toUpperCase();
  if(!/^(MEP|SVP|SMP|XYP|M26)$/.test(set)) return '';
  const num = String(card.localId || '').replace(/\D/g,'').padStart(3,'0');
  return `https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/${set}/${set}_${num}_R_ES_LG.png`;
};
const imgUrl = (card, q='low') => card && card.image ? card.image + '/' + q + '.webp'
  : limitlessImg(card) || (card && S.imageOverrides && S.imageOverrides[card.id]) || '';
const hasImg = card => !!imgUrl(card);

/* precio Cardmarket de una carta (trend; holo si variante holo/reverse) */
/* Precios Cardmarket que TCGdex aun no enlaza (promos nuevas), leidos
   de Limitless/Cardmarket y fechados. El precio manual de Alvaro manda. */
const FALLBACK_PRICES = {
  'mep-117': {eur:7.04, at:'2026-12-28', src:'Cardmarket vía Limitless'},
};
function cardPrice(card, variant){
  const ov = card && S.priceOverrides && S.priceOverrides[card.id];
  if(ov && ov.eur > 0) return {trend:ov.eur, avg30:ov.eur, low:ov.eur, updated:ov.at, manual:true};
  const fb = card && FALLBACK_PRICES[card.id];
  const cm0 = card && card.pricing && card.pricing.cardmarket;
  if(fb && !cm0) return {trend:fb.eur, avg30:fb.eur, low:fb.eur, updated:fb.at, fallback:fb.src};
  const cm = card && card.pricing && card.pricing.cardmarket;
  if(!cm) return null;
  const holo = variant === 'holo' || variant === 'reverse';
  const trend = holo && cm['trend-holo'] ? cm['trend-holo'] : cm.trend;
  const avg30 = holo && cm['avg30-holo'] ? cm['avg30-holo'] : cm.avg30;
  if(trend == null && avg30 == null) return null;
  return {trend, avg30, low: cm.low, updated: cm.updated, idProduct: cm.idProduct};
}
function priceOf(cardId, variant){
  const c = cache['/cards/' + cardId];
  if(!c) return null;
  const p = cardPrice(c.d, variant);
  return p ? (p.trend ?? p.avg30) : null;
}
function cardmarketUrl(card){
  const cm = card && card.pricing && card.pricing.cardmarket;
  const q = encodeURIComponent((card ? card.name : '') + ' ' + (card && card.set ? card.set.name : ''));
  return 'https://www.cardmarket.com/es/Pokemon/Products/Search?searchString=' + q + (cm && cm.idProduct ? '&idProduct=' + cm.idProduct : '');
}

/* ---------- colección: helpers ---------- */
const copiesOf = cardId => S.copies.filter(c => c.cardId === cardId);
const qtyOf = cardId => copiesOf(cardId).reduce((a,c) => a + c.qty, 0);
const ownedCardIds = () => [...new Set(S.copies.map(c => c.cardId))];
const SPECIES_NORM = SPECIES.map(n => norm(n));
const dexCache = {};
function dexOfCard(card){
  if(!card) return null;
  if(card.id && dexCache[card.id] !== undefined) return dexCache[card.id];
  let dex = null;
  if(Array.isArray(card.dexId) && card.dexId.length) dex = card.dexId[0];
  else {
    const nameN = norm(card.name);
    const base = nameN.replace(/\s+(ex|v|vmax|vstar|gx|mega-?|de\s.+)$/,'').replace(/^mega-/,'').trim();
    const i = SPECIES_NORM.findIndex(n => n === base || nameN.startsWith(n));
    dex = i >= 0 ? i+1 : null;
  }
  if(card.id) dexCache[card.id] = dex;
  return dex;
}
function collectionValue(){
  let total = 0, priced = 0, unpriced = 0;
  for(const c of S.copies){
    const p = priceOf(c.cardId, c.variant);
    if(p == null) unpriced += c.qty; else { total += p * c.qty; priced += c.qty; }
  }
  return {total, priced, unpriced};
}
function addCopy(cardId, opts={}){
  const ex = S.copies.find(c => c.cardId===cardId && c.variant===(opts.variant||'normal') && c.lang===(opts.lang||S.settings.lang) && c.locationId===(opts.locationId||null));
  if(ex && !opts.forceNew){ ex.qty += (opts.qty||1);
    if(opts.pending) ex.pendingQty = (ex.pendingQty||0) + (opts.qty||1);
    if(opts.page) ex.page = opts.page; if(opts.slot) ex.slot = opts.slot;
    save(); return ex; }
  const copy = {id:uid(), cardId, qty:opts.qty||1, lang:opts.lang||S.settings.lang, variant:opts.variant||'normal',
    condition:opts.condition||'NM', locationId:opts.locationId||null, page:opts.page||null, slot:opts.slot||null,
    treatment:opts.treatment||null, note:'', addedAt:today(), source:opts.source||'manual',
    pendingQty: opts.pending ? (opts.qty||1) : 0};
  S.copies.push(copy); save(); return copy;
}

/* Cambia la variante de una copia; si ya existe otra igual, se fusionan. */
function setCopyVariant(copy, variant){
  if(copy.variant === variant) return copy;
  const other = S.copies.find(c => c !== copy && c.cardId === copy.cardId && c.variant === variant
    && c.lang === copy.lang && c.locationId === copy.locationId);
  if(other && copy.qty === 1){
    other.qty += 1;
    other.pendingQty = (other.pendingQty||0) + (copy.pendingQty||0);
    S.copies = S.copies.filter(c => c !== copy);
    save(); return other;
  }
  if(copy.qty > 1){ copy.qty -= 1;
    const wasPending = (copy.pendingQty||0) > 0;
    if(wasPending) copy.pendingQty -= 1;
    return addCopy(copy.cardId,
    {variant, lang:copy.lang, condition:copy.condition, locationId:copy.locationId,
     page:copy.page, slot:copy.slot, treatment:copy.treatment, source:copy.source,
     pending:wasPending}); }
  copy.variant = variant; save(); return copy;
}

/* Objetivo Pokedex (Alvaro, 28-12-2026): de momento entra todo, y con
   los años se sustituye por holo/reverse o rareza superior. La brillante
   manda como titular; la comun sin brillo queda marcada para sustituir. */
function qualifiesForPokedex(card, variant){
  if(variant === 'holo' || variant === 'reverse') return true;
  const r = norm(card && card.rarity);
  if(!r) return false;
  return !/^(comun|poco comun|common|uncommon)$/.test(r);
}
function pokedexOwnedByDex(){
  const byDex = {};
  for(const c of S.copies){
    if(c.qty <= 0) continue;
    const cached = cache['/cards/'+c.cardId];
    if(!cached) continue;
    const d = dexOfCard(cached.d);
    if(!d) continue;
    const list = byDex[d] = byDex[d] || [];
    if(!list.includes(c.cardId)){
      if(qualifiesForPokedex(cached.d, c.variant)) list.unshift(c.cardId);
      else list.push(c.cardId);
    }
  }
  return byDex;
}
function cardRank(card, variant){
  const r = norm(card && card.rarity);
  let score = 0;
  if(/hiper|secreta/.test(r)) score = 70;
  else if(/ultra|ilustracion especial/.test(r)) score = 60;
  else if(/ilustracion/.test(r)) score = 50;
  else if(/mega|rara holo|rara/.test(r)) score = 40;
  else if(/poco comun/.test(r)) score = 20;
  else if(/comun/.test(r)) score = 10;
  if(variant === 'holo') score += 15;
  if(variant === 'reverse') score += 12;
  return score;
}
function slotIsShiny(cardId){
  const cached = cache['/cards/'+cardId];
  if(!cached) return false;
  return S.copies.some(c => c.cardId === cardId && c.qty > 0 && qualifiesForPokedex(cached.d, c.variant));
}

/* ---------- tratamiento (cascada de la especificación) ---------- */
function suggestTreatment(card, {isNew=true, inGoal=false} = {}){
  const p = cardPrice(card);
  const price = p ? (p.trend ?? p.avg30 ?? 0) : 0;
  const rarity = norm(card && card.rarity);
  const special = /holo|ilustracion|ultra|secreta|hiper|mega|rara/.test(rarity) && rarity !== 'comun';
  if(price >= 35) return {code:'toploader', label:'Penny sleeve + toploader', why:'Vale ' + eur(price) + ': a proteger. Nunca toploader sin sleeve.'};
  if(inGoal || isNew){
    if(price >= 3 || special) return {code:'binder-sleeve', label:'Sleeve + bolsillo de binder', why:'Es de objetivo y merece funda.'};
    return {code:'binder', label:'Directa al bolsillo de binder', why:'Común de objetivo: sin gastar funda.'};
  }
  if(price >= 10) return {code:'venta', label:'Sleeve individual → carpeta de cambios', why:'Repetida vendible (' + eur(price) + ').'};
  if(price >= 1.5) return {code:'hits', label:'Sleeve individual → caja de hits', why:'Hit menor repetido.'};
  if(special) return {code:'sandwich', label:'Sleeve compartido → caja bulk holo', why:'Holo barata: sandwich anti-combadura.'};
  return {code:'bulk', label:'A pelo → caja bulk', why:'Común repetida sin valor de venta suelto.'};
}
/* ---------- ojo PSA 10: lo que parece bulk y no lo es ----------
   Las Raras Ilustración baratas son el caso clásico: raw de 3-15 € y
   PSA 10 de x10 a x50 (población baja, gem rate bajo). Sin fuente de
   precios gradeados gratuita y fiable, esto es una estimación por
   rareza, etiquetada como tal, con enlace para verificar ventas. */
function psaSurprise(card){
  const p = cardPrice(card);
  const raw = p ? (p.trend ?? p.avg30 ?? 0) : 0;
  if(!raw || raw > 60) return null;
  const r = norm(card && card.rarity);
  let mult = null, why = '';
  if(/ilustracion especial/.test(r) && raw <= 60){ mult = [4,10]; why = 'Ilustración especial: en PSA 10 multiplica'; }
  else if(/ilustracion/.test(r) && raw <= 25){ mult = [10,40]; why = 'Rara ilustración barata: el clásico que se dispara en PSA 10'; }
  else if(/ultra/.test(r) && raw <= 15){ mult = [5,15]; why = 'Full art barata: en PSA 10 puede multiplicar'; }
  else if(/promo/.test(r) && raw <= 15){ mult = [5,20]; why = 'Promo barata: población gradeada baja'; }
  if(!mult) return null;
  return {raw, lo: Math.round(raw*mult[0]), hi: Math.round(raw*mult[1]),
    multLo: mult[0], multHi: mult[1], why};
}
function psaCheckUrl(card){
  const q = encodeURIComponent(((card && card.name) || '') + ' ' + ((card && card.localId) || '') + ' PSA 10');
  return 'https://www.ebay.es/sch/i.html?_nkw=' + q + '&LH_Sold=1&LH_Complete=1';
}
/* ---------- destinos activos del escáner ----------
   Cada tratamiento cae en un sitio físico elegido por Alvaro (la caja
   de bulk que tiene abierta en la mesa, la de hits, la carpeta de
   cambios, el binder). Al capturar, la copia ya nace con ese destino
   y queda «pendiente de guardar» hasta que desliza la etiqueta para
   tirarla dentro: así la app sabe dónde está puesta de verdad. */
const DEST_KEYS = [['bulk','Bulk activo'],['hits','Hits'],['venta','Cambios'],['binder','Binder']];
function ensureScanDest(){
  S.settings.scanDest = S.settings.scanDest || {};
  const fallback = {bulk:'loc-bulk', hits:'loc-hits', venta:'loc-cambios', binder:'loc-binder-pokedex'};
  for(const [key] of DEST_KEYS){
    if(!S.locations.some(l => l.id === S.settings.scanDest[key])){
      const byId = S.locations.find(l => l.id === fallback[key]);
      const byKind = S.locations.find(l => key === 'binder' ? l.kind !== 'caja' : l.kind === 'caja');
      S.settings.scanDest[key] = (byId || byKind || S.locations[0] || {}).id || null;
    }
  }
  return S.settings.scanDest;
}
const locName = id => (S.locations.find(l => l.id === id) || {}).name || 'Bandeja';
const locCount = id => S.copies.filter(c => c.locationId === id).reduce((a,c) => a + c.qty, 0);
const pendingTotal = () => S.copies.reduce((a,c) => a + (c.pendingQty||0), 0);
function destinationFor(treat, {linkedGoal=null, goalPage=null, goalSlot=null, dex=null} = {}){
  const dest = ensureScanDest();
  const code = treat && treat.code;
  if(code === 'binder' || code === 'binder-sleeve'){
    const locationId = linkedGoal ? linkedGoal.binderId : dest.binder;
    const page = goalPage || (dex ? Math.floor((dex-1)/9)+1 : null);
    const slot = goalSlot || (dex ? (dex-1)%9+1 : null);
    return {key:'binder', locationId, page, slot,
      label: locName(locationId) + (page ? ' · pág. ' + page + ' bolsillo ' + slot : '')};
  }
  if(code === 'venta') return {key:'venta', locationId:dest.venta, page:null, slot:null, label:locName(dest.venta)};
  if(code === 'toploader' || code === 'gradear' || code === 'onetouch' || code === 'hits')
    return {key:'hits', locationId:dest.hits, page:null, slot:null, label:locName(dest.hits)};
  return {key:'bulk', locationId:dest.bulk, page:null, slot:null, label:locName(dest.bulk)};
}
function gradingAdvice(card, lang){
  const psa = psaSurprise(card);
  if(psa) return 'OJO PSA 10: raw ' + eur(psa.raw) + ', pero en 10 puede valer ~' + eur(psa.lo) + '–' + eur(psa.hi) +
    ' (x' + psa.multLo + '–x' + psa.multHi + ', estimación). No es bulk: toploader, revisa centrado y verifica ventas antes de gradear.';
  const p = cardPrice(card); const price = p ? (p.trend ?? 0) : 0;
  const threshold = (lang || S.settings.lang) === 'es' ? 120 : 80;
  if(price >= threshold) return 'Candidata a gradear solo si el centrado es 55/45 o mejor. En español la liquidez gradeada es baja: míralo en la lupa antes.';
  return 'No compensa gradear por dinero (raw ' + eur(price) + '). Si es sentimental, One-Touch UV de ~3,50 € y a la estantería.';
}

/* ---------- sonidos originales (Web Audio, sin audios de Pokémon) ---------- */
let audioCtx = null, masterGain = null;
function ac(){
  if(!audioCtx){
    audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    masterGain = audioCtx.createGain(); masterGain.connect(audioCtx.destination);
  }
  if(audioCtx.state==='suspended') audioCtx.resume();
  return audioCtx;
}
/* Silencio total inmediato: corta fuentes propias en curso y enmudece el
   master (también las notas sintetizadas ya programadas). El siguiente
   sonido intencionado vuelve a abrir el master. */
const activeCustomSrc = new Set();
function silenceAudio(){
  stopWobble();
  activeCustomSrc.forEach(src => { try{ src.stop(); }catch(e){} });
  activeCustomSrc.clear();
  if(masterGain){ try{ masterGain.gain.cancelScheduledValues(0); masterGain.gain.value = 0; }catch(e){} }
}
function unsilenceAudio(){ if(masterGain) masterGain.gain.value = 1; }
function noiseBurst(dur, filterFreq, gain){
  const ctx = ac(), buf = ctx.createBuffer(1, ctx.sampleRate*dur, ctx.sampleRate), d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * (1 - i/d.length);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(masterGain); src.start();
}
function tone(freq, t0, dur, type='sine', gain=.18){
  const ctx = ac(), o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + t0);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + t0 + .015);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t0 + dur);
  o.connect(g).connect(masterGain); o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + .05);
}
function sweepTone(f0, f1, dur){
  const ctx = ac(), o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
  g.gain.setValueAtTime(.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + dur + .05);
  o.connect(g).connect(masterGain); o.start(); o.stop(ctx.currentTime + dur + .1);
}
/* Sonidos propios: el usuario puede subir sus archivos (mp3/wav) y viven
   SOLO en su navegador (IndexedDB). Nunca se distribuyen con la app.
   Ranuras: wobble (balanceo buscando), penny (hit penny sleeve) y
   toploader (hit toploader o superior). La ranura antigua «capture»
   migra a «penny» sin perder el archivo. */
const customAudio = {wobble:null, penny:null, toploader:null, loaded:false};
/* Sonidos de la app: pistas originales sintetizadas por código y
   en sounds-data.js. Sin archivo propio suenan estas. */
const defaultAudio = {wobble:null, penny:null, toploader:null};
const DEFAULT_SOUND_KEY = ['wobble','penny','toploader'];
let defaultAudioPromise = null;
function loadDefaultAudio(){
  if(defaultAudioPromise) return defaultAudioPromise;
  defaultAudioPromise = (async () => {
    const files = {wobble:'sounds/balanceo.wav', penny:'sounds/captura.wav', toploader:'sounds/medalla.wav'};
    for(const key of DEFAULT_SOUND_KEY){
      try{
        // Primero el archivo visible del repo (sounds/*.wav); si aún no
        // está subido, la copia codificada en sounds-data.js.
        let res = await fetch(files[key]);
        if(!res.ok) res = await fetch(files[key].replace('.wav','.mp3'));
        if(res.ok){ defaultAudio[key] = await ac().decodeAudioData(await res.arrayBuffer()); continue; }
        throw new Error('sin archivo');
      }catch(e){
        try{
          const b64 = (window.MESA_SOUNDS||{})[key];
          if(!b64) continue;
          const bin = atob(b64); const buf = new Uint8Array(bin.length);
          for(let i=0;i<bin.length;i++) buf[i]=bin.charCodeAt(i);
          defaultAudio[key] = await ac().decodeAudioData(buf.buffer);
        }catch(e2){ /* queda la síntesis de respaldo */ }
      }
    }
    return defaultAudio;
  })();
  return defaultAudioPromise;
}
let customAudioPromise = null;
function audioDb(){
  return new Promise((res, rej) => {
    const rq = indexedDB.open('triaje-audio', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('files');
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function audioStore(op, key, blob){
  const db = await audioDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('files', op === 'get' ? 'readonly' : 'readwrite');
    const st = tx.objectStore('files');
    const rq = op === 'get' ? st.get(key) : op === 'put' ? st.put(blob, key) : st.delete(key);
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
function loadCustomAudio(){
  if(customAudio.loaded) return Promise.resolve(customAudio);
  if(customAudioPromise) return customAudioPromise;
  customAudioPromise = (async () => {
    try{
      // Migración: el sonido guardado en la ranura antigua pasa a penny.
      const legacy = await audioStore('get', 'capture').catch(()=>null);
      if(legacy){
        const existing = await audioStore('get', 'penny').catch(()=>null);
        if(!existing) await audioStore('put', 'penny', legacy);
        await audioStore('delete', 'capture').catch(()=>{});
      }
      for(const key of ['wobble','penny','toploader']){
        try{
          const blob = await audioStore('get', key);
          if(blob) customAudio[key] = await ac().decodeAudioData(await blob.arrayBuffer());
        }catch(e){ /* sin archivo propio en esta ranura */ }
      }
    }catch(e){ /* IndexedDB no disponible: suenan los de la app */ }
    customAudio.loaded = true;
    return customAudio;
  })();
  return customAudioPromise;
}
async function setCustomAudio(key, file){
  if(!file) return;
  const buf = await ac().decodeAudioData((await file.arrayBuffer()).slice(0));
  await audioStore('put', key, file);
  customAudio[key] = buf;
  customAudio.loaded = true;
}
async function clearCustomAudio(key){
  await audioStore('delete', key);
  customAudio[key] = null;
  if(key === 'wobble') stopWobble();
  else { activeCustomSrc.forEach(src => { try{ src.stop(); }catch(e){} }); activeCustomSrc.clear(); }
}
function playBuffer(buf, {gain=.8, loop=false} = {}){
  const ctx = ac(), src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; src.loop = loop; g.gain.value = gain;
  src.connect(g).connect(masterGain); src.start();
  if(!loop){ activeCustomSrc.add(src); src.onended = () => activeCustomSrc.delete(src); }
  return src;
}
/* Nivel de sonido según tratamiento: toploader/gradear/onetouch = hit
   grande; sleeve individual (binder, hits, venta) = hit penny sleeve;
   el resto (bulk, sandwich, binder sin funda) = golpe seco, sin captura. */
function soundLevelForTreatment(code){
  if(['toploader','gradear','onetouch'].includes(code)) return 'toploader';
  if(['binder-sleeve','hits','venta'].includes(code)) return 'penny';
  return 'bulk';
}
/* Balanceo mientras busca: archivo propio o el de la app, en bucle
   suave (gain .35 el de la app). Nada de clics de fondo. */
let wobbleSrc = null;
/* Nota chiptune: onda cuadrada/triangular, envolvente cortísima. */
function chip(freq, t0, dur, {type='square', gain=.1, slideTo=null} = {}){
  const ctx = ac(), o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + t0);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + t0 + dur);
  f.type = 'lowpass'; f.frequency.value = 5200;
  g.gain.setValueAtTime(gain, ctx.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t0 + dur);
  o.connect(f).connect(g).connect(masterGain);
  o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + .03);
}
function thock(t0, pitch, gain){
  const ctx = ac(), o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sine';
  o.frequency.setValueAtTime(pitch, ctx.currentTime + t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(60, pitch*.45), ctx.currentTime + t0 + .1);
  f.type = 'lowpass'; f.frequency.value = 800;
  g.gain.setValueAtTime(0, ctx.currentTime + t0);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + t0 + .01);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t0 + .13);
  o.connect(f).connect(g).connect(masterGain);
  o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + .16);
}
function startWobble(){
  if(!S.settings.sound || wobbleSrc || document.hidden) return;
  if(route.name !== 'scan') return; // nunca sonar fuera del escáner
  try{
    ac(); loadDefaultAudio();
    const buf = customAudio.wobble || defaultAudio.wobble;
    if(buf){ unsilenceAudio(); wobbleSrc = playBuffer(buf, {gain: customAudio.wobble ? .5 : .35, loop:true}); }
    else loadDefaultAudio().then(() => { if(!wobbleSrc && S.settings.sound && !document.hidden && route.name === 'scan') startWobble(); });
  }catch(e){}
}
function stopWobble(){
  if(wobbleSrc){ try{ wobbleSrc.stop(); }catch(e){} wobbleSrc = null; }
}
/* Captura por nivel de tratamiento:
   - penny: archivo propio o captura de la app (captura de la app).
   - toploader: archivo propio o medalla de la app (medalla de la app).
   Si el WAV aún no cargó, síntesis de respaldo equivalente.
   - bulk: golpe seco, ningún sonido de captura.
   Devuelve la duración en ms para que el bucle deje sonar entero.
   Ninguna melodía registrada: notas y ritmo propios. */
function playCapture(level){
  if(level === 'new') level = 'penny';
  if(level === 'hit') level = 'toploader';
  stopWobble();
  if(!S.settings.sound) return 0;
  try{
    ac(); unsilenceAudio();
    if(level !== 'bulk') loadDefaultAudio();
    if(level !== 'bulk' && (customAudio[level] || defaultAudio[level])){
      const buf = customAudio[level] || defaultAudio[level];
      playBuffer(buf, {gain:.9});
      navigator.vibrate && navigator.vibrate(level === 'toploader' ? [30,40,60] : [15,40,30]);
      return Math.round(buf.duration * 1000);
    }
    if(level === 'bulk'){
      thock(0, 150, .3); noiseBurst(.1, 300, .3);
      chip(196, .03, .12, {type:'triangle', gain:.1, slideTo:147});
      navigator.vibrate && navigator.vibrate(12);
      return 300;
    }
    // clic de cierre
    noiseBurst(.04, 6000, .28);
    chip(1568, 0, .05, {gain:.09, slideTo:784});
    thock(.01, 320, .18);
    // tres balanceos, cada vez más flojos
    [[.2, 240, .2], [.56, 215, .15], [.92, 195, .1]].forEach(([t, p, gn]) => {
      chip(1047, t, .03, {gain:.04});
      thock(t + .015, p, gn);
    });
    // destello final: arpegio ascendente brillante + acorde suave
    [1319, 1568, 1976, 2637].forEach((f,i) => chip(f, 1.28 + i*.07, .34, {gain:.085}));
    [659, 988].forEach(f => tone(f, 1.28, .7, 'triangle', .09));
    chip(3520, 1.56, .4, {gain:.04});
    let dur = 1950;
    if(level === 'toploader'){
      // medalla: arpegio alegre de 4 notas con armonía
      [1047, 1319, 1568, 2093].forEach((f,i) => {
        chip(f, 1.62 + i*.09, .42, {gain:.1});
        chip(f/2, 1.62 + i*.09, .42, {type:'triangle', gain:.07});
      });
      dur = 2450;
    }
    navigator.vibrate && navigator.vibrate(level === 'toploader' ? [30,40,60] : [15,40,30]);
    return dur;
  }catch(e){ return 0; }
}
function playPlastic(){ if(!S.settings.sound) return; try{ ac(); unsilenceAudio(); noiseBurst(.14, 1800, .12); }catch(e){} }

/* ---------- UI base ---------- */
const view = $('#view');
let route = {name:'home', params:{}};
function toast(msg, ms=3200){
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(()=> t.hidden = true, ms);
}
function openSheet(html){
  // Hoja sobre el escáner: pausa de verdad (cámara, bucle y sonidos)
  // para que no capture ni suene detrás. Se reanuda con el botón Auto.
  if(route.name === 'scan') pauseScanner();
  $('#sheet').innerHTML = html; $('#sheet').hidden = false; $('#sheet-backdrop').hidden = false;
  $('#sheet').scrollTop = 0;
}
function closeSheet(){ $('#sheet').hidden = true; $('#sheet-backdrop').hidden = true; }
$('#sheet-backdrop').addEventListener('click', closeSheet);
function renderSyncPill(){
  const pill = $('#sync-pill');
  if(!S.settings.driveClientId){ pill.textContent = 'solo local'; pill.className = 'sync-pill'; return; }
  if(S.meta.dirty){ pill.textContent = 'copia pendiente'; pill.className = 'sync-pill dirty'; }
  else { pill.textContent = 'Drive al día'; pill.className = 'sync-pill ok'; }
}
const ICONS = {
  home:'<path d="M4 20h16M6 20V9l6-5 6 5v11"/><rect x="10" y="13" width="4" height="6"/>',
  explore:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>',
  binder:'<rect x="6" y="3" width="13" height="18" rx="2"/><path d="M10 3v18"/><circle cx="13" cy="8" r=".6"/><circle cx="13" cy="12" r=".6"/><circle cx="13" cy="16" r=".6"/>',
  goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
  budget:'<path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z"/><path d="M9 8h6M9 12h6"/>',
  trade:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  loupe:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M8 10.5h5M10.5 8v5"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
};
function renderTabbar(){
  const tabs = [['home','Tapete'],['explore','Explorar'],['goals','Objetivos'],['scan','Escanear'],['binders','Binders'],['budget','Presupuesto'],['more','Más']];
  $('#tabbar').innerHTML = tabs.map(([name,label]) =>
    name === 'scan'
      ? `<button class="scan-fab ${route.name==='scan'?'active':''}" data-go="scan"><span class="fab"><svg viewBox="0 0 24 24">${ICONS.scan}</svg></span>${label}</button>`
      : `<button class="${route.name===name?'active':''}" data-go="${name}"><svg viewBox="0 0 24 24">${ICONS[name==='binders'?'binder':name==='more'?'settings':name]||ICONS.home}</svg>${label}</button>`
  ).join('');
  $$('#tabbar [data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
}
function go(name, params={}){
  pauseScanner();
  scannerCtl = null;
  stopCamera();
  stopWobble();
  route = {name, params};
  renderTabbar();
  const fn = VIEWS[name] || VIEWS.home;
  view.innerHTML = '<p class="muted">Cargando…</p>';
  Promise.resolve(fn(params)).catch(err => {
    view.innerHTML = `<div class="empty-note">Algo falló: ${esc(err.message)}<br><button class="btn ghost small" onclick="location.reload()">Recargar</button></div>`;
  });
  window.scrollTo(0,0);
}
function cardTile(card, {missing=false} = {}){
  const owned = qtyOf(card.id);
  const p = priceOf(card.id);
  return `<button class="ccard ${missing && !owned ? 'missing':''}" data-card="${esc(card.id)}">
    ${owned ? `<span class="owned-badge">×${owned}</span>` : ''}
    ${hasImg(card) ? `<img loading="lazy" src="${imgUrl(card)}" alt="${esc(card.name)}">` : `<div class="noimg">${esc(card.name)}<br><span class="tiny">sin imagen</span></div>`}
    <div class="meta"><b>${esc(card.name)}</b><span class="muted">${esc(card.localId||'')}</span>
    ${p!=null ? ` · <span class="price">~${eur(p)}</span>` : ''}</div></button>`;
}
function bindCardTiles(root=document){
  $$('[data-card]', root).forEach(el => el.addEventListener('click', () => openCardDetail(el.dataset.card)));
}
const FOOTER = `<p class="footer-note">Mesa del coleccionista es una herramienta de coleccionista sin afiliación con Nintendo, Creatures Inc., GAME FREAK ni The Pokémon Company. Pokémon y los nombres de las cartas son marcas de sus propietarios. Catálogo e imágenes vía TCGdex; precios de referencia Cardmarket (snapshot diario, no por idioma ni estado de tu copia).</p>`;

/* ---------- boletín / KPIs / trackers (pull-on-open) ---------- */
async function refreshOwnedPrices(){
  const ids = ownedCardIds();
  const hits = ids.filter(id => (priceOf(id) ?? 0) > 2);
  const rest = ids.filter(id => !hits.includes(id));
  for(const id of [...hits, ...rest].slice(0, 120)){
    try{ await getCard(id, true); }catch(e){}
  }
}
function weeklySnapshotIfDue(){
  const last = S.snapshots[S.snapshots.length-1];
  const weekAgo = Date.now() - 7*24*3600*1000;
  if(last && new Date(last.date).getTime() > weekAgo) return null;
  const {total} = collectionValue();
  const movers = [];
  if(last && last.prices){
    for(const [cardId, from] of Object.entries(last.prices)){
      const to = priceOf(cardId);
      if(to != null && from > 0 && Math.abs(to-from) >= 1) movers.push({cardId, from, to});
    }
    movers.sort((a,b) => Math.abs(b.to-b.from) - Math.abs(a.to-a.from));
  }
  const prices = {};
  for(const id of ownedCardIds()){ const p = priceOf(id); if(p != null) prices[id] = p; }
  const snap = {date: today(), total, prices, topMovers: movers.slice(0,5)};
  S.snapshots.push(snap); save();
  return {snap, prev: last || null};
}
function alertsOnOpen(){
  const notes = [];
  S.goals = S.goals || []; S.locations = S.locations || []; S.copies = S.copies || [];
  S.pokedexSlots = S.pokedexSlots || {}; S.trackers = S.trackers || [];
  for(const t of S.trackers){
    const p = trackerPrice(t);
    if(p == null) continue;
    if(t.targetPrice && p <= t.targetPrice) notes.push({kind:'tracker', text:`${t.label} está a ~${eur(p)} (tu objetivo: ${eur(t.targetPrice)}).`});
    const h = t.history || [];
    if(h.length >= 2){
      const prev = h[h.length-2].price;
      if(prev > 0 && Math.abs(p/prev - 1) > 0.10)
        notes.push({kind:'tracker', text:`${t.label} ${p>prev?'subió':'bajó'} un ${Math.abs(Math.round((p/prev-1)*100))}% desde tu última visita: ${eur(prev)} → ~${eur(p)}.`});
    }
  }
  const last = S.snapshots[S.snapshots.length-1];
  if(last && last.prices){
    const cambios = new Set(S.copies.filter(c => c.locationId === 'loc-cambios').map(c => c.cardId));
    for(const id of cambios){
      const from = last.prices[id], to = priceOf(id);
      if(from && to && to > from*1.3 && to-from > 5){
        const c = cache['/cards/'+id];
        notes.push({kind:'mover', text:`${c ? c.d.name : id} subió de ${eur(from)} a ~${eur(to)} esta semana. Está en tu carpeta de cambios.`});
      }
    }
  }
  return notes;
}



/* ---------- VALORACIÓN DE PRODUCTO: sello de tienda ----------
   Escala A-D por formato, no por expansión: manda el €/sobre.
   goodMax = precio bueno de referencia en España; null = no hay precio
   bueno, se compra por la promo o para regalar, no por los sobres. */
const PRODUCT_RATINGS = [
  {key:'display', name:'Display · 36 sobres', grade:'A', packs:36, goodMax:170, perPack:'~4,7 €/sobre',
   verdict:'El mejor €/sobre', why:'Si está a PVP o cerca, nada lo bate. Muchos duplicados, eso sí.'},
  {key:'halfbox', name:'Media caja · 18 sobres', grade:'A−', packs:18, goodMax:90, perPack:'~5,0 €/sobre',
   verdict:'Muy buena', why:'Casi el €/sobre del display sin soltar tanto dinero.'},
  {key:'bundle', name:'Booster Bundle · 6 sobres', grade:'B+', packs:6, goodMax:35, perPack:'~5,8 €/sobre',
   verdict:'La compra mensual sensata', why:'Solo sobres, sin cartón de relleno. El formato de cada mes.'},
  {key:'etb', name:'ETB · 9 sobres', grade:'B', packs:9, goodMax:65, perPack:'~7,2 €/sobre, con extras',
   verdict:'Buena, la primera', why:'Promo, fundas y caja la salvan una vez por expansión. Repetirla baja a C+.'},
  {key:'blister', name:'Blíster · 3 sobres + promo', grade:'B−', packs:3, goodMax:20, perPack:'~6,7 €/sobre',
   verdict:'Aceptable a PVP', why:'La promo endulza; por encima de 20 € ya no.'},
  {key:'japanese', name:'Caja japonesa · 30 sobres de 5', grade:'B−', packs:30, goodMax:65, perPack:'~2,2 €/sobre de 5 cartas',
   verdict:'Mucho por poco, en japonés', why:'Barata por carta; el hit japonés se vende peor aquí.'},
  {key:'pack', name:'Sobre suelto', grade:'C+', packs:1, goodMax:6, perPack:'4,50–6 € el sobre',
   verdict:'Solo a PVP y en tienda fiable', why:'De desconocidos puede venir pesado o resellado.'},
  {key:'prerelease', name:'Caja de presentación', grade:'C+', packs:4, goodMax:30, perPack:'~6–7 €/sobre, con mazo',
   verdict:'Para jugar el evento', why:'Vale por la presentación y la promo, no por los sobres.'},
  {key:'deck', name:'Mazo preconstruido', grade:'C', packs:0, goodMax:30, perPack:'sin sobres',
   verdict:'Solo si quieres jugar', why:'60 cartas listas y cero emoción de sobre.'},
  {key:'collection', name:'Colección · promo + pocos sobres', grade:'C−', packs:null, goodMax:null, perPack:'~7–10 €/sobre',
   verdict:'Pagas la promo', why:'Si el Pokémon de la promo no te encanta, no compensa.'},
  {key:'premium', name:'Colección premium / ultra', grade:'D+', packs:null, goodMax:null, perPack:'~7,5–10 €/sobre',
   verdict:'Pagas promo y cartón', why:'Caja bonita, €/sobre malo. Solo si te encanta.'},
  {key:'tin', name:'Lata / caja metálica', grade:'D', packs:null, goodMax:null, perPack:'~7–10 €/sobre',
   verdict:'No suele rentar', why:'La lata se queda; el €/sobre es de los peores. Para regalar.'},
  {key:'minitin', name:'Minilata · 2 sobres', grade:'D', packs:2, goodMax:null, perPack:'~7,5–9 €/sobre',
   verdict:'Bonita, mala compra', why:'Dos sobres a precio de casi tres. Solo por el diseño.'},
  {key:'giftbox', name:'Caja regalo / minisobres', grade:'D', packs:null, goodMax:null, perPack:'minisobres de 3 cartas',
   verdict:'Para compartir, no para coleccionar', why:'Pensada para regalar; el contenido es testimonial.'},
];
const ratingByKey = k => PRODUCT_RATINGS.find(r => r.key === k) || null;
/* Clasifica un producto por su formato. Sin encaje claro: null, sin sello
   antes que sello inventado. */
function classifyProduct(text){
  const t = ' ' + norm(text).replace(/[^a-z0-9]+/g,' ') + ' ';
  if(/ por anunciar | otro sellado /.test(t)) return null;
  if(/minilata|mini lata/.test(t)) return ratingByKey('minitin');
  if(/lata|metalica| tin /.test(t)) return ratingByKey('tin');
  if(/ultra ?premium|premium/.test(t)) return ratingByKey('premium');
  if(/coleccion/.test(t)) return ratingByKey('collection');
  if(/media caja|18 sobres|half/.test(t)) return ratingByKey('halfbox');
  if(/display|36 sobres/.test(t)) return ratingByKey('display');
  if(/bundle|lote de sobres|6 sobres/.test(t)) return ratingByKey('bundle');
  if(/ etb |elite trainer|entrenador elite/.test(t)) return ratingByKey('etb');
  if(/japones|japon|high class/.test(t)) return ratingByKey('japanese');
  if(/presentacion|prerelease|build battle/.test(t)) return ratingByKey('prerelease');
  if(/blister|3 sobres/.test(t)) return ratingByKey('blister');
  if(/mazo|deck|baraja/.test(t)) return ratingByKey('deck');
  if(/caja regalo|minisobre|san valentin/.test(t)) return ratingByKey('giftbox');
  if(/sobre|booster/.test(t)) return ratingByKey('pack');
  return null;
}
function sealHtml(r){
  if(!r) return '';
  return `<span class="seal seal-${r.grade[0].toLowerCase()}" title="${esc(r.name)}: ${esc(r.verdict)}">${esc(r.grade)}</span>`;
}
function productChip(p){
  const r = classifyProduct(p);
  return `<span class="chip prod-chip">${sealHtml(r)}${esc(p)}</span>`;
}
function ratingLineHtml(r){
  if(!r) return '';
  const good = r.goodMax ? `precio bueno ≤ ${eur(r.goodMax)}` : 'sin precio bueno: por la promo o para regalar';
  return `<div class="rating-line">${sealHtml(r)}<span><b>${esc(r.verdict)}</b> · ${esc(r.perPack)} · ${good}</span></div>`;
}
/* ¿El precio metido está por encima del precio bueno de referencia? */
function priceCheckHtml(r, price, target){
  if(!r || !r.goodMax) return '';
  const lines = [];
  if(price != null && price > r.goodMax)
    lines.push(`<div class="dymo red" style="margin-top:8px">caro para lo que es · bueno ≤ ${eur(r.goodMax)}</div>`);
  else if(price != null)
    lines.push(`<div class="dymo green" style="margin-top:8px">a precio bueno (≤ ${eur(r.goodMax)})</div>`);
  if(target && target > r.goodMax)
    lines.push(`<div class="dymo red" style="margin-top:8px">tu objetivo supera el precio bueno (≤ ${eur(r.goodMax)})</div>`);
  return lines.join('');
}
function ratingForTracker(t){
  let r = classifyProduct(t.productType || '') || classifyProduct(t.label || '');
  if(r && r.key === 'etb'){
    const repeated = S.trackers.some(x => x.id !== t.id && x.kind === 'sealed' &&
      (classifyProduct(x.productType||'')||{}).key === 'etb' &&
      norm(x.setName||'') === norm(t.setName||'') && t.setName);
    if(repeated) r = {...r, grade:'C+', verdict:'ETB repetida',
      why:'La segunda de la expansión: pagas otra vez promo, fundas y caja.'};
  }
  return r;
}
function viewRatings(){
  view.innerHTML = `<span class="dymo amber">Etiqueta de estantería</span><h1>Qué merece la pena</h1>
    <p class="small muted">Sello por formato, no por expansión: manda el €/sobre. Precios buenos de referencia en España.</p>
    <div class="shelf-labels">${PRODUCT_RATINGS.map(r => `
      <div class="shelf-label">
        ${sealHtml(r)}
        <span class="grow"><b>${esc(r.name)}</b> · ${esc(r.verdict)}<br>
        <span class="shelf-why">${esc(r.why)}</span></span>
        <span class="shelf-price">${r.goodMax ? '≤ ' + eur(r.goodMax) : 'solo por la promo'}<br>
        <span class="shelf-perpack">${esc(r.perPack)}</span></span>
      </div>`).join('')}</div>
    <p class="small muted" style="margin-top:12px">Regla corta: sobres antes que cartón. Bundle cada mes, una ETB por expansión que te guste, display ahorrando. Latas y colecciones, solo si la promo te encanta.</p>
    ${FOOTER}`;
}

/* ---------- LO QUE VIENE: próximas expansiones y productos ----------
   Lista editable investigada el 26-12-2026. Estado: 'oficial' = fecha
   publicada por The Pokémon Company; 'reportado' = prensa especializada /
   distribuidores, sin confirmación oficial; 'sin fecha' = anunciado sin día.
   Si TCGdex lista un set futuro, se suma solo (ver upcomingAll). */
const UPCOMING_INFO_DATE = '26-12-2026';
const UPCOMING = [
  {name:'Caja de San Valentín 2027', kind:'Producto', date:'2027-01-15', status:'oficial',
   detail:'20 minisobres de 3 cartas para compartir. Fecha internacional; España, 1.er trimestre sin día confirmado.',
   products:['Caja regalo'], source:'https://www.collexstash.com/es/news/calendario-pokemon-tcg-2026-2027-expansiones-fechas'},
  {name:'Presentaciones de Puños Fluidos', kind:'Evento en tiendas', date:'2027-01-23', status:'oficial',
   detail:'Torneos de presentación en tiendas Play! Pokémon, antes de la salida.',
   products:['Caja de presentación'], source:'https://lacasadekartus.com/calendario-lanzamientos-pokemon-tcg/'},
  {name:'Colección Día de Pokémon 2027', kind:'Producto', date:'2027-01-29', status:'oficial',
   detail:'Pikachu promocional sellado, moneda y 3 sobres. Fecha internacional; España, 1.er trimestre.',
   products:['Colección'], source:'https://www.collexstash.com/es/news/calendario-pokemon-tcg-2026-2027-expansiones-fechas'},
  {name:'Minilatas Aguas Magnas', kind:'Producto', date:'2027-01-29', status:'oficial',
   detail:'5 diseños (Staryu, Slowbro, Dragonair, Froakie, Amaura), 2 sobres por lata. Fecha internacional.',
   products:['Minilata'], source:'https://www.collexstash.com/es/news/calendario-pokemon-tcg-2026-2027-expansiones-fechas'},
  {name:'Megaevolución · Puños Fluidos', kind:'Expansión', date:'2027-02-06', status:'oficial',
   detail:'La siguiente expansión tras Dominio Delta. Más de 110 cartas, Mega-Lucario Z ex al frente, primeras Megaevoluciones Z. En TCG Live el 4 de febrero. Basada en Aura Seeker (Japón).',
   products:['ETB (promo Riolu)','Booster Bundle','Display 36 sobres','Blíster 3 sobres','Sobre suelto'],
   source:'https://lacasadekartus.com/calendario-lanzamientos-pokemon-tcg/'},
  {name:'Mega-Rayquaza ex · Colección Premium de Torneo', kind:'Producto', date:'2027-02-12', status:'oficial',
   detail:'4 promos holográficas, 8 sobres, fundas y caja de mazo. Fecha internacional.',
   products:['Colección premium'], source:'https://tcghunters.com/en/guides/pokemon-tcg-release-calendar-2027-en-and-jp'},
  {name:'Latas Heroic Charge', kind:'Producto', date:'2027-02-12', status:'reportado',
   detail:'Latas de Pikachu, Eevee y Mega-Rayquaza con 4 sobres y promo. Fecha de distribuidores, sin confirmar.',
   products:['Lata'], source:'https://tcghunters.com/en/guides/pokemon-tcg-release-calendar-2027-en-and-jp'},
  {name:'MEGA × MEGA Parade (Japón)', kind:'Expansión japonesa', date:'2027-02-19', status:'reportado',
   detail:'High Class Pack japonés reportado para esta fecha. Sin anuncio occidental: no es fecha para España.',
   products:['Caja japonesa'], source:'https://tcghunters.com/en/guides/pokemon-tcg-release-calendar-2027-en-and-jp'},
  {name:'Mega-Lucario Z ex · Colección Premium', kind:'Producto', date:'2027-03-06', status:'reportado',
   detail:'Promo de arte alternativo, carta gigante y 8 sobres. Fecha reportada, sin confirmar.',
   products:['Colección premium'], source:'https://tcghunters.com/en/guides/pokemon-tcg-release-calendar-2027-en-and-jp'},
  {name:'Latas apilables Megaevolución', kind:'Producto', date:'2027-03-06', status:'reportado',
   detail:'3 diseños, 3 sobres por lata. Fecha reportada, sin confirmar.',
   products:['Lata'], source:'https://tcghunters.com/en/guides/pokemon-tcg-release-calendar-2027-en-and-jp'},
  {name:'Nueva serie ex★ · Raikou, Entei y Suicune', kind:'Expansión', date:null, status:'sin fecha',
   detail:'Serie anunciada en el Mundial de agosto de 2026. En Japón se reportan tres sets el 21-05-2027; sin fecha oficial para España.',
   products:['Por anunciar'], source:'https://www.collexstash.com/es/news/calendario-pokemon-tcg-2026-2027-expansiones-fechas'},
];
const daysUntil = iso => Math.round((new Date(iso + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 86400000);
function countdownLabel(iso){
  if(!iso) return 'sin fecha oficial';
  const d = daysUntil(iso);
  if(d < 0) return 'ya salió';
  if(d === 0) return '¡hoy!';
  if(d === 1) return 'mañana';
  return 'en ' + d + ' días';
}
const fmtDate = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('es-ES', {day:'numeric', month:'short', year:'numeric'}) : '—';
async function upcomingAll(){
  const list = UPCOMING.filter(u => !u.date || daysUntil(u.date) >= -7).map(u => ({...u}));
  try{
    const sets = await getSets();
    for(const st of sets.slice(-8)){
      if(list.some(u => norm(u.name).includes(norm(st.name)))) continue;
      const d = await getSet(st.id).catch(()=>null);
      if(d && d.releaseDate && daysUntil(d.releaseDate) >= 0)
        list.push({name:d.name, kind:'Expansión', date:d.releaseDate, status:'oficial',
          detail:'Detectada en TCGdex. ' + (d.cardCount ? d.cardCount.total + ' cartas.' : ''),
          products:['ETB','Booster Bundle','Display'], source:'https://tcgdex.dev/'});
    }
  }catch(e){ /* sin conexión: la lista investigada basta */ }
  return list.sort((a,b) => (a.date||'9999') < (b.date||'9999') ? -1 : 1);
}
function upcomingRow(u){
  const tag = u.status === 'oficial' ? '<span class="dymo green">oficial</span>'
    : u.status === 'reportado' ? '<span class="dymo amber">reportado</span>'
    : '<span class="dymo">sin fecha oficial</span>';
  return `<div class="obj upcoming-obj">
    <div class="row"><span class="grow"><span class="dymo">${esc(u.kind)}</span> ${tag}
      <div class="upcoming-name">${esc(u.name)}</div>
      <div class="small muted">${u.date ? fmtDate(u.date) : 'Fecha por anunciar'}</div></span>
      <span class="countdown">${esc(countdownLabel(u.date))}</span></div>
    <p class="small" style="margin:8px 0 6px">${esc(u.detail)}</p>
    <div class="chips" style="margin:0">${(u.products||[]).map(productChip).join('')}</div>
    <div class="row wrap" style="margin-top:8px">
      <button class="btn ghost small" data-track-sealed="${esc(u.name)}">Seguir un producto</button>
      <a class="btn ghost small" href="${esc(u.source)}" target="_blank" rel="noopener">Fuente</a>
    </div></div>`;
}
async function viewUpcoming(){
  view.innerHTML = `<span class="dymo amber">Calendario</span><h1>Lo que viene</h1>
    <p class="small muted">Próximas expansiones y productos tras Dominio Delta. Información del ${UPCOMING_INFO_DATE}; lo reportado puede moverse. Cada producto lleva su sello: A merece la pena, D es cartón bonito.</p>
    <button class="btn ghost small" data-go="ratings">Qué merece la pena: la escala</button>
    <div id="upcoming-list" class="list" style="margin-top:12px"><p class="muted">Cargando…</p></div>${FOOTER}`;
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  const list = await upcomingAll();
  const el = $('#upcoming-list'); if(!el) return;
  el.innerHTML = list.map(upcomingRow).join('') || '<div class="empty-note">Nada anunciado por ahora.</div>';
  bindUpcomingButtons(el);
}
function bindUpcomingButtons(root){
  $$('[data-track-sealed]', root).forEach(b => b.addEventListener('click', () => sealedTrackerSheet(b.dataset.trackSealed)));
}

/* ---------- TRACKER DE VALOR: cartas y sellado ---------- */
function trackerPrice(t){
  if(!t) return null;
  if(t.kind === 'sealed'){
    const h = t.history || [];
    return h.length ? h[h.length-1].price : null;
  }
  return priceOf(t.cardId);
}
function trackerSnapshot(t, price, manual=false){
  if(price == null || isNaN(price)) return;
  t.history = t.history || [];
  const last = t.history[t.history.length-1];
  if(last && last.date === today()){ last.price = price; last.manual = manual; }
  else t.history.push({date: today(), price, manual});
  if(t.startPrice == null) t.startPrice = price;
}
async function refreshTrackers(force=false){
  S.goals = S.goals || []; S.locations = S.locations || []; S.copies = S.copies || [];
  S.pokedexSlots = S.pokedexSlots || {}; S.trackers = S.trackers || [];
  for(const t of S.trackers){
    if(t.kind !== 'card' || !t.cardId) continue;
    try{ await getCard(t.cardId, force); }catch(e){}
    trackerSnapshot(t, priceOf(t.cardId));
  }
  save();
}
function pctLabel(from, to){
  if(from == null || to == null || !from) return '';
  const p = Math.round((to/from - 1) * 100);
  return `<span class="${p>=0?'up':'down'}">${p>=0?'+':''}${p}%</span>`;
}
function sparkline(history){
  const pts = (history||[]).filter(h => h.price != null);
  if(pts.length < 2) return '<span class="tiny muted">historial desde hoy</span>';
  const vals = pts.map(h=>h.price), min = Math.min(...vals), max = Math.max(...vals), span = (max-min) || 1;
  const coords = pts.map((h,i) => `${(i/(pts.length-1))*100},${26 - ((h.price-min)/span)*22}`).join(' ');
  const up = vals[vals.length-1] >= vals[0];
  return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${coords}" fill="none" stroke="${up?'var(--green)':'var(--red)'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
}
function trackerRow(t){
  const p = trackerPrice(t);
  const h = t.history || [];
  const start = t.startPrice ?? (h[0] && h[0].price);
  const prev = h.length >= 2 ? h[h.length-2].price : null;
  const alert10 = prev && p != null && Math.abs(p/prev - 1) > 0.10;
  const atTarget = t.targetPrice && p != null && p <= t.targetPrice;
  const card = t.cardId && cache['/cards/'+t.cardId] ? cache['/cards/'+t.cardId].d : null;
  const cmUrl = t.kind === 'sealed'
    ? 'https://www.cardmarket.com/es/Pokemon/Products/Search?searchString=' + encodeURIComponent(t.label)
    : (card ? cardmarketUrl(card) : '#');
  return `<div class="obj tracker-obj ${alert10||atTarget?'tracker-alert':''}">
    <div class="row">
      ${card && card.image ? `<img class="tracker-img" src="${imgUrl(card)}" alt="">` : `<span class="sealed-box" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS.budget}</svg></span>`}
      <span class="grow"><b>${esc(t.label)}</b><br>
      <span class="muted small">${t.kind==='sealed' ? esc(t.productType||'Sellado') + (t.setName?' · '+esc(t.setName):'') + ' · precio manual' : 'Carta · Cardmarket vía TCGdex'}</span></span>
      <span class="tracker-price">${p!=null ? '~'+eur(p) : 'sin precio'}</span>
    </div>
    <div class="row" style="margin-top:8px">${sparkline(h)}
      <span class="small muted grow">
      ${start!=null && p!=null ? 'desde que sigues: ' + pctLabel(start,p) : ''}
      ${prev!=null && p!=null ? ' · última visita: ' + pctLabel(prev,p) : ''}
      ${t.paidPrice ? '<br>pagaste ' + eur(t.paidPrice) + (p!=null ? ' · ' + pctLabel(t.paidPrice,p) : '') : ''}
      ${t.targetPrice ? '<br>objetivo ' + eur(t.targetPrice) : ''}
      </span></div>
    ${t.kind==='sealed' ? ratingLineHtml(ratingForTracker(t)) + priceCheckHtml(ratingForTracker(t), p, t.targetPrice) : ''}
    ${alert10 ? `<div class="dymo ${p>prev?'green':'red'}" style="margin-top:8px">${p>prev?'subió':'bajó'} más del 10% desde tu última visita</div>` : ''}
    ${atTarget ? '<div class="dymo green" style="margin-top:8px">a tu precio objetivo</div>' : ''}
    <div class="row wrap" style="margin-top:10px">
      ${t.kind==='sealed' ? `<button class="btn ghost small" data-manual="${esc(t.id)}">Meter precio de hoy</button>` : `<button class="btn ghost small" data-card="${esc(t.cardId)}">Ver carta</button>`}
      <a class="btn ghost small" href="${cmUrl}" target="_blank" rel="noopener">Cardmarket</a>
      <button class="btn ghost small" data-edittrack="${esc(t.id)}">Objetivo / pagado</button>
      <button class="btn ghost small" data-deltrack="${esc(t.id)}">Dejar de seguir</button>
    </div></div>`;
}
async function viewTrack(){
  view.innerHTML = `<span class="dymo amber">Seguimiento</span><h1>Valor que sigues</h1>
    <p class="small muted">Cartas con precio Cardmarket al abrir. Sellado con precio manual: TCGdex no da precio de producto sellado y aquí no se inventa ninguno.</p>
    <div class="row wrap">
      <button class="btn small" id="track-add-card">Seguir una carta</button>
      <button class="btn ghost small" id="track-add-sealed">Seguir producto sellado</button>
      <button class="btn ghost small" id="track-refresh">Refrescar precios</button>
    </div>
    <div id="track-list" class="list" style="margin-top:14px"><p class="muted">Cargando precios…</p></div>${FOOTER}`;
  await refreshTrackers(true);
  const el = $('#track-list'); if(!el) return;
  el.innerHTML = S.trackers.length ? S.trackers.map(trackerRow).join('')
    : '<div class="empty-note">Nada en seguimiento todavía.<br>Sigue una carta que quieras comprar o un producto sellado que tengas guardado.</div>';
  bindCardTiles(el);
  $('#track-add-card').addEventListener('click', () => pickCardSheet(card => trackCardSheet(card)));
  $('#track-add-sealed').addEventListener('click', () => sealedTrackerSheet(''));
  $('#track-refresh').addEventListener('click', () => go('track'));
  $$('[data-deltrack]', el).forEach(b => b.addEventListener('click', () => {
    S.trackers = S.trackers.filter(t => t.id !== b.dataset.deltrack); save(); go('track');
  }));
  $$('[data-manual]', el).forEach(b => b.addEventListener('click', () => {
    const t = S.trackers.find(x => x.id === b.dataset.manual); if(!t) return;
    const v = prompt('Precio de hoy en Cardmarket (€) para ' + t.label + ':', trackerPrice(t) ?? '');
    if(v == null) return;
    const price = Number(String(v).replace(',','.'));
    if(!price) return toast('Precio no válido');
    trackerSnapshot(t, price, true); save(); go('track');
  }));
  $$('[data-edittrack]', el).forEach(b => b.addEventListener('click', () => {
    const t = S.trackers.find(x => x.id === b.dataset.edittrack); if(!t) return;
    const target = prompt('Precio objetivo (€), vacío = sin objetivo:', t.targetPrice || '');
    if(target == null) return;
    const paid = prompt('Precio que pagaste (€), vacío = no lo tienes:', t.paidPrice || '');
    if(paid == null) return;
    t.targetPrice = Number(String(target).replace(',','.')) || 0;
    t.paidPrice = Number(String(paid).replace(',','.')) || 0;
    save(); go('track');
  }));
}
function trackCardSheet(card){
  const p = cardPrice(card); const price = p ? (p.trend ?? p.avg30) : null;
  openSheet(`<div class="sheet-head"><span class="dymo">Seguir valor</span>
    <button class="btn ghost small" id="sc">Cerrar</button></div>
    <h2>${esc(card.name)}</h2>
    <p class="small muted">${esc(card.set ? card.set.name : '')}${price!=null ? ' · ahora ~' + eur(price) : ''}</p>
    <label>Precio objetivo (€, opcional)</label>
    <input id="tr-target" type="number" step="0.01" min="0" placeholder="${price!=null ? Math.round(price*0.85) : ''}">
    <label>Precio que pagaste (€, opcional)</label>
    <input id="tr-paid" type="number" step="0.01" min="0">
    <button class="btn" id="tr-save" style="width:100%;margin-top:14px">Seguir esta carta</button>`);
  $('#sc').addEventListener('click', closeSheet);
  $('#tr-save').addEventListener('click', () => {
    const t = {id:uid(), kind:'card', cardId:card.id, label:card.name,
      setName: card.set ? card.set.name : '',
      targetPrice:Number($('#tr-target').value)||0, paidPrice:Number($('#tr-paid').value)||0,
      createdAt:today(), history:[]};
    trackerSnapshot(t, price);
    S.trackers.push(t); save(); closeSheet(); toast('En seguimiento'); go('track');
  });
}
async function sealedTrackerSheet(presetSet){
  const sets = await getSets().catch(()=>[]);
  const types = ['Display 36 sobres','Media caja 18 sobres','Booster Bundle','ETB','Blíster 3 sobres','Caja japonesa','Sobre suelto','Mazo preconstruido','Colección premium','Lata','Minilata','Otro sellado'];
  openSheet(`<div class="sheet-head"><span class="dymo">Seguir sellado</span>
    <button class="btn ghost small" id="sc">Cerrar</button></div>
    <p class="small muted">Precio manual: lo miras en Cardmarket y lo metes aquí. La app guarda tu historial.</p>
    <label>Producto</label><select id="se-type">${types.map(t=>`<option>${t}</option>`).join('')}</select>
    <div id="se-rating"></div>
    <label>Expansión</label><select id="se-set">
      ${[...sets].reverse().map(s=>`<option ${presetSet && norm(presetSet).includes(norm(s.name))?'selected':''}>${esc(s.name)}</option>`).join('')}
      <option>Otra / futura</option></select>
    <label>Nombre (si es otra cosa)</label><input id="se-name" placeholder="Ej.: ETB Puños Fluidos" value="${esc(presetSet && !sets.some(s=>norm(presetSet).includes(norm(s.name))) ? presetSet : '')}">
    <div class="grid2">
      <div><label>Precio de hoy (€)</label><input id="se-price" type="number" step="0.01" min="0"></div>
      <div><label>Pagaste (€, opc.)</label><input id="se-paid" type="number" step="0.01" min="0"></div>
      <div><label>Objetivo (€, opc.)</label><input id="se-target" type="number" step="0.01" min="0"></div>
    </div>
    <button class="btn" id="se-save" style="width:100%;margin-top:14px">Seguir producto</button>`);
  $('#sc').addEventListener('click', closeSheet);
  const paintRating = () => {
    const r = classifyProduct($('#se-type').value);
    const price = Number($('#se-price').value) || null;
    const target = Number($('#se-target').value) || 0;
    $('#se-rating').innerHTML = r
      ? ratingLineHtml(r) + `<p class="tiny muted" style="margin:4px 0 0">${esc(r.why)}</p>` + priceCheckHtml(r, price, target)
      : '<p class="tiny muted" style="margin:6px 0 0">Sin sello: formato no reconocido.</p>';
  };
  ['se-type','se-price','se-target'].forEach(id => {
    $('#'+id).addEventListener('change', paintRating);
    $('#'+id).addEventListener('input', paintRating);
  });
  paintRating();
  $('#se-save').addEventListener('click', () => {
    const type = $('#se-type').value, setName = $('#se-set').value;
    const label = $('#se-name').value.trim() || (type + ' · ' + setName);
    const t = {id:uid(), kind:'sealed', label, setName, productType:type,
      targetPrice:Number($('#se-target').value)||0, paidPrice:Number($('#se-paid').value)||0,
      createdAt:today(), history:[]};
    const price = Number($('#se-price').value) || null;
    if(price) trackerSnapshot(t, price, true);
    S.trackers.push(t); save(); closeSheet(); toast('En seguimiento'); go('track');
  });
}


/* ---------- VISTA: tapete (home) ---------- */
async function viewHome(){
  const {total, priced, unpriced} = collectionValue();
  const notes = alertsOnOpen();
  const lastSnap = S.snapshots[S.snapshots.length-1];
  const prevSnap = S.snapshots[S.snapshots.length-2];
  const delta = lastSnap && prevSnap ? lastSnap.total - prevSnap.total : null;
  const monthSpend = spendInPeriod('monthly');
  const binders = S.locations.filter(l => l.kind !== 'caja');
  const boxes = S.locations.filter(l => l.kind === 'caja');
  const trayCount = S.copies.filter(c => !c.locationId).reduce((a,c)=>a+c.qty,0);
  let novedades = '';
  try{
    const sets = await getSets();
    const recent = [...sets].slice(-6).reverse();
    novedades = `<h2>Últimas expansiones</h2><div class="list">${recent.map(s =>
      `<button class="list-item" data-set="${esc(s.id)}">${s.logo?`<img src="${esc(s.logo)}/low.webp" alt="" style="width:64px">`:''}
       <span class="grow"><b>${esc(s.name)}</b><br><span class="muted small">${s.cardCount.total} cartas</span></span></button>`).join('')}</div>`;
  }catch(e){ novedades = '<p class="muted small">Sin conexión: expansiones no disponibles.</p>'; }
  const coming = (await upcomingAll()).slice(0,3);
  const loQueViene = `<h2>Lo que viene</h2><div class="list">${coming.map(upcomingRow).join('')}
    <button class="btn ghost" data-go="upcoming">Ver todo el calendario</button></div>`;
  const trackAlerts = S.trackers.filter(t => { const p = trackerPrice(t);
    return p != null && ((t.targetPrice && p <= t.targetPrice) ||
      ((t.history||[]).length>=2 && Math.abs(p/t.history[t.history.length-2].price - 1) > 0.10)); }).length;

  view.innerHTML = `
    <span class="dymo amber">Tu mesa</span>
    <h1>Tapete del coleccionista</h1>
    ${notes.map(n => `<div class="sticky" style="margin:10px 0"><strong>Nota en el tapete</strong>${esc(n.text)}</div>`).join('')}
    <div class="grid2">
      <div class="obj"><span class="dymo">Colección</span>
        <div class="kpi-num">~${eur(total)}</div>
        <div class="small muted">${priced} cartas con precio${unpriced?` · ${unpriced} sin precio`:''}
        ${delta!=null?`<br>Semana: <span class="${delta>=0?'up':'down'}">${delta>=0?'+':''}${eur(delta)}</span>`:''}</div></div>
      <button class="obj" data-go="budget"><span class="dymo">Presupuesto del mes</span>
        <div class="kpi-num">${eur(monthSpend)} <span class="small muted">/ ${eur(S.budgets.monthly)}</span></div>
        <div class="bar ${monthSpend>S.budgets.monthly?'over':''}"><i style="width:${Math.min(100, S.budgets.monthly? monthSpend/S.budgets.monthly*100:0)}%"></i></div>
        <div class="small muted" style="margin-top:6px">${monthSpend>S.budgets.monthly?'Te has pasado. Freno.':'Te quedan ' + eur(S.budgets.monthly-monthSpend)}</div></button>
    </div>
    <h2>Tu estantería</h2>
    ${shelfHtml(S.locations)}
    <h2>Sobre el tapete</h2>
    <div class="grid2">
      <button class="obj tray" data-go="tray"><span class="dymo amber">Bandeja de entrada</span>
        <div class="small muted" style="margin-top:8px">${trayCount} cartas sin archivar</div></button>
      <button class="obj" data-go="scan"><span class="dymo green">Mesa de luz</span>
        <div class="small muted" style="margin-top:8px">Abrir sobres escaneando carta a carta</div></button>
      <button class="obj" data-go="track"><span class="dymo amber">Seguimiento de valor</span>
        <div class="small muted" style="margin-top:8px">${S.trackers.length} en seguimiento${trackAlerts?` · ${trackAlerts} con aviso`:''}<br>Cartas y sellado, con historial</div></button>
    </div>
    <h2>Objetivos en marcha</h2>
    ${S.goals.length ? `<div class="list">${S.goals.slice(0,4).map(g => goalRow(g)).join('')}</div>`
      : '<div class="empty-note">Sin objetivos todavía.<br><button class="btn small" data-go="goals" style="margin-top:8px">Crear el primero</button></div>'}
    ${loQueViene}
    ${novedades}
    ${FOOTER}`;
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $$('[data-loc]', view).forEach(b => b.addEventListener('click', () => go('binder', {locId:b.dataset.loc})));
  $$('[data-set]', view).forEach(b => b.addEventListener('click', () => go('set', {setId:b.dataset.set})));
  $$('[data-goal]', view).forEach(b => b.addEventListener('click', () => go('goal', {goalId:b.dataset.goal})));
  bindUpcomingButtons(view);
  // pull-on-open: refresco diario + snapshot semanal, sin bloquear
  if(Date.now() - (S.meta.lastPriceCheck||0) > 24*3600*1000 && ownedCardIds().length){
    S.meta.lastPriceCheck = Date.now(); save();
    refreshOwnedPrices().then(() => { weeklySnapshotIfDue(); if(route.name==='home') viewHome(); });
  } else weeklySnapshotIfDue();
}
function goalRow(g){
  const p = goalProgressCache(g);
  return `<button class="list-item" data-goal="${esc(g.id)}"><span class="grow"><b>${esc(g.title)}</b>
    <span class="bar" style="display:block;margin-top:6px"><i style="width:${p.total? Math.round(p.have/p.total*100):0}%"></i></span></span>
    <span class="muted small">${p.have}/${p.total||'?'}</span></button>`;
}
const goalProgressMemo = {};
function goalProgressCache(g){ return goalProgressMemo[g.id] || {have:0,total:0}; }

/* ---------- VISTA: explorar ---------- */
async function viewExplore(params={}){
  const series = await getSeries().catch(()=>[]);
  view.innerHTML = `
    <span class="dymo">Catálogo</span><h1>Explorar cartas</h1>
    <div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>
      <input id="q" type="search" placeholder="Nombre, Pokémon o ilustrador…" value="${esc(params.q||'')}" autocomplete="off"></div>
    <div class="chips" id="mode-chips">
      <button class="chip on" data-mode="name">Por nombre</button>
      <button class="chip" data-mode="illustrator">Por ilustrador</button>
      <button class="chip" data-mode="owned">Mi colección</button>
    </div>
    <div id="results"></div>
    <h2>Eras</h2>
    <div class="list">${series.filter(s=>s.id!=='tcgp').map(s =>
      `<button class="list-item" data-serie="${esc(s.id)}"><span class="grow"><b>${esc(s.name)}</b></span><span class="muted">›</span></button>`).join('')}</div>
    ${FOOTER}`;
  let mode = 'name';
  const results = $('#results');
  async function run(){
    const q = $('#q').value.trim();
    if(mode === 'owned'){
      const ids = ownedCardIds();
      if(!ids.length){ results.innerHTML = '<div class="empty-note">Aún no tienes cartas marcadas.</div>'; return; }
      const cards = [];
      for(const id of ids){ try{ cards.push(await getCard(id)); }catch(e){} }
      const f = norm(q);
      const shown = cards.filter(c => !f || norm(c.name).includes(f) || norm(c.rarity).includes(f) || norm(c.set && c.set.name).includes(f));
      results.innerHTML = `<p class="muted small">${shown.length} cartas distintas · clasifica tocando una carta</p>
        <div class="cardgrid">${shown.map(c=>cardTile(c)).join('')}</div>`;
      bindCardTiles(results); return;
    }
    if(q.length < 2){ results.innerHTML = '<p class="muted small">Escribe al menos 2 letras.</p>'; return; }
    results.innerHTML = '<p class="muted">Buscando…</p>';
    try{
      const list = mode === 'illustrator'
        ? await api('/cards?illustrator=' + encodeURIComponent(q), {ttl:86400000})
        : await searchCards(q);
      const shown = list.slice(0, 60);
      results.innerHTML = `<p class="muted small">${list.length} resultados${list.length>60?' (primeros 60)':''}</p>
        <div class="cardgrid">${shown.map(c=>cardTile(c)).join('')}</div>`;
      bindCardTiles(results);
    }catch(e){ results.innerHTML = '<div class="empty-note">Sin conexión con TCGdex.</div>'; }
  }
  let deb;
  $('#q').addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(run, 350); });
  $$('#mode-chips .chip').forEach(ch => ch.addEventListener('click', () => {
    $$('#mode-chips .chip').forEach(x=>x.classList.remove('on')); ch.classList.add('on'); mode = ch.dataset.mode; run();
  }));
  $$('[data-serie]', view).forEach(b => b.addEventListener('click', () => go('serie', {serieId:b.dataset.serie})));
  if(params.q) run();
}
async function viewSerie({serieId}){
  const serie = await api('/series/' + encodeURIComponent(serieId));
  view.innerHTML = `<button class="btn ghost small" data-back>← Eras</button>
    <h1>${esc(serie.name)}</h1>
    <div class="list">${(serie.sets||[]).map(s => `<button class="list-item" data-set="${esc(s.id)}">
      ${s.logo?`<img src="${esc(s.logo)}/low.webp" alt="" style="width:64px">`:''}
      <span class="grow"><b>${esc(s.name)}</b><br><span class="muted small">${s.cardCount.total} cartas · ${s.cardCount.official} oficiales</span></span></button>`).join('')}</div>${FOOTER}`;
  $('[data-back]').addEventListener('click', () => go('explore'));
  $$('[data-set]', view).forEach(b => b.addEventListener('click', () => go('set', {setId:b.dataset.set})));
}
async function viewSet({setId}){
  const set = await getSet(setId);
  const owned = set.cards.filter(c => qtyOf(c.id) > 0).length;
  view.innerHTML = `<button class="btn ghost small" data-back>← Volver</button>
    <span class="dymo" style="margin-left:8px">${esc(set.abbreviation && set.abbreviation.official || set.id)}</span>
    <h1>${esc(set.name)}</h1>
    <p class="muted small">${esc(set.serie.name)} · ${esc(set.releaseDate||'')} · tienes ${owned}/${set.cards.length}</p>
    <div class="bar"><i style="width:${set.cards.length? owned/set.cards.length*100:0}%"></i></div>
    <div class="row wrap" style="margin:12px 0">
      <button class="btn small" id="goal-set">Objetivo: esta expansión</button>
      <button class="btn ghost small" id="prices-set">Cargar precios</button>
      <button class="btn ghost small" id="track-set">Seguir sellado de esta expansión</button>
    </div>
    <div class="chips" id="set-filter">
      <button class="chip on" data-f="all">Todas</button><button class="chip" data-f="owned">Tengo</button><button class="chip" data-f="missing">Me faltan</button>
    </div>
    <div id="set-cards" class="cardgrid">${set.cards.map(c=>cardTile(c,{missing:true})).join('')}</div>${FOOTER}`;
  bindCardTiles(view);
  $('[data-back]').addEventListener('click', () => history.length>1 ? go('explore') : go('home'));
  $$('#set-filter .chip').forEach(ch => ch.addEventListener('click', () => {
    $$('#set-filter .chip').forEach(x=>x.classList.remove('on')); ch.classList.add('on');
    const f = ch.dataset.f;
    const cards = set.cards.filter(c => f==='all' || (f==='owned' ? qtyOf(c.id)>0 : qtyOf(c.id)===0));
    $('#set-cards').innerHTML = cards.map(c=>cardTile(c,{missing:true})).join('') || '<p class="muted">Nada aquí.</p>';
    bindCardTiles(view);
  }));
  $('#goal-set').addEventListener('click', () => {
    S.goals.push({id:uid(), type:'set', title:'Expansión: ' + set.name, params:{setId:set.id, mode:'standard'}, manual:[], createdAt:today()});
    save(); toast('Objetivo creado'); go('goals');
  });
  $('#track-set').addEventListener('click', () => sealedTrackerSheet(set.name));
  $('#prices-set').addEventListener('click', async ev => {
    ev.target.disabled = true; ev.target.textContent = 'Cargando precios…';
    for(const c of set.cards){ try{ await getCard(c.id); }catch(e){} }
    go('set', {setId});
  });
}

/* ---------- detalle de carta ---------- */
async function openCardDetail(cardId){
  openSheet('<p class="muted">Sacando la carta del bolsillo…</p>');
  let card;
  try{ card = await getCard(cardId, true); }catch(e){ try{ card = await getCard(cardId); }catch(e2){ openSheet('<div class="empty-note">Sin conexión y sin caché de esta carta.</div>'); return; } }
  const p = cardPrice(card);
  const copies = copiesOf(cardId);
  const inGoal = S.goals.some(g => goalContainsCard(g, card));
  const treat = suggestTreatment(card, {isNew: copies.length===0, inGoal});
  const dex = dexOfCard(card);
  openSheet(`
    <div class="sheet-head"><span class="dymo">${esc(card.set.name)} · ${esc(card.localId)}</span>
      <button class="btn ghost small" id="sheet-close">Cerrar</button></div>
    <div class="tilt-wrap"><div class="tilt ${copies.some(c=>c.treatment==='toploader')?'toploader':''}" id="tilt">
      ${hasImg(card)?`<img src="${imgUrl(card,'high')}" alt="${esc(card.name)}">`:'<div class="noimg" style="height:100%;display:flex;align-items:center;justify-content:center">Sin imagen</div>'}
      <div class="holo"></div><div class="glare"></div></div></div>
    <p class="tiny muted" style="text-align:center">Mueve el dedo sobre la carta: el brillo sigue tu mano.</p>
    <h2 style="margin-top:4px">${esc(card.name)}</h2>
    <p class="small muted">${esc(card.rarity||'')} · ${esc(card.category||'')}${dex?` · Pokédex #${dex} (Gen ${genOf(dex)})`:''}
      ${card.illustrator?` · Ilustración: ${esc(card.illustrator)}`:''}${card.regulationMark?` · Marca ${esc(card.regulationMark)}`:''}</p>
    <div class="obj" style="margin:10px 0">
      ${p ? `<div class="row"><span class="grow"><span class="dymo amber">Ref. EU Trend</span>
        <div class="kpi-num">~${eur(p.trend ?? p.avg30)}</div>
        <div class="small muted">Media 30 días ${eur(p.avg30)} · desde ${eur(p.low)} · actualizado ${esc((p.updated||'').slice(0,10))}</div></span></div>
        <p class="tiny muted">${p.fallback ? 'Precio ' + esc(p.fallback) + ' del ' + esc(p.updated) + ', porque TCGdex aún no lo enlaza.' : 'Precio Cardmarket de referencia europea, no por idioma ni estado de tu copia.'}</p>
        <a class="btn ghost small" href="${cardmarketUrl(card)}" target="_blank" rel="noopener">Ver en Cardmarket (filtrar idioma/estado al vender)</a>`
      : '<p class="muted">Sin precio en TCGdex para esta carta (pasa con promos nuevas). Pon el de Cardmarket a mano:</p>'}
      <div class="row" style="margin-top:8px">
        <input id="manual-price" type="number" step="0.01" min="0" placeholder="Precio medio Cardmarket €"
          value="${S.priceOverrides && S.priceOverrides[cardId] ? S.priceOverrides[cardId].eur : ''}" style="flex:1">
        <button class="btn ghost small" id="manual-price-save">Guardar precio</button>
      </div>
      ${p && p.manual ? '<p class="tiny muted">Precio puesto por ti; manda sobre TCGdex hasta que lo borres (déjalo vacío y guarda).</p>' : ''}
    </div>
    <div class="obj" style="margin:10px 0"><span class="dymo green">Tratamiento sugerido</span>
      <p style="margin:8px 0 2px"><b>${esc(treat.label)}</b></p><p class="small muted" style="margin:0">${esc(treat.why)}</p>
      <p class="small muted">${esc(gradingAdvice(card))}</p></div>
    <h3>Tu copia</h3>
    ${copies.length ? copies.map(c => copyRow(c, card)).join('') : '<p class="muted small">No la tienes marcada.</p>'}
    <div class="grid2" style="margin-top:10px">
      <div><label>Variante</label><select id="add-variant">
        <option value="normal">Normal</option><option value="holo">Holo</option><option value="reverse">Reverse holo</option></select></div>
      <div><label>Idioma</label><select id="add-lang">
        ${['es','en','ja','fr','de','it','pt'].map(l=>`<option value="${l}" ${l===S.settings.lang?'selected':''}>${l.toUpperCase()}</option>`).join('')}</select></div>
      <div><label>Estado</label><select id="add-cond">${['MT','NM','EX','GD','LP','PL','PO'].map(c=>`<option ${c==='NM'?'selected':''}>${c}</option>`).join('')}</select></div>
      <div><label>Guardar en</label><select id="add-loc"><option value="">Bandeja de entrada</option>
        ${S.locations.map(l=>`<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('')}</select></div>
    </div>
    <div class="row wrap" style="margin-top:14px">
      <button class="btn grow" id="add-copy">Añadir a mi colección</button>
      <button class="btn ghost" id="wish">Objetivo de compra</button>
      <button class="btn ghost" id="track">Seguir valor</button>
      <button class="btn ghost" id="loupe-btn">Lupa de centrado</button>
    </div>`);
  $('#sheet-close').addEventListener('click', closeSheet);
  $('#manual-price-save').addEventListener('click', () => {
    const v = Number($('#manual-price').value);
    S.priceOverrides = S.priceOverrides || {};
    if(v > 0) S.priceOverrides[cardId] = {eur:v, at:today()};
    else delete S.priceOverrides[cardId];
    save(); toast(v > 0 ? 'Precio guardado: ' + eur(v) : 'Precio manual borrado');
    openCardDetail(cardId);
  });
  const photoIn = $('#card-photo');
  if(photoIn) photoIn.addEventListener('change', () => {
    const f = photoIn.files[0]; if(!f) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / img.width);
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width*scale); cv.height = Math.round(img.height*scale);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      S.imageOverrides = S.imageOverrides || {};
      S.imageOverrides[cardId] = cv.toDataURL('image/jpeg', 0.82);
      save(); toast('Foto guardada en tu móvil'); openCardDetail(cardId);
    };
    img.src = URL.createObjectURL(f);
  });
  initTilt($('#tilt'));
  $('#add-copy').addEventListener('click', () => {
    addCopy(cardId, {variant:$('#add-variant').value, lang:$('#add-lang').value, condition:$('#add-cond').value,
      locationId:$('#add-loc').value || null, treatment:treat.code});
    playCapture(soundLevelForTreatment(treat.code));
    toast('Carta archivada'); openCardDetail(cardId);
  });
  $('#wish').addEventListener('click', () => {
    const max = prompt('Precio máximo que pagarías (€):', p ? String(Math.round((p.trend||10)*0.9)) : '10');
    if(max == null) return;
    S.wishlist.push({cardId, maxPrice:Number(max)||0});
    const t = {id:uid(), kind:'card', cardId, label:card.name, setName:card.set.name,
      targetPrice:Number(max)||0, paidPrice:0, createdAt:today(), history:[]};
    trackerSnapshot(t, p ? (p.trend ?? p.avg30) : null);
    S.trackers.push(t);
    save(); toast('En tu lista de compra y en seguimiento');
  });
  $('#track').addEventListener('click', () => trackCardSheet(card));
  $('#loupe-btn').addEventListener('click', () => { closeSheet(); go('loupe', {cardId}); });
  bindCopyRows(card);
}
function copyRow(c, card){
  const loc = S.locations.find(l => l.id === c.locationId);
  return `<div class="list-item" data-copy="${esc(c.id)}"><span class="grow">
    <b>×${c.qty}</b> · ${esc(c.variant)} · ${esc(c.lang.toUpperCase())} · ${esc(c.condition)}
    <br><span class="muted small">${loc ? esc(loc.name) + (c.page?` · pág. ${c.page}`:'') + (c.slot?` · hueco ${c.slot}`:'') : 'Bandeja de entrada'}
    ${c.treatment?` · ${esc(c.treatment)}`:''}</span></span>
    <button class="btn ghost small" data-dec>−</button><button class="btn ghost small" data-inc>+</button>
    <button class="btn ghost small" data-edit>Editar</button>
    <button class="btn ghost small" data-move>Mover</button></div>`;
}
function bindCopyRows(card){
  $$('[data-copy]').forEach(row => {
    const copy = S.copies.find(c => c.id === row.dataset.copy); if(!copy) return;
    row.querySelector('[data-inc]').addEventListener('click', () => { copy.qty++; save(); openCardDetail(card.id); });
    row.querySelector('[data-dec]').addEventListener('click', () => {
      copy.qty--; if(copy.qty<=0) S.copies = S.copies.filter(c=>c.id!==copy.id);
      save(); openCardDetail(card.id);
    });
    row.querySelector('[data-move]').addEventListener('click', () => moveCopySheet(copy, card));
    row.querySelector('[data-edit]').addEventListener('click', () => editCopySheet(copy, card));
  });
}
function editCopySheet(copy, card){
  openSheet(`<div class="sheet-head"><span class="dymo">Editar copia</span><button class="btn ghost small" onclick="document.querySelector('#sheet-backdrop').click()">Cerrar</button></div>
    <p class="small muted">${esc(card.name)} · ${esc(card.set.name)} ${esc(card.localId)}</p>
    <label>Variante</label><select id="ed-variant">
      <option value="normal" ${copy.variant==='normal'?'selected':''}>Normal</option>
      <option value="holo" ${copy.variant==='holo'?'selected':''}>Holo</option>
      <option value="reverse" ${copy.variant==='reverse'?'selected':''}>Reverse holo</option></select>
    <div class="grid2"><div><label>Idioma</label><select id="ed-lang">
      ${['es','en','de','fr','it','pt','ja'].map(l=>`<option value="${l}" ${copy.lang===l?'selected':''}>${l.toUpperCase()}</option>`).join('')}</select></div>
    <div><label>Estado</label><select id="ed-cond">
      ${['NM','EX','GD','LP','PL','PO'].map(c=>`<option value="${c}" ${copy.condition===c?'selected':''}>${c}</option>`).join('')}</select></div></div>
    <label>Cantidad</label><input id="ed-qty" type="number" min="0" value="${copy.qty}">
    <button class="btn grow" id="ed-save" style="margin-top:14px;width:100%">Guardar copia</button>`);
  $('#ed-save').addEventListener('click', () => {
    copy.lang = $('#ed-lang').value;
    copy.condition = $('#ed-cond').value;
    copy.qty = Math.max(0, Number($('#ed-qty').value) || 0);
    if(copy.qty === 0) S.copies = S.copies.filter(c => c !== copy);
    else setCopyVariant(copy, $('#ed-variant').value);
    save(); toast('Copia actualizada'); openCardDetail(card.id);
  });
}
function moveCopySheet(copy, card){
  openSheet(`<div class="sheet-head"><span class="dymo">Mover copia</span><button class="btn ghost small" onclick="document.querySelector('#sheet-backdrop').click()">Cerrar</button></div>
    <p class="small muted">${esc(card.name)} ×${copy.qty}</p>
    <label>Destino</label><select id="mv-loc"><option value="">Bandeja de entrada</option>
      ${S.locations.map(l=>`<option value="${esc(l.id)}" ${l.id===copy.locationId?'selected':''}>${esc(l.name)} (${esc(l.kind)})</option>`).join('')}</select>
    <div class="grid2"><div><label>Página / fila</label><input id="mv-page" type="number" min="1" value="${copy.page||''}"></div>
    <div><label>Hueco (1-9)</label><input id="mv-slot" type="number" min="1" max="9" value="${copy.slot||''}"></div></div>
    <label>Tratamiento</label><select id="mv-treat">
      ${['binder','binder-sleeve','toploader','venta','hits','sandwich','bulk','gradear','onetouch'].map(t=>`<option value="${t}" ${t===copy.treatment?'selected':''}>${t}</option>`).join('')}</select>
    <button class="btn grow" id="mv-save" style="margin-top:14px;width:100%">Guardar ubicación</button>`);
  $('#mv-save').addEventListener('click', () => {
    copy.locationId = $('#mv-loc').value || null;
    copy.page = Number($('#mv-page').value) || null;
    copy.slot = Number($('#mv-slot').value) || null;
    copy.treatment = $('#mv-treat').value;
    save(); toast('Ubicación guardada'); openCardDetail(card.id);
  });
}
function initTilt(el){
  if(!el) return;
  const set = (x,y) => {
    el.style.transform = `rotateY(${(x-.5)*26}deg) rotateX(${(.5-y)*22}deg)`;
    el.style.setProperty('--hx', (x*100)+'%'); el.style.setProperty('--hy', (y*100)+'%');
  };
  const onMove = e => {
    const r = el.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX), cy = (e.touches ? e.touches[0].clientY : e.clientY);
    set(Math.min(1,Math.max(0,(cx-r.left)/r.width)), Math.min(1,Math.max(0,(cy-r.top)/r.height)));
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('touchmove', onMove, {passive:true});
  el.addEventListener('pointerleave', () => { el.style.transform=''; });
  if(window.DeviceOrientationEvent){
    const h = e => { if(e.gamma==null) return; set(.5 + Math.max(-.5,Math.min(.5,e.gamma/60)), .5 + Math.max(-.5,Math.min(.5,(e.beta-45)/60))); };
    window.addEventListener('deviceorientation', h);
    setTimeout(()=>window.removeEventListener('deviceorientation', h), 60000);
  }
}
function goalContainsCard(g, card){
  if(!card) return false;
  if((g.manual||[]).includes(card.id)) return true;
  const dex = dexOfCard(card);
  switch(g.type){
    case 'pokedex': return !!dex;
    case 'legendary': return !!dex && LEGENDARY.has(dex);
    case 'generation': return !!dex && genOf(dex) === g.params.gen;
    case 'species': return dex === g.params.dex;
    case 'set': return card.set && card.set.id === g.params.setId;
    case 'illustrator': return norm(card.illustrator) === norm(g.params.illustrator);
    case 'rarity': return norm(card.rarity) === norm(g.params.rarity) && (!g.params.serieId || card.id.startsWith(g.params.serieId));
    case 'deck': return (g.params.needs||[]).some(n => n.cardId === card.id);
    default: return false;
  }
}

/* ---------- OBJETIVOS ---------- */
async function goalCards(g){
  // devuelve {slots:[{key,label,cardIds:[candidatas],ownedCardId}], total, have, missingCost}
  const slots = [];
  const pushSlot = (key, label, cardIds) => {
    const owned = cardIds.find(id => qtyOf(id) > 0) || null;
    slots.push({key, label, cardIds, ownedCardId: owned});
  };
  if(g.type === 'pokedex' || g.type === 'legendary' || g.type === 'generation'){
    const range = g.type==='generation' ? GENS[g.params.gen-1] : [1,1025];
    // Una pasada sobre lo que tienes, no 1025 x copias x especies:
    // eso congelaba la pantalla de Objetivos en el movil.
    const ownedByDex = pokedexOwnedByDex();
    for(let dex = range[0]; dex <= range[1]; dex++){
      if(g.type==='legendary' && !LEGENDARY.has(dex)) continue;
      const slot = (S.pokedexSlots || {})[dex];
      const ownedIds = ownedByDex[dex] || [];
      pushSlot('dex-'+dex, `#${dex} ${SPECIES[dex-1]}`, slot && slot.cardId && ownedIds.includes(slot.cardId) ? [slot.cardId, ...ownedIds] : ownedIds);
      slots[slots.length-1].dex = dex;
    }
  } else if(g.type === 'set'){
    const set = await getSet(g.params.setId);
    const mode = g.params.mode || 'standard';
    for(const c of set.cards){
      const num = parseInt(c.localId, 10);
      if(mode === 'standard' && set.cardCount.official && num > set.cardCount.official) continue;
      pushSlot(c.id, `${c.localId} ${c.name}`, [c.id]);
      if(mode === 'master'){
        const detail = cache['/cards/'+c.id];
        if(detail && detail.d.variants && detail.d.variants.reverse)
          pushSlot(c.id+'-rev', `${c.localId} ${c.name} (reverse)`, [c.id]);
      }
    }
  } else if(g.type === 'species'){
    const list = await searchCards(SPECIES[g.params.dex-1]);
    const ids = [...new Set([...list.map(c=>c.id), ...(g.manual||[])])];
    for(const id of ids){ const c = list.find(x=>x.id===id); pushSlot(id, c ? c.name : id, [id]); }
  } else if(g.type === 'illustrator'){
    const list = await api('/cards?illustrator=' + encodeURIComponent(g.params.illustrator), {ttl:86400000});
    for(const c of list) pushSlot(c.id, c.name, [c.id]);
  } else if(g.type === 'rarity'){
    const list = await api('/cards?rarity=' + encodeURIComponent(g.params.rarity), {ttl:86400000}).catch(()=>[]);
    for(const c of list.slice(0,400)) pushSlot(c.id, c.name, [c.id]);
  } else if(g.type === 'deck'){
    for(const n of (g.params.needs||[])){
      const have = qtyOf(n.cardId);
      slots.push({key:n.cardId, label:n.label||n.cardId, cardIds:[n.cardId], ownedCardId: have>=n.qty ? n.cardId : null, needQty:n.qty, haveQty:have});
    }
  }
  for(const id of (g.manual||[])){
    if(!slots.some(s => s.cardIds.includes(id))) pushSlot('manual-'+id, id, [id]);
  }
  const have = slots.filter(s => s.ownedCardId).length;
  let missingCost = 0, missingPriced = 0;
  for(const s of slots){
    if(s.ownedCardId) continue;
    const prices = s.cardIds.map(id => priceOf(id)).filter(p => p != null);
    if(prices.length){ missingCost += Math.min(...prices); missingPriced++; }
  }
  goalProgressMemo[g.id] = {have, total: slots.length};
  return {slots, total: slots.length, have, missingCost, missingPriced};
}
async function viewGoals(){
  view.innerHTML = `<span class="dymo">Cajas de proyecto</span><h1>Objetivos</h1>
    <div class="list" id="goal-list">${S.goals.length ? '<p class="muted">Calculando progreso…</p>' : '<div class="empty-note">Sin objetivos. Crea el primero abajo.</div>'}</div>
    <h2>Nuevo objetivo</h2>
    <div class="grid2">
      <button class="obj" data-new="pokedex"><span class="dymo amber">Pokédex</span><p class="small muted">Una carta de cada Pokémon. Entra todo; con los años, a sustituir por holo/reverse.</p></button>
      <button class="obj" data-new="legendary"><span class="dymo">Legendarios</span><p class="small muted">Legendarios y singulares.</p></button>
      <button class="obj" data-new="species"><span class="dymo">Un Pokémon</span><p class="small muted">Todas las cartas de quien elijas.</p></button>
      <button class="obj" data-new="set"><span class="dymo">Expansión</span><p class="small muted">Standard, parallel o master set.</p></button>
      <button class="obj" data-new="generation"><span class="dymo">Generación</span><p class="small muted">Los Pokémon de una generación.</p></button>
      <button class="obj" data-new="illustrator"><span class="dymo">Ilustrador</span><p class="small muted">Yuka Morii, Asako Ito, Shinji Kanda…</p></button>
      <button class="obj" data-new="rarity"><span class="dymo">Rareza</span><p class="small muted">P. ej. todas las Rara Ilustración.</p></button>
      <button class="obj" data-new="deck"><span class="dymo">Deck competitivo</span><p class="small muted">Qué tienes y qué te falta para jugarlo.</p></button>
    </div>${FOOTER}`;
  if(S.goals.length){
    const rows = [];
    for(const g of S.goals){
      let p = {have:0,total:0,missingCost:0};
      try{ p = await goalCards(g); }catch(e){}
      rows.push(`<button class="list-item" data-goal="${esc(g.id)}"><span class="grow"><b>${esc(g.title)}</b>
        <span class="bar" style="display:block;margin-top:6px"><i style="width:${p.total?Math.round(p.have/p.total*100):0}%"></i></span>
        <span class="small muted">${p.have}/${p.total}${p.missingCost?` · completar ≈ ${eur(p.missingCost)} (con precios cargados)`:''}</span></span></button>`);
    }
    const listEl = $('#goal-list');
    if(!listEl) return; // navego fuera mientras calculaba
    listEl.innerHTML = rows.join('');
    $$('[data-goal]', view).forEach(b => b.addEventListener('click', () => go('goal', {goalId:b.dataset.goal})));
  }
  $$('[data-new]', view).forEach(b => b.addEventListener('click', () => newGoalSheet(b.dataset.new)));
}
async function newGoalSheet(type){
  if(type === 'pokedex' || type === 'legendary'){
    S.goals.push({id:uid(), type, title: type==='pokedex' ? 'Pokédex nacional' : 'Legendarios y singulares', params:{}, manual:[], createdAt:today()});
    save(); toast('Objetivo creado'); go('goals'); return;
  }
  if(type === 'generation'){
    openSheet(`<div class="sheet-head"><span class="dymo">Generación</span></div>
      <div class="grid3">${GENS.map((g,i)=>`<button class="btn ghost" data-gen="${i+1}">Gen ${i+1}<br><span class="tiny muted">#${g[0]}–${g[1]}</span></button>`).join('')}</div>`);
    $$('[data-gen]').forEach(b => b.addEventListener('click', () => {
      S.goals.push({id:uid(), type:'generation', title:'Generación ' + b.dataset.gen, params:{gen:Number(b.dataset.gen)}, manual:[], createdAt:today()});
      save(); closeSheet(); go('goals');
    }));
    return;
  }
  if(type === 'species'){
    openSheet(`<div class="sheet-head"><span class="dymo">Todas las cartas de…</span></div>
      <input id="sp-q" type="search" placeholder="Busca el Pokémon (Pikachu, Gengar…)" autocomplete="off">
      <div id="sp-res" class="list" style="margin-top:10px"></div>`);
    $('#sp-q').addEventListener('input', e => {
      const q = norm(e.target.value);
      const hits = SPECIES.map((n,i)=>[n,i+1]).filter(([n]) => norm(n).includes(q)).slice(0,12);
      $('#sp-res').innerHTML = hits.map(([n,dex])=>`<button class="list-item" data-dex="${dex}"><span class="grow">#${dex} ${esc(n)}</span></button>`).join('');
      $$('#sp-res [data-dex]').forEach(b => b.addEventListener('click', () => {
        const dex = Number(b.dataset.dex);
        S.goals.push({id:uid(), type:'species', title:'Todas las de ' + SPECIES[dex-1], params:{dex}, manual:[], createdAt:today()});
        save(); closeSheet(); go('goals');
      }));
    });
    return;
  }
  if(type === 'set'){
    const sets = await getSets().catch(()=>[]);
    openSheet(`<div class="sheet-head"><span class="dymo">Expansión</span></div>
      <input id="set-q" type="search" placeholder="Busca la expansión…" autocomplete="off">
      <label>Modo</label><div class="seg" id="set-mode">
        <button data-m="standard" class="on">Standard</button><button data-m="parallel">Parallel</button><button data-m="master">Master</button></div>
      <div id="set-res" class="list" style="margin-top:10px"></div>`);
    let mode = 'standard';
    $$('#set-mode button').forEach(b => b.addEventListener('click', () => {
      $$('#set-mode button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); mode = b.dataset.m;
    }));
    const render = q => {
      const hits = sets.filter(s => norm(s.name).includes(norm(q))).slice(-30).reverse();
      $('#set-res').innerHTML = hits.map(s=>`<button class="list-item" data-set="${esc(s.id)}"><span class="grow"><b>${esc(s.name)}</b> <span class="muted small">${s.cardCount.total} cartas</span></span></button>`).join('');
      $$('#set-res [data-set]').forEach(b => b.addEventListener('click', () => {
        const s = sets.find(x=>x.id===b.dataset.set);
        S.goals.push({id:uid(), type:'set', title:'Expansión: ' + s.name + ' (' + mode + ')', params:{setId:s.id, mode}, manual:[], createdAt:today()});
        save(); closeSheet(); go('goals');
      }));
    };
    render('');
    $('#set-q').addEventListener('input', e => render(e.target.value));
    return;
  }
  if(type === 'illustrator' || type === 'rarity'){
    const isIll = type === 'illustrator';
    openSheet(`<div class="sheet-head"><span class="dymo">${isIll?'Ilustrador':'Rareza'}</span></div>
      <input id="x-q" placeholder="${isIll?'Nombre exacto (Yuka Morii)':'Rareza (Rara Ilustración)'}">
      ${isIll?'<div class="chips">'+['Yuka Morii','Asako Ito','Shinji Kanda','Mitsuhiro Arita','5ban Graphics'].map(n=>`<button class="chip" data-n="${esc(n)}">${esc(n)}</button>`).join('')+'</div>'
             :'<div class="chips">'+['Rara Ilustración','Rara Ilustración Especial','Ultra Rara','Rara Secreta','Mega Hiper Rara'].map(n=>`<button class="chip" data-n="${esc(n)}">${esc(n)}</button>`).join('')+'</div>'}
      <button class="btn" id="x-save" style="width:100%;margin-top:10px">Crear objetivo</button>`);
    $$('[data-n]').forEach(b => b.addEventListener('click', () => $('#x-q').value = b.dataset.n));
    $('#x-save').addEventListener('click', () => {
      const v = $('#x-q').value.trim(); if(!v) return;
      S.goals.push({id:uid(), type, title:(isIll?'Ilustrador: ':'Rareza: ') + v,
        params: isIll ? {illustrator:v} : {rarity:v}, manual:[], createdAt:today()});
      save(); closeSheet(); go('goals');
    });
    return;
  }
  if(type === 'deck'){
    openSheet(`<div class="sheet-head"><span class="dymo">Deck competitivo</span></div>
      <label>Nombre del deck</label><input id="deck-name" placeholder="P. ej. Mega-Rayquaza ex">
      <p class="small muted">Después añades las cartas necesarias y cantidades; la app cruza con tu colección y calcula lo que falta y su coste.</p>
      <button class="btn" id="deck-save" style="width:100%">Crear deck</button>`);
    $('#deck-save').addEventListener('click', () => {
      const name = $('#deck-name').value.trim() || 'Deck sin nombre';
      const g = {id:uid(), type:'deck', title:'Deck: ' + name, params:{needs:[]}, manual:[], createdAt:today()};
      S.goals.push(g); save(); closeSheet(); go('goal', {goalId:g.id});
    });
  }
}
async function viewGoal({goalId}){
  const g = S.goals.find(x => x.id === goalId);
  if(!g){ go('goals'); return; }
  view.innerHTML = '<p class="muted">Abriendo la caja de proyecto…</p>';
  const p = await goalCards(g).catch(()=>({slots:[],total:0,have:0,missingCost:0,missingPriced:0}));
  const isDex = ['pokedex','legendary','generation'].includes(g.type);
  let body = '';
  if(isDex){
    const gens = g.type==='generation' ? [g.params.gen] : GENS.map((_,i)=>i+1);
    body = gens.map(gen => {
      const slots = p.slots.filter(s => genOf(s.dex) === gen);
      if(!slots.length) return '';
      const have = slots.filter(s=>s.ownedCardId).length;
      return `<h2>Gen ${gen} · ${have}/${slots.length}</h2><div class="cardgrid">${slots.map(s => {
        const card = s.ownedCardId && cache['/cards/'+s.ownedCardId] ? cache['/cards/'+s.ownedCardId].d : null;
        return card ? cardTile(card) : `<button class="ccard missing" data-dexslot="${s.dex}"><div class="noimg">#${s.dex}<br>${esc(SPECIES[s.dex-1])}</div>
          <div class="meta"><b>${esc(SPECIES[s.dex-1])}</b><span class="muted">hueco vacío</span></div></button>`;
      }).join('')}</div>`;
    }).join('');
  } else {
    body = `<div class="cardgrid">${p.slots.slice(0,300).map(s => {
      const id = s.cardIds[0];
      const card = cache['/cards/'+id] ? cache['/cards/'+id].d : {id, name:s.label, localId:''};
      return cardTile(card, {missing:true});
    }).join('')}</div>${p.slots.length>300?'<p class="muted small">Mostrando 300 huecos.</p>':''}`;
  }
  view.innerHTML = `
    <button class="btn ghost small" data-back>← Objetivos</button>
    <h1>${esc(g.title)}</h1>
    <div class="bar"><i style="width:${p.total?Math.round(p.have/p.total*100):0}%"></i></div>
    <p class="small muted">${p.have}/${p.total} huecos${p.missingCost?` · completar ≈ ${eur(p.missingCost)} con los precios ya cargados (${p.missingPriced} huecos con precio)`:''}</p>
    <div class="obj" style="margin:10px 0">
      <label style="margin-top:0">Binder vinculado</label>
      <select id="goal-binder">
        <option value="">Sin vincular</option>
        ${S.locations.filter(l=>l.kind!=='caja').map(l=>`<option value="${esc(l.id)}" ${g.binderId===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}
      </select>
      <p class="tiny muted">Las cartas de este objetivo que escanees se archivarán en ese binder.</p>
    </div>
    <div class="row wrap">
      <button class="btn ghost small" id="load-prices">Cargar precios de lo que falta</button>
      <button class="btn ghost small" id="add-manual">Añadir carta a mano</button>
      ${g.type==='deck'?'<button class="btn small" id="deck-add">Añadir carta al deck</button>':''}
      <button class="btn danger small" id="del-goal">Borrar objetivo</button>
    </div>
    ${g.type==='deck' ? deckSummary(g, p) : ''}
    ${body}${FOOTER}`;
  $('[data-back]').addEventListener('click', () => go('goals'));
  $('#goal-binder').addEventListener('change', async e => {
    g.binderId = e.target.value || null;
    let moved = 0;
    if(g.binderId){
      const gp = await goalCards(g).catch(()=>null);
      if(gp) gp.slots.forEach((sl, idx) => {
        if(!sl.ownedCardId) return;
        for(const c of S.copies.filter(c => c.cardId === sl.ownedCardId && !c.locationId)){
          c.locationId = g.binderId; c.page = Math.floor(idx/9)+1; c.slot = idx%9+1; moved++;
        }
      });
    }
    save();
    toast(g.binderId ? 'Objetivo vinculado' + (moved ? ' · ' + moved + ' copias archivadas en el binder' : '') : 'Vínculo quitado');
  });
  bindCardTiles(view);
  $$('[data-dexslot]', view).forEach(b => b.addEventListener('click', () => dexSlotSheet(Number(b.dataset.dexslot))));
  $('#del-goal').addEventListener('click', () => {
    if(confirm('¿Borrar este objetivo? Tu colección no se toca.')){
      S.goals = S.goals.filter(x=>x.id!==g.id); save(); go('goals');
    }
  });
  $('#load-prices').addEventListener('click', async ev => {
    ev.target.disabled = true; ev.target.textContent = 'Cargando…';
    const missing = p.slots.filter(s=>!s.ownedCardId).flatMap(s=>s.cardIds).slice(0,150);
    for(const id of [...new Set(missing)]){ try{ await getCard(id); }catch(e){} }
    go('goal', {goalId});
  });
  $('#add-manual').addEventListener('click', () => pickCardSheet(async card => {
    g.manual = [...new Set([...(g.manual||[]), card.id])]; save(); closeSheet(); go('goal', {goalId});
  }));
  const deckAdd = $('#deck-add');
  if(deckAdd) deckAdd.addEventListener('click', () => pickCardSheet(async card => {
    const qty = Number(prompt('¿Cuántas copias necesitas en el deck?', '1')) || 1;
    g.params.needs.push({cardId:card.id, qty, label:card.name});
    save(); closeSheet(); go('goal', {goalId});
  }));
}
function deckSummary(g, p){
  const rows = (g.params.needs||[]).map(n => {
    const have = qtyOf(n.cardId), price = priceOf(n.cardId);
    const falta = Math.max(0, n.qty - have);
    return `<div class="list-item"><span class="grow"><b>${esc(n.label||n.cardId)}</b>
      <span class="muted small">tienes ${have}/${n.qty}</span></span>
      <span class="${falta?'down':'up'} small">${falta?`faltan ${falta}${price!=null?' · ~'+eur(price*falta):''}`:'completo'}</span></div>`;
  }).join('');
  return `<h2>Lista del deck</h2><div class="list">${rows || '<p class="muted small">Deck vacío: añade cartas.</p>'}</div>`;
}
async function dexSlotSheet(dex){
  const slot = (S.pokedexSlots || {})[dex] || {cardId:null, history:[]};
  const owned = (pokedexOwnedByDex()[dex] || []);
  openSheet(`<div class="sheet-head"><span class="dymo">Hueco #${dex} · ${esc(SPECIES[dex-1])}</span>
    <button class="btn ghost small" id="sc">Cerrar</button></div>
    <p class="small muted">${slot.cardId ? 'Titular actual: ' + esc(slot.cardId)
      : owned.length ? 'Hueco vacío, pero tienes carta de esta especie: elige cuál lo ocupa.'
      : 'Te falta esta especie. Cuando la consigas y la escanees, entrará sola; si es común sin brillo, quedará marcada para sustituir por una brillante.'}</p>
    ${slot.history && slot.history.length ? `<h3>Historial del hueco</h3><div class="list">${slot.history.map(h=>`<div class="list-item"><span class="grow small">${esc(h.cardId)}<br><span class="muted">${esc(h.from||'')} → ${esc(h.to||'hoy')}</span></span></div>`).join('')}</div>`:''}
    ${owned.length ? `<h3>Tus cartas de ${esc(SPECIES[dex-1])}</h3><div class="cardgrid" id="dex-owned"></div>` : ''}
    <button class="btn ghost" id="dex-wish" style="width:100%;margin-top:12px">Ver candidatas y precios</button>`);
  $('#sc').addEventListener('click', closeSheet);
  const grid = $('#dex-owned');
  if(grid){
    grid.innerHTML = owned.map(id => {
      const card = cache['/cards/'+id] ? cache['/cards/'+id].d : {id, name:id};
      return cardTile(card);
    }).join('');
    $$('#dex-owned [data-card]').forEach(el => el.addEventListener('click', () => {
      const cardId = el.dataset.card;
      const prev = (S.pokedexSlots || {})[dex];
      const history = prev ? [...(prev.history||[]), ...(prev.cardId && prev.cardId!==cardId ? [{cardId:prev.cardId, from:prev.since||'', to:today()}] : [])] : [];
      S.pokedexSlots = S.pokedexSlots || {};
      S.pokedexSlots[dex] = {cardId, since:today(), history};
      save(); closeSheet(); playTriage('new'); toast('Hueco #' + dex + ' ocupado');
      if(route.name==='goal') go('goal', route.params);
      if(route.name==='binder') go('binder', route.params);
    }));
  }
  $('#dex-wish').addEventListener('click', () => pickCardSheet(async card => {
    openCardDetail(card.id);
  }, SPECIES[dex-1]));
}
function pickCardSheet(onPick, preset=''){
  openSheet(`<div class="sheet-head"><span class="dymo">Buscar carta</span><button class="btn ghost small" id="sc">Cerrar</button></div>
    <input id="pick-q" type="search" placeholder="Nombre de la carta…" value="${esc(preset)}" autocomplete="off">
    <div id="pick-res" class="cardgrid" style="margin-top:12px"></div>`);
  $('#sc').addEventListener('click', closeSheet);
  let deb;
  const run = async () => {
    const q = $('#pick-q').value.trim(); if(q.length<2) return;
    const list = await searchCards(q).catch(()=>[]);
    $('#pick-res').innerHTML = list.slice(0,30).map(c=>cardTile(c)).join('');
    $$('#pick-res [data-card]').forEach(el => el.addEventListener('click', async () => {
      const card = await getCard(el.dataset.card).catch(()=>({id:el.dataset.card, name:el.dataset.card}));
      onPick(card);
    }));
  };
  $('#pick-q').addEventListener('input', () => { clearTimeout(deb); deb=setTimeout(run,350); });
  if(preset) run();
}

/* ---------- BINDERS / CAJAS / BANDEJA / MUDANZA ---------- */
function shelfHtml(locations){
  const binders = locations.filter(l => l.kind !== 'caja');
  const boxes = locations.filter(l => l.kind === 'caja');
  const spine = l => {
    const n = S.copies.filter(c=>c.locationId===l.id).reduce((a,c)=>a+c.qty,0);
    const w = Math.round(52 + Math.min(64, n * 1.6));
    return `<button class="spine" data-loc="${esc(l.id)}" style="width:${w}px;background:linear-gradient(90deg,rgba(0,0,0,.45),${esc(l.color||'#31435c')} 22%,${esc(l.color||'#31435c')} 78%,rgba(0,0,0,.5))"
      aria-label="Abrir ${esc(l.name)}, ${n} cartas">
      <span class="spine-label">${esc(l.name)}</span>
      <span class="spine-count">${n}</span></button>`;
  };
  return `<div class="shelf"><div class="shelf-row">${binders.map(spine).join('') || '<p class="muted small">Sin binders todavía.</p>'}</div>
    <div class="shelf-board"></div></div>
    <p class="tiny muted" style="margin:6px 0 0">Toca un lomo para sacarlo de la estantería y abrirlo. El grosor crece con las cartas.</p>
    ${boxes.length ? `<h2>Cajas</h2><div class="grid2">${boxes.map(l => `
      <button class="obj bulk-box" data-loc="${esc(l.id)}"><span class="dymo">${esc(l.name)}</span>
        <div class="small muted" style="margin-top:8px">caja · ${S.copies.filter(c=>c.locationId===l.id).reduce((a,c)=>a+c.qty,0)} cartas</div>
      </button>`).join('')}</div>` : ''}`;
}
async function viewBinders(){
  view.innerHTML = `<span class="dymo">Ubicación física</span><h1>Binders y cajas</h1>
    ${shelfHtml(S.locations)}
    <div class="grid2" style="margin-top:12px">
      <button class="obj tray" data-go="tray"><span class="dymo amber">Bandeja de entrada</span>
        <div class="small muted" style="margin-top:8px">${S.copies.filter(c=>!c.locationId).reduce((a,c)=>a+c.qty,0)} sin archivar</div></button>
    </div>
    <h2>Nuevo sitio físico</h2>
    <div class="obj">
      <label>Nombre</label><input id="loc-name" placeholder="Binder ilustradores, Caja roja fila 2…">
      <div class="grid2"><div><label>Tipo</label><select id="loc-kind">
        <option value="binder">Binder</option><option value="carpeta">Carpeta</option><option value="caja">Caja</option></select></div>
      <div><label>Color del lomo</label><input id="loc-color" type="color" value="#31435c" style="height:44px;padding:4px"></div></div>
      <button class="btn" id="loc-add" style="width:100%;margin-top:12px">Crear sitio</button>
    </div>${FOOTER}`;
  $$('[data-loc]', view).forEach(b => b.addEventListener('click', () => go('binder', {locId:b.dataset.loc})));
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $('#loc-add').addEventListener('click', () => {
    const name = $('#loc-name').value.trim(); if(!name) return toast('Ponle nombre');
    S.locations.push({id:uid(), kind:$('#loc-kind').value, name, color:$('#loc-color').value});
    save(); go('binders');
  });
}
async function viewBinder({locId, page=1}){
  const loc = S.locations.find(l => l.id === locId);
  if(!loc){ go('binders'); return; }
  const copies = S.copies.filter(c => c.locationId === locId);
  for(const c of S.copies){ if(!cache['/cards/'+c.cardId]){ try{ await getCard(c.cardId); }catch(e){} } }
  const isBinder = loc.kind !== 'caja';
  const linkedGoal = S.goals.find(g => g.binderId === locId);
  let goalSlots = null, goalHave = 0;
  if(isBinder && linkedGoal){
    try{
      const gp = await goalCards(linkedGoal); goalSlots = gp.slots; goalHave = gp.have;
      // Copias del objetivo aun sin archivar: a su bolsillo.
      let moved = 0;
      gp.slots.forEach((sl, idx) => {
        if(!sl.ownedCardId) return;
        for(const c of S.copies.filter(c => c.cardId === sl.ownedCardId && !c.locationId)){
          c.locationId = locId; c.page = Math.floor(idx/9)+1; c.slot = idx%9+1; moved++;
        }
      });
      if(moved) save();
    }catch(e){}
  }
  const maxPage = goalSlots ? Math.max(1, Math.ceil(goalSlots.length/9))
    : Math.max(1, ...copies.map(c => c.page||1));
  let body = '';
  if(isBinder && goalSlots){
    const pageSlots = goalSlots.slice((page-1)*9, page*9);
    body = `<p class="small muted">Objetivo vinculado: <b>${esc(linkedGoal.title)}</b> · ${goalHave}/${goalSlots.length} huecos con carta.
      Cada bolsillo es su hueco físico: la carta que tienes se ve, la que falta se ve vacía con su nombre.</p>
    <div class="binder-open" id="binder-open">
      <div class="binder-cover" id="binder-cover" style="background:linear-gradient(150deg,${esc(loc.color||'#31435c')},#141a22)">
        <span class="cover-label dymo">${esc(loc.name)}</span>
        <span class="cover-sub">${esc(linkedGoal.title)} · ${goalHave}/${goalSlots.length}</span>
      </div>
      <div class="binder-page" id="binder-page">
        <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="pockets">
      ${[0,1,2,3,4,5,6,7,8].map(i => {
        const sl = pageSlots[i];
        if(!sl) return `<span class="pocket empty"><span class="empty-tag">—</span></span>`;
        const card = sl.ownedCardId && cache['/cards/'+sl.ownedCardId] ? cache['/cards/'+sl.ownedCardId].d : null;
        return sl.ownedCardId
          ? `<button class="pocket" data-pocket="${esc(sl.ownedCardId)}" aria-label="${esc(sl.label)}">
              ${card && hasImg(card)?`<img src="${imgUrl(card)}" alt="${esc(card.name)}">`:`<span class="slot-label dymo">${esc(sl.label)}</span>`}
              ${slotIsShiny(sl.ownedCardId)?'':'<span class="slot-label dymo amber">sustituir</span>'}
            </button>`
          : `<button class="pocket empty" ${sl.dex?`data-dexslot="${sl.dex}"`:''} aria-label="Falta ${esc(sl.label)}">
              <span class="empty-tag">${esc(sl.label)}</span></button>`;
      }).join('')}
        </div>
      </div>
    </div>
    <p class="tiny muted" style="text-align:center;margin:8px 0 0">Desliza para pasar página · toca un hueco vacío para elegir qué carta va ahí</p>
    <div class="row" style="justify-content:space-between;margin-top:12px">
      <button class="btn ghost small" id="pg-prev" ${page<=1?'disabled':''}>← Página</button>
      <span class="dymo">Página ${page} / ${maxPage}</span>
      <button class="btn ghost small" id="pg-next" ${page>=maxPage?'disabled':''}>Página →</button>
    </div>`;
  } else if(isBinder){
    const slots = {};
    copies.filter(c => (c.page||1) === page).forEach(c => { if(c.slot>=1 && c.slot<=9) slots[c.slot] = c; });
    const unslotted = copies.filter(c => !c.slot);
    body = `<div class="binder-open" id="binder-open">
      <div class="binder-cover" id="binder-cover" style="background:linear-gradient(150deg,${esc(loc.color||'#31435c')},#141a22)">
        <span class="cover-label dymo">${esc(loc.name)}</span>
        <span class="cover-sub">${copies.reduce((a,c)=>a+c.qty,0)} cartas · ${esc(loc.kind)}</span>
      </div>
      <div class="binder-page" id="binder-page">
        <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="pockets">
      ${[1,2,3,4,5,6,7,8,9].map(n => {
        const c = slots[n];
        const card = c && cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : null;
        return c
          ? `<button class="pocket" data-pocket="${esc(c.cardId)}" data-copy="${esc(c.id)}" aria-label="Sacar ${esc(card?card.name:c.cardId)} del bolsillo">
              ${card && card.image?`<img src="${imgUrl(card)}" alt="${esc(card.name)}">`:`<span class="slot-label dymo">${esc(c.cardId)}</span>`}
              ${c.qty>1?`<span class="slot-label dymo amber">×${c.qty}</span>`:''}</button>`
          : `<button class="pocket empty" data-empty="${n}" aria-label="Bolsillo vacío ${n}, meter una carta"><span class="empty-tag">hueco ${n}</span></button>`;
      }).join('')}
        </div>
      </div>
    </div>
    <p class="tiny muted" style="text-align:center;margin:8px 0 0">Desliza para pasar página · toca una carta para sacarla del bolsillo</p>
    <div class="row" style="justify-content:space-between;margin-top:12px">
      <button class="btn ghost small" id="pg-prev" ${page<=1?'disabled':''}>← Página</button>
      <span class="dymo">Página ${page} / ${maxPage}</span>
      <button class="btn ghost small" id="pg-next">Página →</button>
    </div>
    ${unslotted.length?`<h2>En este binder sin hueco asignado</h2><div class="cardgrid">${unslotted.map(c=>{
      const card = cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : {id:c.cardId,name:c.cardId};
      return cardTile(card);}).join('')}</div>`:''}`;
  } else {
    body = copies.length ? `<div class="cardgrid">${copies.map(c => {
      const card = cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : {id:c.cardId,name:c.cardId};
      return cardTile(card);}).join('')}</div>`
      : '<div class="empty-note">Caja vacía.</div>';
  }
  view.innerHTML = `<button class="btn ghost small" data-back>← Binders y cajas</button>
    <h1>${esc(loc.name)}</h1><p class="muted small">${esc(loc.kind)} · ${goalSlots ? goalHave + ' de ' + goalSlots.length + ' huecos con carta' : copies.reduce((a,c)=>a+c.qty,0) + ' cartas'}</p>
    ${body}
    <div class="row wrap" style="margin-top:16px">
      <button class="btn ghost small" id="mudanza">Modo mudanza</button>
      <button class="btn danger small" id="del-loc">Borrar sitio</button>
    </div>${FOOTER}`;
  $('[data-back]').addEventListener('click', () => go('binders'));
  bindCardTiles(view);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cover = $('#binder-cover');
  if(cover){
    if(reduced || page > 1) cover.remove();
    else requestAnimationFrame(() => requestAnimationFrame(() => {
      cover.classList.add('open');
      setTimeout(() => cover.remove(), 950);
    }));
  }
  const flipTo = dir => {
    const pg = $('#binder-page');
    playPlastic();
    if(!pg || reduced){ go('binder', {locId, page:page+dir}); return; }
    pg.classList.add(dir > 0 ? 'flip-next' : 'flip-prev');
    setTimeout(() => go('binder', {locId, page:page+dir}), 300);
  };
  const prev = $('#pg-prev'), next = $('#pg-next');
  if(prev) prev.addEventListener('click', () => flipTo(-1));
  if(next) next.addEventListener('click', () => flipTo(1));
  const stage = $('#binder-open');
  if(stage){
    let x0 = null;
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
    stage.addEventListener('touchend', e => {
      if(x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if(dx < -55) flipTo(1);
      else if(dx > 55 && page > 1) flipTo(-1);
    }, {passive:true});
  }
  $$('[data-pocket]', view).forEach(b => b.addEventListener('click', () => {
    playPlastic();
    if(reduced){ openCardDetail(b.dataset.pocket); return; }
    b.classList.add('pulled');
    setTimeout(() => { b.classList.remove('pulled'); openCardDetail(b.dataset.pocket); }, 210);
  }));
  $$('[data-dexslot]', view).forEach(b => b.addEventListener('click', () => dexSlotSheet(Number(b.dataset.dexslot))));
  $$('[data-empty]', view).forEach(b => b.addEventListener('click', () => {
    pickCardSheet(async card => {
      addCopy(card.id, {locationId:locId, page, slot:Number(b.dataset.empty), treatment:'binder-sleeve'});
      closeSheet(); playTriage('new'); go('binder', {locId, page});
    });
  }));
  $('#del-loc').addEventListener('click', () => {
    if(!confirm('¿Borrar este sitio? Las cartas pasan a la bandeja de entrada.')) return;
    S.copies.forEach(c => { if(c.locationId===locId){ c.locationId=null; c.page=null; c.slot=null; } });
    S.locations = S.locations.filter(l => l.id !== locId);
    save(); go('binders');
  });
  $('#mudanza').addEventListener('click', () => mudanzaSheet(loc));
}
/* Modo mudanza: instrucciones paso a paso para reorganizar físicamente */
function mudanzaSheet(loc){
  const copies = S.copies.filter(c => c.locationId === loc.id);
  openSheet(`<div class="sheet-head"><span class="dymo">Modo mudanza · ${esc(loc.name)}</span>
    <button class="btn ghost small" id="sc">Cerrar</button></div>
    <p class="small muted">Elige una carta y su destino. La app te dicta el movimiento físico y actualiza el mapa. Sin mover 150 cartas a ciegas.</p>
    <div id="mud-list" class="list">${copies.map(c => {
      const card = cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : {name:c.cardId};
      return `<button class="list-item" data-mud="${esc(c.id)}"><span class="grow"><b>${esc(card.name)}</b>
        <span class="muted small">pág. ${c.page||'—'} · hueco ${c.slot||'—'}</span></span><span>Mover ›</span></button>`;
    }).join('') || '<p class="muted">Nada que mover aquí.</p>'}</div>
    <div id="mud-step"></div>`);
  $('#sc').addEventListener('click', closeSheet);
  $$('[data-mud]').forEach(b => b.addEventListener('click', () => {
    const copy = S.copies.find(c => c.id === b.dataset.mud);
    const card = cache['/cards/'+copy.cardId] ? cache['/cards/'+copy.cardId].d : {name:copy.cardId};
    $('#mud-step').innerHTML = `<div class="sticky" style="margin-top:14px">
      <strong>Paso físico</strong>Saca <b>${esc(card.name)}</b> de la página ${copy.page||'—'}, hueco ${copy.slot||'—'}.
      Déjala sobre el tapete y dime dónde va:</div>
      <div class="grid2"><div><label>Nueva página</label><input id="mud-page" type="number" min="1" value="${copy.page||1}"></div>
      <div><label>Nuevo hueco (1-9)</label><input id="mud-slot" type="number" min="1" max="9" value="${copy.slot||1}"></div></div>
      <button class="btn" id="mud-do" style="width:100%;margin-top:12px">Ya la he metido ahí</button>`;
    $('#mud-do').addEventListener('click', () => {
      const page = Number($('#mud-page').value)||1, slot = Number($('#mud-slot').value)||1;
      const occupant = S.copies.find(c => c.locationId===loc.id && c.page===page && c.slot===slot && c.id!==copy.id);
      if(occupant && !confirm('Ese hueco está ocupado. ¿Intercambiar posiciones?')) return;
      if(occupant){ occupant.page = copy.page; occupant.slot = copy.slot; }
      copy.page = page; copy.slot = slot;
      save(); playPlastic(); toast(card.name + ' → página ' + page + ', hueco ' + slot);
      mudanzaSheet(loc);
    });
  }));
}
async function viewTray(){
  const copies = S.copies.filter(c => !c.locationId);
  for(const c of copies){ if(!cache['/cards/'+c.cardId]){ try{ await getCard(c.cardId); }catch(e){} } }
  view.innerHTML = `<span class="dymo amber">Bandeja de entrada</span><h1>Sin archivar</h1>
    <p class="muted small">Toca una carta para decir dónde vive físicamente.</p>
    ${copies.length ? `<div class="cardgrid">${copies.map(c => {
      const card = cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : {id:c.cardId,name:c.cardId};
      return cardTile(card);}).join('')}</div>` : '<div class="empty-note">Bandeja limpia. Buen coleccionista.</div>'}
    ${FOOTER}`;
  bindCardTiles(view);
}

/* ---------- ESCÁNER: mesa de luz ---------- */
let camStream = null, ocrWorker = null, ocrWorker2 = null, scanSession = null, camGen = 0;
/* Expansiones recientes para el ojo visual (huella de imagen por carta).
   Como Collectr: primero se reconoce por la imagen, el OCR desempata. */
const SCAN_SETS = [
  ['me06','Dominio Delta'], ['30th','Celebración 30.º Aniversario'],
  ['me03','Equilibrio Perfecto'], ['me02.5','Héroes Ascendentes'],
  ['me02','Fuegos Fantasmales'], ['me01','Megaevolución'],
  ['sv10','Rivales Predestinados'], ['sv09','Juntos de Aventuras'],
  ['sv08.5','Evoluciones Prismáticas'], ['sv08','Chispas Fulgurantes'],
  ['sv07','Corona Astral'], ['sv06.5','Fábula Sombría'], ['sv06','Mascarada Crepuscular'],
];
/* Control de pausa del escáner activo: viewScan registra su pause();
   navegar a otra pantalla, abrir una hoja o ocultar la pestaña lo
   pausa de verdad (tracks, bucle continuo y sonidos en curso). */
let scannerCtl = null;
function pauseScanner(force=false){
  const wasActive = !!scannerCtl || !!camStream || route.name === 'scan';
  if(scannerCtl) scannerCtl.pause();
  if(wasActive || force) silenceAudio();
  stopCamera();
}
document.addEventListener('visibilitychange', () => {
  if(document.hidden){ pauseScanner(true); }
});
function stopCamera(){
  camGen++;
  if(camStream){ camStream.getTracks().forEach(t => t.stop()); camStream = null; }
}
async function startCamera(videoEl){
  stopCamera();
  const gen = camGen;
  const stream = await navigator.mediaDevices.getUserMedia({
    video:{facingMode:{ideal:'environment'}, width:{ideal:1280}, height:{ideal:960}, frameRate:{ideal:30}}, audio:false});
  if(gen !== camGen){ // pausado/navegado mientras arrancaba: no dejarla viva
    stream.getTracks().forEach(t => t.stop());
    throw new Error('cámara pausada');
  }
  camStream = stream;
  videoEl.srcObject = camStream;
  await videoEl.play();
  return camStream;
}
async function getOcr(second){
  if(second && ocrWorker2) return ocrWorker2;
  if(!second && ocrWorker) return ocrWorker;
  // jsdelivr devolvía 403 (27-12-2026): sin script no había OCR y el
  // auto fallaba en silencio. Todo el OCR va por unpkg, con reintento.
  if(!window.Tesseract){
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = resolve; s.onerror = () => reject(new Error('no se pudo descargar el OCR'));
      document.head.appendChild(s);
    });
  }
  try{
    const w = await Tesseract.createWorker('eng', 1, {
      workerPath: 'https://unpkg.com/tesseract.js@5.1.1/dist/worker.min.js',
      corePath: 'https://unpkg.com/tesseract.js-core@5.1.0',
      langPath: 'https://unpkg.com/@tesseract.js-data/eng@1.0.0/4.0.0_best_int',
      gzip: true,
    });
    if(second) ocrWorker2 = w; else ocrWorker = w;
  }catch(e){ throw new Error('OCR no arrancó: ' + e.message); }
  const w2 = second ? ocrWorker2 : ocrWorker;
  await w2.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/- '});
  return w2;
}
/* OCR-PURE-START — funciones puras, testeables en Node (tests/ocr-parse.test.mjs) */
const KNOWN_SET_CODES = ['M26','DLR','MEG','PFL','ASC','POR','MEP','SVP','SVI','PAL','OBF','MEW','PAR','PAF','TEF','TWM','SFA','SCR','SSP','PRE','JTG','DRI','BLK','WHT'];
function editDistance1(a,b){
  if(Math.abs(a.length-b.length)>1) return false;
  if(a===b) return true;
  let i=0,j=0,diff=0;
  while(i<a.length && j<b.length){
    if(a[i]===b[j]){ i++; j++; continue; }
    if(++diff>1) return false;
    if(a.length>b.length) i++; else if(b.length>a.length) j++; else { i++; j++; }
  }
  return diff + (a.length-i) + (b.length-j) <= 1;
}
function fixSetCode(code, known){
  const list = (known && known.length ? known : KNOWN_SET_CODES).map(c=>String(c).toUpperCase());
  if(list.includes(code)) return code;
  const near = list.filter(c => editDistance1(code,c));
  return near.length===1 ? near[0] : code;
}
function ocrNum(s){ return s.replace(/[OQ]/g,'0').replace(/[IL|]/g,'1').replace(/S/g,'5').replace(/B/g,'8').replace(/Z/g,'2'); }
function ocrCode(s){ return s.replace(/0/g,'O').replace(/1/g,'I').replace(/5/g,'S').replace(/8/g,'B'); }
function parseCardCode(text, knownCodes){
  if(!text) return null;
  const known = (knownCodes && knownCodes.length ? knownCodes : KNOWN_SET_CODES).map(c=>String(c).toUpperCase());
  const t = ' ' + String(text).toUpperCase().replace(/[^A-Z0-9/\s-]/g,' ').replace(/\s+/g,' ') + ' ';
  const NUM = '[0-9OQILSBZ]{1,3}';
  const patterns = [
    // DLR EN 026/103 · DLR 026/103 · DLR-026/103 · DLR026/103
    new RegExp('\\b([A-Z]{2,5}|[A-Z][A-Z0-9]{2,4})\\s*(?:EN|ES)?\\s*[- ]?\\s*(' + NUM + ')\\s*/\\s*(' + NUM + ')\\b'),
    // DLR 026 (sin total) — solo con código conocido exacto: sin total no hay
    // desambiguación y el ruido de la franja (debilidad, ilustrador, copyright)
    // inventaba códigos+números que resolvían a otra carta (Kyogre→Vespiquen).
    new RegExp('\\b([A-Z]{2,5}|[A-Z][A-Z0-9]{2,4})\\s+(?:EN|ES\\s+)?(' + NUM + ')\\b'),
  ];
  for(let pi=0; pi<patterns.length; pi++){
    for(const m of t.matchAll(new RegExp(patterns[pi].source,'g'))){
      const rawCode = ocrCode(m[1]);
      if(!/[A-Z]/.test(rawCode)) continue;
      if(['EN','ES','HP','EX','GX','VMAX','VSTAR'].includes(rawCode)) continue;
      if(!/\d/.test(m[2])) continue; // el número debe traer algún dígito real, no solo letras parecidas
      const num = ocrNum(m[2]);
      if(!/^\d{1,3}$/.test(num)) continue;
      const codeExact = known.includes(rawCode);
      if(pi === 1 && !codeExact) continue; // sin total: código exacto o nada
      const code = fixSetCode(rawCode, known);
      return {code, rawCode, codeExact, codeCorrected: code !== rawCode,
        number:num.padStart(3,'0'), total:m[3]?parseInt(ocrNum(m[3]),10):null, raw:m[0].trim()};
    }
  }
  // Número pegado: la barra se lee como 7 o 1 («0597103» en foto real
  // 27-12-2026, Ariados DLR 059/103) o desaparece («059103»).
  const gluedCode = t.match(/\b([A-Z]{2,5})\s*(?:EN|ES)?\s*(\d{3})[17](\d{3})\b/);
  if(gluedCode && !['EN','ES','HP','EX'].includes(ocrCode(gluedCode[1]))){
    const rawCode = ocrCode(gluedCode[1]);
    return {code:fixSetCode(rawCode, known), rawCode, codeExact:known.includes(rawCode),
      codeCorrected:fixSetCode(rawCode, known) !== rawCode,
      number:gluedCode[2], total:parseInt(gluedCode[3],10), raw:gluedCode[0].trim()};
  }
  for(const run of t.match(/\b\d{6,8}\b/g) || []){
    // 0597103 / 05971031 (barra=7, dígito extra) / 059103 (sin barra)
    const numS = run.slice(0,3), rest = run.slice(3);
    const totalS = /^[17]/.test(rest) && rest.length >= 4 ? rest.slice(1,4) : rest.slice(0,3);
    const total = parseInt(totalS,10), num = parseInt(numS,10);
    if(total >= 40 && total <= 400 && num >= 1 && num <= total + 120)
      return {code:null, number:numS, total, raw:run};
  }
  // Solo número/total (para pre-rellenar el fallback manual)
  const only = t.match(new RegExp('\\b(' + NUM + ')\\s*/\\s*(' + NUM + ')\\b'));
  if(only && /\d/.test(only[1])) return {code:null, number:ocrNum(only[1]).padStart(3,'0'), total:parseInt(ocrNum(only[2]),10), raw:only[0].trim()};
  return null;
}
/* --- verificación cruzada por nombre (franja superior) --- */
const NAME_STOP = new Set(['basic','basico','stage','fase','hp','ps','evolves','evoluciona','from','de','ex','v','vmax','vstar','gx','mega','the','and']);
function normName(s){
  return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
}
function nameTokens(s){
  return normName(s).split(' ').filter(w => w.length >= 3 && !NAME_STOP.has(w));
}
function lev(a,b){
  const m=a.length, n=b.length; if(!m) return n; if(!n) return m;
  let prev = Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){ const cur=[i];
    for(let j=1;j<=n;j++) cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev = cur; }
  return prev[n];
}
function tokenSimilar(a,b){
  if(a === b) return true;
  if(a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) return true;
  const d = lev(a,b), max = Math.max(a.length,b.length);
  return max >= 4 && d <= Math.max(1, Math.floor(max/4));
}
/* 'match' | 'mismatch' | 'unreadable' comparando el texto OCR de la franja
   superior con el nombre de la carta candidata. El nombre puede venir
   partido por el OCR («Kyo re»), así que también se compara sin espacios. */
function nameVerdict(readText, cardName){
  const cardToks = nameTokens(cardName);
  if(!cardToks.length) return 'unreadable';
  const readToks = nameTokens(readText);
  const joined = normName(readText).split(' ')
    .filter(w => w.length >= 2 && !NAME_STOP.has(w)).join('');
  for(const ct of cardToks){
    if(joined.includes(ct) || tokenSimilar(joined, ct)) return 'match';
    if(readToks.some(rt => tokenSimilar(rt, ct))) return 'match';
  }
  // ¿Se leyó algo con pinta de nombre? Token largo con vocales o especie conocida.
  const plausible = readToks.some(w => w.length >= 4 && /[aeiou]/.test(w));
  return plausible ? 'mismatch' : 'unreadable';
}
/* Decisión de aceptación. Nunca una carta equivocada como capturada:
   nombre que no encaja = rechazo siempre; sin nombre legible solo se
   acepta código+total exactos (confianza media). */
function acceptanceVerdict({codeExact=false, codeCorrected=false, totalExact=false, hasTotal=false, name='unreadable', unique=true} = {}){
  if(name === 'mismatch') return null;
  if(name === 'match') return (codeExact || totalExact) ? 'alta' : 'media';
  if(totalExact && unique && (codeExact || codeCorrected)) return 'media';
  return null;
}
/* OCR-PURE-END */
let setCodeMap = null;
async function ensureSetCodeMap(){
  if(setCodeMap) return setCodeMap;
  setCodeMap = {};
  try{
    const sets = await getSets();
    for(const s of sets){
      const detail = cache['/sets/'+s.id];
      if(detail && detail.d.abbreviation && detail.d.abbreviation.official)
        setCodeMap[detail.d.abbreviation.official.toUpperCase()] = s.id;
    }
  }catch(e){ /* sin red: quedan los códigos conocidos */ }
  Object.assign(setCodeMap, {M26:'m26', DLR:'me06', MEG:'me01', PFL:'me02', ASC:'me02.5', POR:'me03', MEP:'mep', SVP:'svp', SVI:'sv01'});
  return setCodeMap;
}
async function resolveCode(code, number, total){
  const r = await resolveCandidate(code, number, total);
  return r ? r.card : null;
}
async function resolveCandidate(code, number, total){
  if(!code) return null;
  if(code === 'M26'){
    const card = LOCAL_CARDS['m26-' + String(parseInt(number,10)).padStart(3,'0')];
    if(!card || (total && total !== 15)) return null;
    cache['/cards/'+card.id] = {t:Date.now(), d:card};
    return {card, totalExact: total === 15, official:15};
  }
  const map = await ensureSetCodeMap();
  const setId = map[code];
  if(!setId) return null;
  const set = await getSet(setId);
  const official = set.cardCount && set.cardCount.official;
  // El total impreso (026/103) desambigua códigos mal leídos: DLR es /103, DRI es /182.
  if(total && official && official !== total) return null;
  const brief = set.cards.find(c => c.localId === number || parseInt(c.localId,10) === parseInt(number,10));
  if(!brief) return null;
  const card = await getCard(brief.id);
  return {card, totalExact: !!(total && official && official === total), official: official || null};
}
/* Nombre en inglés de la candidata (la carta impresa puede ir en inglés y
   el catálogo en español: entrenadores y energías cambian de nombre). */
async function cardNameEn(id){
  const key = '/en/cards/' + id;
  if(cache[key]) return cache[key].d;
  try{
    const res = await fetch('https://api.tcgdex.net/v2/en/cards/' + encodeURIComponent(id));
    if(!res.ok) return null;
    const d = await res.json();
    cache[key] = {t: Date.now(), d: d.name || null};
    saveCache();
    return d.name || null;
  }catch(e){ return null; }
}
/* Geometría compartida guía↔recorte. La guía CSS es inset:6% 12% sobre el
   escenario 3/4 y la franja OCR es su 14% inferior:
   CSS .scan-strip { left:12%; right:12%; top:81.68%; height:12.32% }.
   El vídeo va con object-fit:cover, así que primero se calcula qué parte
   del frame se ve de verdad; recortar sobre el frame entero desplazaba
   la franja respecto a la guía (causa principal del fallo). */
const GUIDE = {x:0.12, y:0.102, w:0.76, h:0.796, stripFrac:0.14}; // proporcion carta 63/88
function visibleFrameRect(videoEl){
  const vw = videoEl.videoWidth, vh = videoEl.videoHeight;
  const stageW = videoEl.clientWidth || vw, stageH = videoEl.clientHeight || vh;
  const scale = Math.max(stageW/vw, stageH/vh);
  const w = stageW/scale, h = stageH/scale;
  return {x:(vw-w)/2, y:(vh-h)/2, w, h};
}
function cropCanvas(videoEl, fx, fy, fw, fh, rotate180){
  return cropFromSource(videoEl, visibleFrameRect(videoEl), fx, fy, fw, fh, rotate180);
}
function cropFromSource(source, vis, fx, fy, fw, fh, rotate180){
  const sx = vis.x + vis.w*fx, sy = vis.y + vis.h*fy, sw = vis.w*fw, sh = vis.h*fh;
  // Sin reescalado agresivo: forzar 380px de alto borraba el texto
  // (foto real 27-12: «Ariados» se lee a escala nativa y a 2x ya no).
  const targetH = Math.round(Math.min(300, Math.max(150, sh*1.1)));
  const canvas = document.createElement('canvas');
  canvas.height = targetH;
  canvas.width = Math.max(200, Math.min(1800, Math.round(targetH*sw/sh)));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if(rotate180){ ctx.translate(canvas.width, canvas.height); ctx.rotate(Math.PI); }
  const pad = 24;
  ctx.drawImage(source, sx, sy, sw, sh, pad, pad, canvas.width-pad*2, canvas.height-pad*2);
  return canvas;
}
/* Preprocesado: grises + estiramiento de contraste; variantes 'gray' (sin
   binarizar, Tesseract binariza bien solo), 'otsu' y 'adaptive' (media
   local). El corte fijo a 140 destruía el texto pequeño sobre azul. */
function preprocess(canvas, mode){
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const img = ctx.getImageData(0,0,w,h), d = img.data;
  const gray = new Uint8ClampedArray(w*h);
  const hist = new Array(256).fill(0);
  for(let i=0,p=0;i<d.length;i+=4,p++){
    const g = Math.round(0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]);
    gray[p] = g; hist[g]++;
  }
  const total = w*h;
  const pct = q => { let acc=0; for(let v=0;v<256;v++){ acc+=hist[v]; if(acc>=total*q) return v; } return 255; };
  const lo = pct(0.02), hi = Math.max(lo+1, pct(0.98));
  for(let p=0;p<total;p++) gray[p] = Math.max(0, Math.min(255, (gray[p]-lo)*255/(hi-lo)));
  let out = gray;
  if(mode === 'inv'){
    // Nombre blanco sobre fondo de color: Tesseract quiere tinta oscura.
    out = gray.map(g => 255-g);
  } else if(mode === 'otsu'){
    const h2 = new Array(256).fill(0);
    for(let p=0;p<total;p++) h2[gray[p]]++;
    let sum=0; for(let v=0;v<256;v++) sum += v*h2[v];
    let sumB=0, wB=0, best=-1, thr=140;
    for(let v=0;v<256;v++){
      wB += h2[v]; if(!wB) continue;
      const wF = total-wB; if(!wF) break;
      sumB += v*h2[v];
      const mB=sumB/wB, mF=(sum-sumB)/wF, between=wB*wF*(mB-mF)*(mB-mF);
      if(between>best){ best=between; thr=v; }
    }
    out = gray.map(g => g>thr ? 255 : 0);
  } else if(mode === 'adaptive'){
    const integral = new Float64Array((w+1)*(h+1));
    for(let y=0;y<h;y++){ let row=0;
      for(let x=0;x<w;x++){ row += gray[y*w+x]; integral[(y+1)*(w+1)+x+1] = integral[y*(w+1)+x+1] + row; } }
    const r = Math.max(12, Math.round(w/40)), C = 18;
    out = new Uint8ClampedArray(total);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const x0=Math.max(0,x-r), x1=Math.min(w,x+r+1), y0=Math.max(0,y-r), y1=Math.min(h,y+r+1);
      const s = integral[y1*(w+1)+x1]-integral[y0*(w+1)+x1]-integral[y1*(w+1)+x0]+integral[y0*(w+1)+x0];
      out[y*w+x] = gray[y*w+x] < s/((x1-x0)*(y1-y0)) - C ? 0 : 255;
    }
  }
  for(let i=0,p=0;i<d.length;i+=4,p++){ d[i]=d[i+1]=d[i+2]=out[p]; d[i+3]=255; }
  ctx.putImageData(img,0,0);
  return canvas;
}
/* ---------- ojo visual (como Collectr: imagen primero, OCR desempata) ----------
   Huella de color normalizada: carta entera 12x17 (peso .6) + arte
   14x10. Probada contra Dominio Delta entero con giro/brillo/glare/
   desenfoque simulados: 141/141, distancia mediana .31. Fuera de la
   expansión hay artes parecidos (falso positivo ~2%), así que la huella
   solo captura sola si Alvaro fijó la expansión que está abriendo; en
   automático propone candidata y el OCR (nombre o número) confirma. */
const EYE = {setId:null, entries:[], ready:false, preparing:null};
function fpNormalize(imgData, weight){
  const d = imgData.data, n = imgData.width * imgData.height;
  const mean = [0,0,0], sd = [0,0,0];
  for(let i=0;i<d.length;i+=4) for(let c=0;c<3;c++) mean[c] += d[i+c]/255;
  for(let c=0;c<3;c++) mean[c] /= n;
  for(let i=0;i<d.length;i+=4) for(let c=0;c<3;c++){ const v = d[i+c]/255 - mean[c]; sd[c] += v*v; }
  for(let c=0;c<3;c++) sd[c] = Math.sqrt(sd[c]/n) + 1e-6;
  const out = new Float32Array(n*3);
  for(let i=0,p=0;i<d.length;i+=4) for(let c=0;c<3;c++)
    out[p++] = ((d[i+c]/255 - mean[c]) / sd[c]) * weight;
  return out;
}
function fingerprint(source, sw, sh){
  const mk = (sx,sy,w,h,tw,th,weight) => {
    const cv = document.createElement('canvas'); cv.width = tw; cv.height = th;
    const ctx = cv.getContext('2d', {willReadFrequently:true});
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, sx, sy, w, h, 0, 0, tw, th);
    return fpNormalize(ctx.getImageData(0,0,tw,th), weight);
  };
  const full = mk(0, 0, sw, sh, 12, 17, .6);
  const art = mk(sw*.07, sh*.10, sw*.86, sh*.45, 14, 10, 1);
  const out = new Float32Array(full.length + art.length);
  out.set(full); out.set(art, full.length);
  return out;
}
function guideCanvas(videoEl){
  const vis = visibleFrameRect(videoEl), g = GUIDE;
  const cv = document.createElement('canvas'); cv.width = 252; cv.height = 352;
  cv.getContext('2d').drawImage(videoEl,
    vis.x + vis.w*g.x, vis.y + vis.h*g.y, vis.w*g.w, vis.h*g.h, 0, 0, 252, 352);
  return cv;
}
function eyeMatch(videoEl){
  if(!EYE.ready || !EYE.entries.length || !videoEl.videoWidth) return null;
  const cv = guideCanvas(videoEl);
  const q = fingerprint(cv, cv.width, cv.height);
  let best = null, second = null;
  for(const e of EYE.entries){
    let s = 0; const fp = e.fp;
    for(let i=0;i<q.length;i++){ const d = q[i] - fp[i]/32; s += d*d; }
    const dist = s / q.length;
    if(!best || dist < best.dist){ second = best; best = {...e, dist}; }
    else if(!second || dist < second.dist){ second = {...e, dist}; }
  }
  if(!best) return null;
  best.margin = second ? second.dist / Math.max(best.dist, 1e-9) : 99;
  best.second = second;
  return best;
}
function eyeDb(){
  return new Promise((res, rej) => {
    const rq = indexedDB.open('mesa-eye', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('fp');
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function eyeStore(op, key, val){
  const db = await eyeDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('fp', op === 'get' ? 'readonly' : 'readwrite');
    const rq = op === 'get' ? tx.objectStore('fp').get(key) : tx.objectStore('fp').put(val, key);
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function prepareEyeSet(setId, onProgress){
  if(!setId) return false;
  if(EYE.ready && EYE.setId === setId) return true;
  if(EYE.preparing && EYE.preparing.setId === setId) return EYE.preparing.promise;
  const promise = (async () => {
    try{
      const cached = await eyeStore('get', setId).catch(()=>null);
      if(cached && cached.entries && cached.entries.length > 20){
        EYE.setId = setId; EYE.entries = cached.entries; EYE.ready = true;
        if(onProgress) onProgress('listo', cached.entries.length, cached.entries.length);
        return true;
      }
      const set = await getSet(setId);
      const cards = (set.cards || []).filter(c => c.image);
      const entries = [];
      let done = 0;
      const queue = [...cards];
      async function worker(){
        while(queue.length){
          const brief = queue.shift();
          try{
            const img = new Image(); img.crossOrigin = 'anonymous';
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej;
              img.src = brief.image + '/low.webp'; });
            const fp = fingerprint(img, img.naturalWidth, img.naturalHeight);
            const q = new Int8Array(fp.length);
            for(let i=0;i<fp.length;i++) q[i] = Math.max(-127, Math.min(127, Math.round(fp[i]*32)));
            entries.push({id:brief.id, localId:brief.localId, name:brief.name, fp:q});
          }catch(e){ /* carta sin imagen utilizable: queda el OCR */ }
          done++;
          if(onProgress && done % 12 === 0) onProgress('preparando', done, cards.length);
        }
      }
      await Promise.all(Array.from({length:8}, worker));
      if(entries.length < 20) return false;
      EYE.setId = setId; EYE.entries = entries; EYE.ready = true;
      eyeStore('put', setId, {at:Date.now(), entries}).catch(()=>{});
      if(onProgress) onProgress('listo', entries.length, cards.length);
      return true;
    }catch(e){ return false; }
    finally{ if(EYE.preparing && EYE.preparing.setId === setId) EYE.preparing = null; }
  })();
  EYE.preparing = {setId, promise};
  return promise;
}
/* Multi-intento con verificación cruzada por nombre. Cada código leído
   genera candidatas (código exacto y, si hay total, vecinos a distancia 1);
   una candidata solo se acepta si el nombre de la franja superior encaja
   con ella, o si código+total son exactos y únicos (confianza media).
   Antes ganaba la primera que resolvía: un número mal leído sin total
   convertía un Kyogre DLR 026 en Vespiquen DLR 007. */
async function ocrScan(videoEl, onProgress, opts = {}){
  if(!videoEl.videoWidth) throw new Error('Cámara sin imagen todavía');
  const worker = await getOcr();
  const map = await ensureSetCodeMap();
  const known = [...new Set([...KNOWN_SET_CODES, ...Object.keys(map)])];
  const g = GUIDE, stripY = g.y + g.h*(1-g.stripFrac), stripH = g.h*g.stripFrac;
  const cornerY = g.y + g.h*0.82, cornerH = g.h*0.18;
  const nameH = g.h*0.11;
  /* Foto congelada: todos los intentos leen el mismo frame. Antes cada
     intento recortaba del vídeo en vivo y mover la carta a mitad de
     reconocimiento envenenaba los intentos tardíos. */
  const vis0 = visibleFrameRect(videoEl);
  const snapScale = Math.min(1, 1280 / vis0.w);
  const snap = document.createElement('canvas');
  snap.width = Math.round(vis0.w * snapScale); snap.height = Math.round(vis0.h * snapScale);
  snap.getContext('2d').drawImage(videoEl, vis0.x, vis0.y, vis0.w, vis0.h, 0, 0, snap.width, snap.height);
  const snapVis = {x:0, y:0, w:snap.width, h:snap.height};
  const crop = (fx,fy,fw,fh,rot) => cropFromSource(snap, snapVis, fx, fy, fw, fh, rot);
  const attempts = [
    {name:'franja',            fx:g.x, fy:stripY,  fw:g.w,      fh:stripH,  rot:false, mode:'gray',     psm:'6'},
    {name:'esquina',           fx:g.x, fy:cornerY, fw:g.w*0.52, fh:cornerH, rot:false, mode:'gray',     psm:'6'},
    {name:'franja',            fx:g.x, fy:stripY,  fw:g.w,      fh:stripH,  rot:false, mode:'adaptive', psm:'11'},
    {name:'franja alta',       fx:g.x, fy:stripY-stripH*0.4, fw:g.w, fh:stripH, rot:false, mode:'gray', psm:'6'},
    {name:'esquina',           fx:g.x, fy:cornerY, fw:g.w*0.52, fh:cornerH, rot:false, mode:'adaptive', psm:'11'},
    {name:'franja',            fx:g.x, fy:stripY,  fw:g.w,      fh:stripH,  rot:false, mode:'otsu',     psm:'6'},
    {name:'línea código',      fx:g.x, fy:stripY+stripH*0.45, fw:g.w*0.6, fh:stripH*0.55, rot:false, mode:'gray', psm:'6'},
    {name:'franja del revés',  fx:g.x, fy:g.y,     fw:g.w,      fh:stripH,  rot:true,  mode:'gray',     psm:'6'},
    {name:'esquina del revés', fx:g.x+g.w*0.48, fy:g.y, fw:g.w*0.52, fh:cornerH, rot:true, mode:'gray', psm:'6'},
    {name:'franja del revés',  fx:g.x, fy:g.y,     fw:g.w,      fh:stripH,  rot:true,  mode:'adaptive', psm:'11'},
  ];
  if(opts.codeOnly){
    attempts.length = 0;
    for(const mode of ['inv','gray','otsu','adaptive'])
      for(const psm of ['6','11'])
        attempts.push({name:'código cerca', fx:0.04, fy:0.40, fw:0.92, fh:0.20, rot:false, mode, psm});
    attempts.push({name:'código cerca', fx:0.04, fy:0.34, fw:0.92, fh:0.20, rot:false, mode:'inv', psm:'6'});
    attempts.push({name:'código cerca', fx:0.04, fy:0.46, fw:0.92, fh:0.20, rot:false, mode:'inv', psm:'6'});
  }
  const maxAttempts = opts.maxAttempts || attempts.length;
  const rawTexts = [], rejected = [];
  let bestParsed = null, nameRead = '', bestCandidates = null;
  const nameCache = {}; // rot -> texto OCR de la franja superior
  async function readName(rot){ const worker = await getOcr(true).catch(()=>null) || await getOcr();
    if(nameCache[rot] !== undefined) return nameCache[rot];
    // Recorte estrecho sobre el nombre (sin FASE/PS): en foto real
    // «Ariados» se lee limpio así y se pierde en la franja ancha.
    const variants = [
      {mode:'gray', psm:'6', tight:true}, {mode:'inv', psm:'6', tight:true},
      {mode:'otsu', psm:'6', tight:true}, {mode:'gray', psm:'6', tight:false},
      {mode:'adaptive', psm:'11', tight:false},
    ];
    const texts = [];
    for(const v of variants){
      if(opts.shouldStop && opts.shouldStop()) break;
      const fy = rot ? g.y + g.h - nameH : g.y;
      const fx = v.tight ? (rot ? g.x + g.w*0.30 : g.x + g.w*0.15)
                         : (rot ? g.x + g.w*0.22 : g.x);
      const fw = v.tight ? g.w*0.55 : g.w*0.78;
      const canvas = preprocess(crop(fx, fy, fw, nameH*0.92, rot), v.mode);
      try{ await worker.setParameters({tessedit_pageseg_mode:v.psm,
        tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-' "}); }catch(e){}
      const {data} = await worker.recognize(canvas);
      const text = (data.text||'').replace(/\s+/g,' ').trim();
      if(text) texts.push(text);
      // Si ya hay un token con pinta de nombre, no gastar más intentos.
      if(nameTokens(text).some(w => w.length >= 4)) break;
    }
    nameCache[rot] = texts.join(' | ');
    if(nameCache[rot]) nameRead = nameCache[rot];
    return nameCache[rot];
  }
  /* Nombre primero: el nombre es el texto más grande de la carta y se
     lee mejor que el código diminuto de abajo. Nombre + número suele
     ser único en el catálogo (Ariados 059 → me06-059) aunque el código
     de expansión no se lea. */
  let nameBriefs = null;
  async function loadNameBriefs(){
    if(nameBriefs) return nameBriefs;
    nameBriefs = [];
    const text = await readName(false);
    const toks = [...new Set(nameTokens(text).filter(w => w.length >= 4))]
      .sort((a,b) => b.length - a.length).slice(0,2);
    for(const tok of toks){
      const list = await searchCards(tok).catch(()=>[]);
      for(const b of list){
        if(nameTokens(b.name).some(w => tokenSimilar(w, tok)) && !nameBriefs.some(x => x.id === b.id))
          nameBriefs.push(b);
      }
      if(nameBriefs.length) break;
    }
    return nameBriefs;
  }
  async function evaluateByName(parsed){
    if(!parsed || !parsed.number) return null;
    const briefs = await loadNameBriefs();
    if(!briefs.length) return null;
    const num = parseInt(parsed.number,10);
    let matches = briefs.filter(b => parseInt(b.localId,10) === num);
    if(!matches.length) return null;
    const scored = [];
    for(const b of matches){
      const card = await getCard(b.id).catch(()=>null);
      if(!card) continue;
      let totalExact = false, codeMatch = false;
      if(parsed.total){
        const set = await getSet(card.set.id).catch(()=>null);
        totalExact = !!(set && set.cardCount && set.cardCount.official === parsed.total);
        if(set && set.cardCount && set.cardCount.official && !totalExact) continue; // total contradice
      }
      if(parsed.code) codeMatch = map[parsed.code] === card.set.id;
      scored.push({card, totalExact, codeMatch});
    }
    if(!scored.length) return null;
    const strong = scored.filter(s => s.totalExact || s.codeMatch);
    const pick = strong.length === 1 ? strong[0] : null;
    if(!pick) return {candidates:scored.map(s => s.card), parsed, nameRead};
    return {card:pick.card, parsed:{...parsed, code:parsed.code || '—'},
      confidence:(pick.totalExact || pick.codeMatch) ? 'alta' : 'media', nameRead};
  }
  /* Guia entera en una pasada (psm 11): nombre blanco sobre color se
     pierde ahi, pero ataques y numero Pokedex se leen incluso con
     brillo/borrosidad (marcos degradados de la foto real 27-12). */
  let guideTextCache = null;
  async function readGuide(){
    if(guideTextCache !== null) return guideTextCache;
    const texts = [];
    for(const mode of ['gray','inv']){
      if(opts.shouldStop && opts.shouldStop()) break;
      const canvas = preprocess(crop(g.x, g.y, g.w, g.h, false), mode);
      try{ await worker.setParameters({tessedit_pageseg_mode:'11',
        tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/-' "}); }catch(e){}
      const {data} = await worker.recognize(canvas);
      const text = (data.text||'').replace(/\s+/g,' ').trim();
      if(text) texts.push(text);
      if(nameTokens(text).length >= 4) break;
    }
    guideTextCache = texts.join(' | ');
    if(guideTextCache) rawTexts.push(guideTextCache.slice(0,120));
    return guideTextCache;
  }
  /* Nombre + ataques con puntuacion por frase: «Veneno Torme» +
     «Picotazo Sigil» solo encaja con una impresion. Umbral alto:
     una captura equivocada es peor que ninguna. */
  function scoreAttack(readToks, atkName){
    const toks = nameTokens(atkName); let best = 0;
    for(let i=0;i<readToks.length;i++){
      let sc = 0, matched = 0;
      for(let j=0;j<toks.length && i+j<readToks.length;j++){
        if(readToks[i+j] === toks[j]){ sc += 3; matched++; }
        else if(tokenSimilar(readToks[i+j], toks[j])){ sc += 1; matched++; }
        else break;
      }
      if(matched > 1) sc += (matched-1)*2;
      if(sc > best) best = sc;
    }
    return best;
  }
  async function evaluateByAttacks(){
    let briefs = await loadNameBriefs();
    const guide = await readGuide();
    if(!briefs.length){
      // Especie por numero Pokedex impreso («N 0168 Pokemon Pata Larga»)
      const m = guide.match(/\b0?(\d{3,4})\b/);
      const dex = m ? parseInt(m[1],10) : 0;
      if(dex >= 1 && dex <= SPECIES.length){
        const list = await searchCards(SPECIES[dex-1]).catch(()=>[]);
        briefs = list.filter(b => nameTokens(b.name).some(w => tokenSimilar(w, normName(SPECIES[dex-1]))));
        nameBriefs = briefs;
        if(briefs.length && !nameRead) nameRead = SPECIES[dex-1] + ' (Pokédex ' + dex + ')';
      }
    }
    if(!briefs.length) return null;
    const readToks = nameTokens(guide);
    if(!readToks.length) return null;
    const scored = [];
    for(const b of briefs){
      const card = await getCard(b.id).catch(()=>null);
      if(!card || !card.attacks) continue;
      const score = card.attacks.reduce((a,atk) => a + scoreAttack(readToks, atk.name), 0);
      if(score) scored.push({card, score});
    }
    scored.sort((a,b) => b.score - a.score);
    if(!scored.length || scored[0].score < 6) return null;
    if(scored.length > 1 && scored[1].score > scored[0].score - 3) return null;
    return {card:scored[0].card, parsed:{code:'—', number:scored[0].card.localId},
      confidence:'media', nameRead};
  }
  async function evaluate(parsed, rot){
    const codes = [parsed.code];
    if(parsed.total) for(const c of known) if(c !== parsed.code && editDistance1(parsed.code, c)) codes.push(c);
    const candidates = [];
    for(const code of codes){
      const r = await resolveCandidate(code, parsed.number, parsed.total).catch(()=>null);
      if(r) candidates.push({code, ...r});
    }
    if(!candidates.length) return null;
    if(opts.codeOnly){
      const cand = candidates.find(c => c.totalExact && parsed.codeExact);
      if(cand) return {card:cand.card, parsed:{...parsed, code:cand.code},
        confidence:'alta', nameRead:''};
      // Promo sin total impreso (MEP 117): codigo exacto + unica candidata.
      if(parsed.codeExact && !parsed.total && candidates.length === 1)
        return {card:candidates[0].card, parsed:{...parsed, code:candidates[0].code},
          confidence:'media', nameRead:''};
      // Sin total exacto: no adivinar. Candidatas para que elija el.
      return {candidates:candidates.map(c => c.card), parsed, nameRead:''};
    }
    const nameText = await readName(rot);
    for(const cand of candidates){
      const en = await cardNameEn(cand.card.id);
      let nv = nameVerdict(nameText, cand.card.name);
      if(nv !== 'match' && en) nv = nameVerdict(nameText, en) === 'match' ? 'match' : nv;
      const verdict = acceptanceVerdict({
        codeExact: cand.code === parsed.rawCode && parsed.codeExact,
        codeCorrected: cand.code !== parsed.rawCode,
        totalExact: cand.totalExact, hasTotal: !!parsed.total,
        name: nv, unique: candidates.length === 1,
      });
      if(verdict) return {card:cand.card, parsed:{...parsed, code:cand.code}, confidence:verdict, nameRead:nameText};
      rejected.push({card:cand.card.name, code:cand.code, number:parsed.number, total:parsed.total, name:nv});
    }
    return null;
  }
  if(!opts.codeOnly){
    if(onProgress) onProgress('Leyendo…');
    loadNameBriefs().catch(()=>{}); // en paralelo (worker 2), no bloquea
  }
  for(let i=0; i<Math.min(maxAttempts, attempts.length); i++){
    if(opts.shouldStop && opts.shouldStop()) break;
    const a = attempts[i];
    if(onProgress) onProgress('Leyendo… (' + a.name + ')');
    const canvas = preprocess(crop(a.fx, a.fy, a.fw, a.fh, a.rot), a.mode);
    try{ await worker.setParameters({tessedit_pageseg_mode:a.psm,
      tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/- '}); }catch(e){}
    const {data} = await worker.recognize(canvas);
    const text = (data.text||'').toUpperCase().replace(/\s+/g,' ').trim();
    if(text) rawTexts.push(text);
    const parsed = parseCardCode(text, known);
    if(parsed && parsed.number && opts.lockedSetId){
      // Expansión fijada: el número solo ya identifica; el nombre verifica.
      const locked = await (async () => {
        const set = await getSet(opts.lockedSetId).catch(()=>null);
        if(!set) return null;
        const official = set.cardCount && set.cardCount.official;
        if(parsed.total && official && official !== parsed.total) return null;
        const brief = (set.cards||[]).find(c => parseInt(c.localId,10) === parseInt(parsed.number,10));
        if(!brief) return null;
        const card = await getCard(brief.id).catch(()=>null);
        if(!card) return null;
        const nameText = await readName(false);
        let nv = nameVerdict(nameText, card.name);
        if(nv !== 'match'){ const en = await cardNameEn(card.id);
          if(en && nameVerdict(nameText, en) === 'match') nv = 'match'; }
        if(nv === 'match') return {card, confidence:'alta', nameRead:nameText};
        if(nv === 'unreadable' && parsed.total && official === parsed.total)
          return {card, confidence:'media', nameRead:nameText};
        return null;
      })().catch(()=>null);
      if(locked) return {...locked, parsed:{...parsed, code:parsed.code || '—'}, rawTexts, rejected};
    }
    if(parsed && parsed.number){
      const byName = await evaluateByName(parsed).catch(()=>null);
      if(byName && byName.card) return {...byName, rawTexts, rejected};
      if(byName && byName.candidates && byName.candidates.length && !bestCandidates) bestCandidates = byName;
    }
    if(parsed && parsed.code){
      const hit = await evaluate(parsed, a.rot);
      if(hit && hit.card) return {...hit, rawTexts, rejected};
      if(hit && hit.candidates && hit.candidates.length && !bestCandidates) bestCandidates = hit;
      if(!bestParsed || (parsed.total && !bestParsed.total)) bestParsed = parsed;
    } else if(parsed && !bestParsed) bestParsed = parsed;
  }
  /* Ataques al final: es la vía lenta (guía entera) y solo hace falta
     si código y nombre no resolvieron. Antes iba primero y bloqueaba
     el camino rápido en cada carta. */
  if(!opts.codeOnly && !bestCandidates && !(opts.shouldStop && opts.shouldStop())){
    if(onProgress) onProgress('Leyendo los ataques…');
    const byAttacks = await evaluateByAttacks().catch(()=>null);
    if(byAttacks) return {...byAttacks, rawTexts, rejected};
  }
  if(bestCandidates) return {card:null, candidates:bestCandidates.candidates,
    parsed:bestCandidates.parsed || bestParsed, rawTexts, rejected, nameRead};
  return {card:null, parsed:bestParsed, rawTexts, rejected, nameRead};
}
async function viewScan(){
  scanSession = scanSession || {items:[], openingId:null, label:'', cost:0};
  view.innerHTML = `
    <span class="dymo green">Mesa de luz · v34</span><h1>Modo apertura</h1>
    <p class="small muted">Cámara abierta, carta a carta. Al capturar, desliza la etiqueta a la derecha para tirar la carta a su destino activo.</p>
    <div class="seg" id="scan-mode">
      <button data-m="apertura" class="on">Apertura / añadir</button>
      <button data-m="inspeccion">Inspección</button>
      <button data-m="codigo">Solo código</button>
    </div>
    <div class="obj" style="margin:12px 0">
      <label style="margin-top:0">Producto que estás abriendo (para la factura de realidad)</label>
      <div class="grid2"><input id="op-label" placeholder="ETB Dominio Delta" value="${esc(scanSession.label)}">
      <input id="op-cost" type="number" step="0.01" min="0" placeholder="Coste €" value="${scanSession.cost||''}"></div>
      <label>Expansión que estás abriendo (el ojo visual busca solo ahí)</label>
      <select id="scan-set">
        <option value="">Automática (la última que escaneaste)</option>
        ${SCAN_SETS.map(([id,name]) => `<option value="${id}" ${S.settings.scanSet===id?'selected':''}>${name}</option>`).join('')}
      </select>
      <p class="tiny muted" id="eye-status" style="margin:6px 0 0">Ojo visual: preparando…</p>
    </div>
    <div class="obj dest-obj" style="margin:0 0 12px">
      <div class="row" style="justify-content:space-between;align-items:center">
        <b class="small">Destinos activos en tu mesa</b>
        <span class="dymo amber" id="pending-pill" hidden></span>
      </div>
      <div id="dest-bar"></div>
      <button class="btn ghost small" id="dest-new-box" style="margin-top:8px">+ Nueva caja de bulk activa</button>
    </div>
    <div class="scan-stage">
      <video id="scan-video" playsinline muted></video>
      <div class="scan-guide">
        <span class="corner tl"></span><span class="corner tr"></span>
        <span class="corner bl"></span><span class="corner br"></span>
        <span class="guide-cross"></span>
        <span class="guide-nameband">nombre</span>
        <span class="guide-midline"></span>
      </div><div class="scan-strip"></div>
      <div id="capture-ball" class="searching" aria-hidden="true"><div class="ball-top"></div><div class="ball-band"></div><div class="ball-btn"></div></div>
      <button id="scan-mute" class="scan-mute" aria-label="Silenciar sonidos del escáner"></button>
      <button id="scan-torch" class="scan-torch" aria-pressed="false" aria-label="Linterna">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v4l2 3v13H7V9l2-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 13v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <div id="capture-fx" hidden><div class="fx-sweep"></div><div class="fx-ring"></div><div class="fx-flash"></div></div>
      <div id="dest-box" hidden aria-hidden="true">
        <svg viewBox="0 0 64 52"><path d="M6 20 L32 8 L58 20 L50 26 L32 18 L14 26 Z" fill="#8a6a42"/><path d="M14 26 L32 18 L50 26 L50 46 L14 46 Z" fill="#a67c4e"/><path d="M14 26 L32 34 L50 26 L50 46 L14 46 Z" fill="#96703f"/><path d="M32 18 L32 34" stroke="#6e522c" stroke-width="2"/></svg>
        <div class="dest-box-label"></div>
        <div class="dest-box-count"></div>
      </div>
      <div id="triage-slot"></div>
    </div>
    <div class="row wrap" style="margin-top:12px">
      <button class="btn grow" id="scan-shot">Escanear ahora</button>
      <button class="btn ghost" id="scan-auto">Pausar auto</button>
      <button class="btn ghost" id="scan-byok">IA con mi clave</button>
    </div>
    <p class="tiny muted" id="scan-status">Escaneo continuo: pasa cartas por la guía, la bola se balancea mientras busca. Carta recta, código de abajo en la franja amarilla y sin brillo.</p>
    <p class="tiny muted">Sonidos de la app incluidos; puedes poner los tuyos en <b>Más → Ajustes</b>. Los tuyos viven solo en tu móvil.</p>
    <h2>Fallback manual instantáneo</h2>
    <div class="grid2">
      <input id="man-code" placeholder="Código (DLR)" style="text-transform:uppercase">
      <input id="man-num" placeholder="Número (141)" inputmode="numeric">
    </div>
    <button class="btn ghost" id="man-go" style="width:100%;margin-top:8px">Añadir por código + número</button>
    <div class="searchbar" style="margin-top:10px"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>
      <input id="man-name" type="search" placeholder="…o busca por nombre"></div>
    <div id="man-res" class="cardgrid" style="margin-top:10px"></div>
    <h2>Sesión (${scanSession.items.length} cartas)</h2>
    <div class="session-stack" id="session-stack">${scanSession.items.map(i =>
      `<div>${i.image?`<img src="${i.image}/low.webp" alt="">`:''}<div class="tag-mini">${esc(i.name)}</div></div>`).join('')}</div>
    <button class="btn" id="close-opening" style="width:100%" ${scanSession.items.length?'':'disabled'}>Cerrar apertura · factura de realidad</button>
    ${FOOTER}`;
  const video = $('#scan-video');
  const status = $('#scan-status');
  const ball = $('#capture-ball');
  let mode = 'apertura', busy = false, loopOn = false, loopGen = 0, paused = false, soundUntil = 0;
  let lastCaptured = {id:null, at:0, absent:true};
  const alive = gen => gen === loopGen && video.isConnected;
  function ballState(state, kind){
    if(!ball) return;
    ball.className = state + (kind ? ' ball-' + kind : '');
  }
  function muteLabel(){
    $('#scan-mute').innerHTML = S.settings.sound
      ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9c1.2 1.6 1.2 4.4 0 6M18.5 6.5c2.4 3 2.4 8 0 11"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9l6 6M22 9l-6 6"/></svg>';
    $('#scan-mute').classList.toggle('muted-off', !S.settings.sound);
  }
  muteLabel();
  /* Barra de destinos activos: qué caja/binder tienes abierta en la mesa
     para cada tipo de carta. Se guarda y manda en la próxima captura. */
  function renderDestBar(){
    const dest = ensureScanDest();
    const bar = $('#dest-bar'); if(!bar) return;
    bar.innerHTML = `<div class="dest-grid">${DEST_KEYS.map(([key,label]) => `
      <label class="dest-cell"><span>${label}</span>
        <select data-dest="${key}">${S.locations.map(l =>
          `<option value="${esc(l.id)}" ${dest[key]===l.id?'selected':''}>${esc(l.name)} (${locCount(l.id)})</option>`).join('')}
        </select></label>`).join('')}</div>`;
    $$('#dest-bar [data-dest]').forEach(sel => sel.addEventListener('change', () => {
      S.settings.scanDest[sel.dataset.dest] = sel.value; save(); renderDestBar();
      toast('Destino activo: ' + locName(sel.value));
    }));
    const pill = $('#pending-pill');
    if(pill){ const n = pendingTotal();
      pill.hidden = !n;
      pill.textContent = n ? n + ' pendiente' + (n>1?'s':'') + ' de guardar' : ''; }
  }
  function renderSessionStack(){
    const stack = $('#session-stack'); if(!stack) return;
    stack.innerHTML = scanSession.items.map(i =>
      `<div>${i.image?`<img src="${i.image}/low.webp" alt="">`:''}
       <div class="tag-mini">${esc(i.name)}</div>
       ${i.destLabel?`<div class="tag-mini ${i.filed?'filed':'pending'}">${i.filed?'✓':'→'} ${esc(i.destLabel)}</div>`:''}
      </div>`).join('');
    const closeBtn = $('#close-opening'); if(closeBtn) closeBtn.disabled = !scanSession.items.length;
    const h = stack.previousElementSibling;
    if(h && h.tagName === 'H2') h.textContent = 'Sesión (' + scanSession.items.length + ' cartas)';
  }
  renderDestBar(); renderSessionStack();
  function eyeSetId(){
    if(S.settings.scanSet) return S.settings.scanSet;
    const last = scanSession.items[scanSession.items.length-1];
    if(last) return last.cardId.slice(0, last.cardId.lastIndexOf('-'));
    const recent = [...S.copies].reverse().find(c => cache['/cards/'+c.cardId]);
    if(recent) return cache['/cards/'+recent.cardId].d.set.id;
    return 'me06';
  }
  async function prepareEye(){
    const setId = eyeSetId();
    const el = $('#eye-status');
    const name = (SCAN_SETS.find(([id]) => id === setId) || [setId,setId])[1];
    if(EYE.ready && EYE.setId === setId){
      if(el) el.textContent = 'Ojo visual listo: ' + name + ' (' + EYE.entries.length + ' cartas)' +
        (S.settings.scanSet ? ' · expansión fijada, captura por imagen' : ' · automático, el OCR confirma');
      return;
    }
    if(el) el.textContent = 'Ojo visual: preparando ' + name + '… (el OCR ya funciona)';
    const ok = await prepareEyeSet(setId, (phase, done, total) => {
      const e2 = $('#eye-status');
      if(e2 && phase === 'preparando') e2.textContent = 'Ojo visual: preparando ' + name + ' ' + done + '/' + total + '…';
    });
    const e3 = $('#eye-status');
    if(e3) e3.textContent = ok
      ? 'Ojo visual listo: ' + name + ' (' + EYE.entries.length + ' cartas)' +
        (S.settings.scanSet ? ' · expansión fijada, captura por imagen' : ' · automático, el OCR confirma')
      : 'Ojo visual no disponible para ' + name + ': queda el OCR.';
  }
  prepareEye();
  $('#dest-new-box').addEventListener('click', () => {
    const name = (prompt('Nombre de la caja que tienes abierta en la mesa', 'Caja bulk 2') || '').trim();
    if(!name) return;
    const loc = {id:uid(), kind:'caja', name, color:'#3a3f47'};
    S.locations.push(loc);
    ensureScanDest(); S.settings.scanDest.bulk = loc.id; save(); renderDestBar();
    toast('Bulk activo ahora: ' + name);
  });
  $('#scan-set').addEventListener('change', e => {
    S.settings.scanSet = e.target.value; save(); prepareEye(true);
  });
  $('#scan-mute').addEventListener('click', () => {
    S.settings.sound = !S.settings.sound; save(); muteLabel();
    if(!S.settings.sound) silenceAudio(); else if(loopOn && !paused) startWobble();
  });
  // El audio en móvil exige gesto: primer toque EN el escáner lo desbloquea.
  // Guardas de ruta/conexión: este listener vive en #view y no debe
  // rearrancar el balanceo desde otra pantalla.
  view.addEventListener('pointerdown', () => {
    if(route.name !== 'scan' || !video.isConnected || paused) return;
    try{ ac(); loadCustomAudio().then(() => { if(loopOn && !paused && route.name==='scan') startWobble(); }); }catch(e){}
  }, {once:true});
  loadCustomAudio().then(() => { if(loopOn && !paused) startWobble(); }).catch(()=>{});
  // Pausa registrada: navegar, abrir hoja u ocultar pestaña paran
  // cámara, bucle y sonidos. Reanudar: botón Auto (o volver a la pantalla).
  scannerCtl = { pause(){
    if(paused) return;
    paused = true; loopOn = false; loopGen++;
    stopWobble(); ballState('idle');
    try{ video.pause(); video.srcObject = null; }catch(e){}
    const b = $('#scan-auto'); if(b && video.isConnected) b.textContent = 'Auto';
    if(video.isConnected) status.textContent = 'Escáner en pausa. Pulsa Auto para seguir.';
  }};
  $$('#scan-mode button').forEach(b => b.addEventListener('click', () => {
    $$('#scan-mode button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); mode = b.dataset.m;
    toast(mode==='inspeccion' ? 'Modo inspección: escanea en auto sin añadir'
      : mode==='codigo' ? 'Solo código: acerca la carta hasta que el código llene la franja' : 'Modo apertura: escanea y añade');
    document.querySelector('.scan-stage').classList.toggle('code-mode', mode==='codigo');
    status.textContent = mode==='codigo'
      ? 'Acerca la carta: el código (DLR 059/103) tiene que llenar la franja amarilla.'
      : 'Escaneo continuo: pasa cartas por la guía.';
    resumeScanner();
  }));
  async function handleCard(card, confidence){
    if(!video.isConnected) return; // navegó fuera mientras resolvía: ni añade ni suena
    const wasOwned = qtyOf(card.id) > 0;
    const p = cardPrice(card); const price = p ? (p.trend ?? 0) : 0;
    const inGoal = S.goals.some(g => goalContainsCard(g, card));
    let treat = suggestTreatment(card, {isNew:!wasOwned, inGoal});
    const psa = psaSurprise(card);
    if(psa && ['bulk','sandwich','binder','binder-sleeve','hits'].includes(treat.code))
      treat = {code:'toploader', label:'Penny sleeve + toploader · ojo PSA 10',
        why:'Parece bulk (' + eur(psa.raw) + ') pero en PSA 10 puede valer ~' + eur(psa.lo) + '–' + eur(psa.hi) + '.'};
    const kind = psa ? 'hit' : !wasOwned ? 'new' : (price >= 3 || treat.code==='venta' || treat.code==='toploader' ? 'hit' : 'bulk');
    let capturedCopy = null, dest = null, sessionItem = null;
    const defVariant = card.variants && card.variants.holo && !card.variants.normal ? 'holo'
      : card.variants && card.variants.reverse && !card.variants.normal && !card.variants.holo ? 'reverse' : 'normal';
    let upgradeNote = '';
    if(mode === 'apertura' || mode === 'codigo'){
      // Mejora de hueco: si ya tenias esta especie y esta carta es mejor
      // (brillo o rareza superior), avisar de que va al binder sustituyendo.
      const dex = dexOfCard(card);
      if(dex){
        const existing = S.copies.filter(c => c.qty > 0 && c.cardId !== card.id
          && cache['/cards/'+c.cardId] && dexOfCard(cache['/cards/'+c.cardId].d) === dex);
        const page = Math.floor((dex-1)/9)+1, pocket = (dex-1)%9+1;
        if(existing.length){
          const best = Math.max(...existing.map(c => cardRank(cache['/cards/'+c.cardId].d, c.variant)));
          if(cardRank(card, defVariant) > best)
            upgradeNote = 'MEJORA del hueco #' + dex + ' ' + SPECIES[dex-1] + ': esta va al binder, página ' + page + ' bolsillo ' + pocket + ', sustituyendo a la que hay.';
        } else if(!wasOwned) {
          upgradeNote = 'Hueco #' + dex + ' ' + SPECIES[dex-1] + ' nuevo: al binder, página ' + page + ' bolsillo ' + pocket + '.';
        }
      }
      const linkedGoal = S.goals.find(g => g.binderId && goalContainsCard(g, card));
      let goalPage = null, goalSlot = null;
      if(linkedGoal){
        try{
          const gp = await goalCards(linkedGoal);
          const idx = gp.slots.findIndex(sl => sl.cardIds.includes(card.id) || sl.ownedCardId === card.id);
          if(idx >= 0){ goalPage = Math.floor(idx/9)+1; goalSlot = idx%9+1; }
        }catch(e){}
      }
      dest = destinationFor(treat, {linkedGoal, goalPage, goalSlot, dex});
      capturedCopy = addCopy(card.id, {treatment:treat.code, source:'escaner', variant:defVariant,
        locationId: dest.locationId, page:dest.page, slot:dest.slot, pending:true});
      sessionItem = {cardId:card.id, name:card.name, image:card.image, wasOwned, price, inGoal,
        destId:dest.locationId, destLabel:dest.label, filed:false};
      scanSession.items.push(sessionItem);
      scanSession.label = $('#op-label').value; scanSession.cost = Number($('#op-cost').value)||0;
    }
    soundUntil = Date.now() + playCapture(soundLevelForTreatment(treat.code));
    ballState('captured', kind);
    const fx = $('#capture-fx');
    if(fx){ fx.hidden = false; fx.className = 'fx-' + kind; void fx.offsetWidth; fx.classList.add('run');
      clearTimeout(fx._t); fx._t = setTimeout(() => { fx.hidden = true; fx.classList.remove('run'); }, 850); }
    const label = kind==='new' ? 'Nueva para tu colección' : kind==='hit' ? 'Repetida valiosa: a cambios/venta' : 'Repetida bulk';
    $('#triage-slot').innerHTML = `<div class="triage-tag tag-${kind}">
      <button class="tag-close" id="tag-close" aria-label="Quitar aviso">×</button>
      <span class="dymo ${kind==='new'?'green':kind==='hit'?'amber':'red'}">${label}</span>
      ${confidence === 'media' ? '<span class="dymo amber">confianza media · verifica</span>' : ''}
      <div class="row" style="margin-top:8px">${card.image?`<img src="${imgUrl(card)}" style="width:52px;border-radius:6px">`:''}
      <span class="grow"><b>${esc(card.name)}</b> <span class="muted small">${esc(card.set.name)} ${esc(card.localId)}</span><br>
      <span class="small">${p?`~${eur(p.trend ?? p.avg30)} · `:''}${esc(treat.label)}</span>
      ${upgradeNote?`<br><span class="dymo amber">${esc(upgradeNote)}</span>`:''}
      ${psa?`<br><span class="dymo amber">OJO PSA 10 · raw ${eur(psa.raw)} → en 10 ~${eur(psa.lo)}–${eur(psa.hi)} (x${psa.multLo}–x${psa.multHi} est.) · no es bulk</span>
      <br><a class="small" href="${psaCheckUrl(card)}" target="_blank" rel="noopener">Ver ventas PSA 10 en eBay</a>`:''}</span>
      <button class="btn ghost small" id="tag-detail">Detalle</button></div>
      ${capturedCopy ? `<div class="variant-chips" role="group" aria-label="Variante de tu copia">
        ${[['normal','Normal'],['holo','Holo'],['reverse','Reverse']].map(([v,l]) =>
          `<button class="btn ghost small ${capturedCopy.variant===v?'on':''}" data-variant="${v}">${l}</button>`).join('')}
      </div>
      <div class="dest-line">
        <span>Destino: <b>${esc(dest.label)}</b><br><small class="muted">desliza → para tirarla dentro · ← a bandeja</small></span>
        <button class="btn small" id="tag-file">Guardar →</button>
      </div>` : ''}</div>`;
    $('#tag-detail').addEventListener('click', () => openCardDetail(card.id));
    $$('#triage-slot [data-variant]').forEach(btn => btn.addEventListener('click', () => {
      if(!capturedCopy) return;
      capturedCopy = setCopyVariant(capturedCopy, btn.dataset.variant);
      $$('#triage-slot [data-variant]').forEach(x => x.classList.toggle('on', x === btn));
      toast('Variante guardada: ' + btn.textContent + ' · desliza para guardarla');
    }));
    const slot = $('#triage-slot');
    const tag = slot.querySelector('.triage-tag');
    const box = $('#dest-box');
    const hideBox = () => { if(box) box.hidden = true; };
    const dismiss = () => { if(slot) slot.innerHTML = ''; hideBox(); renderDestBar(); };
    $('#tag-close').addEventListener('click', dismiss);
    clearTimeout(slot._t);
    slot._t = setTimeout(dismiss, capturedCopy ? 20000 : 7000); // tiempo para variante + gesto; nunca infinito
    if(capturedCopy && dest && box){
      box.hidden = false;
      box.classList.remove('bounce','hungry');
      box.querySelector('.dest-box-label').textContent = dest.label;
      box.querySelector('.dest-box-count').textContent = locCount(dest.locationId) + ' cartas';
    }
    let filed = false;
    function fileCard(toTray){
      if(filed || !capturedCopy) return;
      filed = true;
      clearTimeout(slot._t);
      if(toTray){
        // Solo esta copia va a bandeja; si estaba fusionada con otras ya
        // guardadas en la caja, se separa una unidad.
        capturedCopy.pendingQty = Math.max(0, (capturedCopy.pendingQty||0) - 1);
        if(capturedCopy.qty > 1){
          capturedCopy.qty -= 1;
          addCopy(card.id, {variant:capturedCopy.variant, lang:capturedCopy.lang,
            condition:capturedCopy.condition, locationId:null, treatment:treat.code, source:'escaner'});
        } else {
          capturedCopy.locationId = null; capturedCopy.page = null; capturedCopy.slot = null;
        }
        if(sessionItem){ sessionItem.filed = true; sessionItem.destId = null; sessionItem.destLabel = 'Bandeja'; }
        save();
      } else {
        capturedCopy.pendingQty = Math.max(0, (capturedCopy.pendingQty||0) - 1);
        capturedCopy.filedAt = new Date().toISOString();
        if(sessionItem) sessionItem.filed = true;
        save();
        try{ noiseBurst(.09, 900, .25); setTimeout(() => noiseBurst(.06, 500, .18), 90); }catch(e){}
      }
      if(tag){
        tag.classList.add(toTray ? 'fly-left' : 'fly-right');
      }
      if(box && !toTray){
        box.classList.add('bounce');
        box.querySelector('.dest-box-count').textContent = locCount(dest.locationId) + ' cartas';
      }
      renderSessionStack(); renderDestBar();
      setTimeout(() => {
        if(!slot.isConnected) return;
        slot.innerHTML = `<div class="triage-tag filed-tag">
          <b>${toTray ? 'A bandeja de entrada' : '✓ En ' + esc(dest.label)}</b>
          <span class="muted small">${esc(card.name)}${toTray ? '' : ' · ' + locCount(dest.locationId) + ' cartas ahí'}</span>
        </div>`;
        hideBox();
        clearTimeout(slot._t); slot._t = setTimeout(dismiss, 2600);
      }, 480);
    }
    const fileBtn = $('#tag-file');
    if(fileBtn) fileBtn.addEventListener('click', () => fileCard(false));
    if(tag && capturedCopy){
      let drag = null;
      tag.addEventListener('pointerdown', e => {
        if(e.target.closest('button')) return;
        drag = {x:e.clientX, y:e.clientY, dx:0};
        tag.setPointerCapture(e.pointerId);
        tag.classList.add('dragging');
      });
      tag.addEventListener('pointermove', e => {
        if(!drag) return;
        drag.dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if(Math.abs(dy) > Math.abs(drag.dx) * 1.4 && Math.abs(drag.dx) < 24) return;
        tag.style.transform = `translateX(${drag.dx}px) rotate(${drag.dx/22}deg)`;
        tag.style.opacity = String(Math.max(.45, 1 - Math.abs(drag.dx)/320));
        if(box) box.classList.toggle('hungry', drag.dx > 36);
      });
      const endDrag = () => {
        if(!drag) return;
        const dx = drag.dx; drag = null;
        tag.classList.remove('dragging');
        if(box) box.classList.remove('hungry');
        if(dx > 72) fileCard(false);
        else if(dx < -72) fileCard(true);
        else { tag.style.transform = ''; tag.style.opacity = ''; }
      };
      tag.addEventListener('pointerup', endDrag);
      tag.addEventListener('pointercancel', endDrag);
    }
    renderSessionStack(); renderDestBar();
    setTimeout(() => { if(video.isConnected && loopOn && !paused) ballState('searching'); }, 1100);
  }
  /* Un intento de escaneo. En bucle usa solo los intentos rápidos; el
     disparo manual agota todas las variantes y deja fallback con foco. */
  /* Puerta de calidad (lo que hacen Collectr y cía.): no se reconoce
     sobre mesa vacía, carta en movimiento o frame borroso/oscuro. Se
     espera al frame estable y nítido; el primer intento ya es bueno. */
  let lastFrameSig = null;
  function frameGate(){
    const cv = guideCanvas(video);
    const small = document.createElement('canvas'); small.width = 36; small.height = 50;
    const ctx = small.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(cv, 0, 0, 36, 50);
    const d = ctx.getImageData(0,0,36,50).data;
    const gray = new Float32Array(36*50);
    let mean = 0;
    for(let i=0,p=0;i<d.length;i+=4,p++){ gray[p] = .299*d[i]+.587*d[i+1]+.114*d[i+2]; mean += gray[p]; }
    mean /= gray.length;
    let varSum = 0, sharp = 0, sharpN = 0;
    for(let y=0;y<50;y++) for(let x=0;x<36;x++){
      const v = gray[y*36+x]; varSum += (v-mean)*(v-mean);
      if(x<35){ sharp += Math.abs(v-gray[y*36+x+1]); sharpN++; }
      if(y<49){ sharp += Math.abs(v-gray[(y+1)*36+x]); sharpN++; }
    }
    const std = Math.sqrt(varSum/gray.length);
    sharp /= sharpN;
    let motion = 0;
    if(lastFrameSig){ let m = 0; for(let i=0;i<gray.length;i++) m += Math.abs(gray[i]-lastFrameSig[i]);
      motion = m/gray.length; }
    lastFrameSig = gray;
    if(std < 10) return {ok:false, reason:'empty'};
    if(mean < 22) return {ok:false, reason:'dark'};
    if(motion > 14) return {ok:false, reason:'moving'};
    if(sharp < 2.5) return {ok:false, reason:'blurry'};
    return {ok:true};
  }
  async function attempt(manual, gen){
    if(busy || !video.videoWidth) return;
    busy = true;
    try{
      if(!manual && mode !== 'codigo'){
        const gate = frameGate();
        if(!gate.ok){
          if(gate.reason === 'empty'){ lastCaptured.absent = true;
            status.textContent = 'Buscando… pasa una carta por la guía.'; }
          else if(gate.reason === 'moving') status.textContent = 'Quieta un instante en la guía…';
          else if(gate.reason === 'dark') status.textContent = 'Muy oscuro: enciende la linterna o acerca la luz.';
          else status.textContent = 'Borrosa: aleja un poco la carta y deja que enfoque.';
          await new Promise(r => setTimeout(r, 110));
          return;
        }
      }
      /* Ojo visual primero: con expansión fijada captura por imagen en
         milisegundos; en automático propone y el OCR confirma abajo. */
      const visual = mode !== 'codigo' ? eyeMatch(video) : null;
      const locked = !!S.settings.scanSet && EYE.ready && EYE.setId === S.settings.scanSet;
      if(visual && locked && visual.dist < 0.60 && visual.margin > 1.35){
        const card = await getCard(visual.id).catch(()=>null);
        if(card && alive(gen)){
          const now = Date.now();
          if(card.id === lastCaptured.id && !lastCaptured.absent && now - lastCaptured.at < 9000){
            status.textContent = 'Esa ya está capturada: retira la carta y pasa la siguiente.';
            await new Promise(r => setTimeout(r, 250));
            return;
          }
          lastCaptured = {id:card.id, at:now, absent:false};
          await handleCard(card, 'alta');
          status.textContent = 'Ojo visual: ' + card.name + ' ' + card.localId + '. Siguiente carta.';
          return;
        }
      }
      const r = await ocrScan(video,
        msg => { if(manual) status.textContent = msg; },
        {maxAttempts: manual ? 99 : (mode==='codigo' ? 8 : 3), codeOnly: mode==='codigo',
         lockedSetId: S.settings.scanSet || null, shouldStop: () => !alive(gen)});
      if(!alive(gen)) return;
      if(r.card){
        const now = Date.now();
        if(r.card.id === lastCaptured.id && !lastCaptured.absent && now - lastCaptured.at < 9000){
          status.textContent = 'Esa ya está capturada: retira la carta y pasa la siguiente.';
          return;
        }
        lastCaptured = {id:r.card.id, at:now, absent:false};
        await handleCard(r.card, r.confidence);
        status.textContent = 'Capturada: ' + r.card.name + ' (' + r.parsed.code + ' ' + r.parsed.number + '). Siguiente carta.';
        if(!S.settings.scanSet && r.card.set && r.card.set.id !== EYE.setId) prepareEye();
        return;
      }
      /* Confirmación cruzada ojo+OCR: dos evidencias independientes
         (imagen parecida + número o nombre leído) valen como captura. */
      if(visual && visual.dist < 0.85 && visual.margin > 1.15){
        const numOk = r.parsed && r.parsed.number &&
          parseInt(r.parsed.number,10) === parseInt(visual.localId,10);
        const nameOk = nameVerdict(r.nameRead || '', visual.name) === 'match';
        const nameBad = nameVerdict(r.nameRead || '', visual.name) === 'mismatch';
        if((numOk || nameOk) && !nameBad){
          const card = await getCard(visual.id).catch(()=>null);
          if(card){
            lastCaptured = {id:card.id, at:Date.now(), absent:false};
            await handleCard(card, 'alta');
            status.textContent = 'Ojo + OCR: ' + card.name + ' ' + card.localId + '. Siguiente carta.';
            return;
          }
        }
        if(!r.candidates || !r.candidates.length){
          const picks = [];
          for(const e of [visual, visual.second].filter(Boolean)){
            const c = await getCard(e.id).catch(()=>null);
            if(c) picks.push(c);
          }
          if(picks.length) r.candidates = picks;
        }
      }
      if(r.candidates && r.candidates.length){
        const key = r.candidates.map(c=>c.id).join(',');
        if(key !== lastCaptured.pickerKey){
          lastCaptured.pickerKey = key;
          const slot = $('#triage-slot');
          const bx = $('#dest-box'); if(bx) bx.hidden = true;
          slot.innerHTML = `<div class="triage-tag">
            <button class="tag-close" id="tag-close" aria-label="Quitar aviso">×</button>
            <span class="dymo amber">No estoy seguro · toca la tuya</span>
            <div class="picker-row">${r.candidates.slice(0,4).map(c =>
              `<button class="picker-card" data-pick="${esc(c.id)}">
                ${c.image?`<img src="${imgUrl(c)}" alt="">`:''}
                <span>${esc(c.name)}<br><small>${esc(c.set.name)} ${esc(c.localId)}</small></span>
              </button>`).join('')}</div></div>`;
          $('#tag-close').addEventListener('click', () => { slot.innerHTML=''; });
          $$('#triage-slot [data-pick]').forEach(btn => btn.addEventListener('click', async () => {
            const card = r.candidates.find(c => c.id === btn.dataset.pick);
            slot.innerHTML = '';
            lastCaptured = {id:card.id, at:Date.now(), absent:false};
            await handleCard(card, 'alta');
            status.textContent = 'Capturada: ' + card.name + '. Siguiente carta.';
          }));
          clearTimeout(slot._t); slot._t = setTimeout(() => { slot.innerHTML=''; lastCaptured.pickerKey=null; }, 20000);
        }
        status.textContent = 'Leí algo parecido a ' + (r.parsed ? (r.parsed.code||'') + ' ' + (r.parsed.number||'') : '') + ': toca tu carta en las candidatas.';
        return;
      }
      lastCaptured.absent = true;
      if(manual){
        const raw = r.rawTexts.join(' | ').slice(0,90);
        const rej = r.rejected && r.rejected.length
          ? ' Descarté ' + r.rejected.map(x => x.card + ' ' + x.code + ' ' + x.number).join(', ') + ' porque el nombre leído («' + (r.nameRead||'—') + '») no encaja.'
          : '';
        if(r.parsed && r.parsed.code){
          $('#man-code').value = r.parsed.code; $('#man-num').value = r.parsed.number;
          status.textContent = 'Leí ' + r.parsed.code + ' ' + r.parsed.number + ' pero no la acepto sin verificar.' + rej + ' Revisa abajo o busca por nombre. OCR: «' + raw + '»';
        } else if(r.parsed && r.parsed.number){
          $('#man-num').value = r.parsed.number;
          status.textContent = 'Leí el número ' + r.parsed.number + ' pero no el código.' + rej + ' Escríbelo abajo (ej. DLR). OCR: «' + raw + '»';
        } else {
          status.textContent = 'No leí el código.' + rej + ' Carta recta, código en la franja amarilla, sin brillo. OCR: «' + (raw || 'nada') + '»';
        }
      } else {
        const raw = r.rawTexts.join(' | ').slice(0,70);
        status.textContent = 'Buscando… pasa una carta por la guía.' +
          (r.nameRead ? ' Nombre leído: «' + r.nameRead.slice(0,40) + '».' : '') +
          (raw ? ' Abajo leí: «' + raw + '».' : '');
      }
    }catch(e){
      status.textContent = 'OCR no disponible: ' + e.message + '. Reintentando en el siguiente ciclo; fallback manual abajo.';
      await new Promise(r => setTimeout(r, 3000)); // no martillear si el OCR no arranca
    } finally{ busy = false; }
  }
  async function loop(gen){
    while(alive(gen) && loopOn && !paused){
      ballState('searching');
      if(camStream) startWobble();
      await attempt(false, gen);
      if(!alive(gen) || !loopOn || paused) break;
      // deja sonar la captura/medalla entera antes de volver a balancear
      const wait = 60;
      await new Promise(r => setTimeout(r, wait));
    }
    stopWobble();
  }
  function startLoop(){
    if(paused) return;
    loopOn = true;
    $('#scan-auto').textContent = 'Pausar auto';
    loop(++loopGen);
  }
  function stopLoop(){
    loopOn = false; loopGen++;
    stopWobble(); ballState('idle');
    const b = $('#scan-auto'); if(b) b.textContent = 'Auto';
  }
  async function resumeScanner(){
    paused = false;
    try{
      ac(); loadCustomAudio();
      if(!camStream) await startCamera(video);
      if(paused || !video.isConnected) return; // pausado/navegado durante el arranque
      status.textContent = 'Escaneo continuo: pasa cartas por la guía.';
      startLoop();
    }catch(e){
      if(video.isConnected && !paused){
        status.textContent = 'Sin cámara (' + e.message + '). Usa el fallback manual: funciona igual de bien para registrar.';
        ballState('idle');
      }
    }
  }
  $('#scan-shot').addEventListener('click', async () => {
    try{ ac(); }catch(e){}
    if(!camStream){ await resumeScanner(); }
    attempt(true, loopGen);
  });
  $('#scan-auto').addEventListener('click', () => { if(loopOn && !paused) stopLoop(); else resumeScanner(); });
  let torchOn = false;
  $('#scan-torch').addEventListener('click', async () => {
    const track = camStream && camStream.getVideoTracks()[0];
    const btn = $('#scan-torch');
    if(!track){ toast('Primero enciende la cámara'); return; }
    const caps = track.getCapabilities ? track.getCapabilities() : {};
    if(!caps.torch){ toast('Este móvil no deja encender la linterna desde el navegador'); return; }
    try{
      torchOn = !torchOn;
      await track.applyConstraints({advanced:[{torch:torchOn}]});
      btn.classList.toggle('on', torchOn);
      btn.setAttribute('aria-pressed', String(torchOn));
      if(torchOn) toast('Linterna encendida: si la funda refleja, inclina un poco la carta');
    }catch(e){ torchOn = false; toast('La linterna no respondió: ' + e.message); }
  });
  await resumeScanner();
  $('#scan-byok').addEventListener('click', async () => {
    const status = $('#scan-status');
    if(!S.settings.byokKey){ status.textContent = 'Configura tu API key en Más → Ajustes. La clave se guarda solo en tu móvil.'; return; }
    status.textContent = 'Preguntando a tu modelo de visión…';
    try{
      const card = await byokIdentify(video);
      if(card){ await handleCard(card); status.textContent = 'Identificada con tu clave.'; }
      else status.textContent = 'El modelo no la identificó con seguridad. Fallback manual.';
    }catch(e){ status.textContent = 'BYOK falló: ' + e.message; }
  });
  $('#man-go').addEventListener('click', async () => {
    const code = $('#man-code').value.trim().toUpperCase(), num = $('#man-num').value.trim().padStart(3,'0');
    if(!code || !num) return toast('Código y número, por favor');
    const card = await resolveCode(code, num).catch(()=>null);
    if(card) handleCard(card); else toast('No encontrada: ' + code + ' ' + num);
  });
  let deb;
  $('#man-name').addEventListener('input', e => {
    clearTimeout(deb);
    deb = setTimeout(async () => {
      const q = e.target.value.trim(); if(q.length<2) return;
      const list = await searchCards(q).catch(()=>[]);
      $('#man-res').innerHTML = list.slice(0,30).map(c=>cardTile(c)).join('');
      $$('#man-res [data-card]').forEach(el => el.addEventListener('click', async () => {
        handleCard(await getCard(el.dataset.card));
      }));
    }, 350);
  });
  $('#close-opening').addEventListener('click', () => {
    const items = scanSession.items;
    const cost = Number($('#op-cost').value) || scanSession.cost || 0;
    const label = $('#op-label').value || 'Apertura';
    const newForGoals = items.filter(i => !i.wasOwned && i.inGoal).length;
    const newCards = items.filter(i => !i.wasOwned).length;
    const sellable = items.filter(i => i.wasOwned).reduce((a,i)=>a+(i.price||0),0);
    const net = cost - sellable;
    S.openings.push({id:uid(), date:today(), label, cost, cardIds:items.map(i=>i.cardId), newForGoals, sellableValue:sellable});
    if(cost > 0) S.purchases.push({id:uid(), date:today(), kind:'sellado', label, cost});
    save();
    openSheet(`<div class="sheet-head"><span class="dymo amber">Factura de realidad</span>
      <button class="btn ghost small" id="sc">Cerrar</button></div>
      <div class="ticket ${net>cost?'over':''}">
        <div class="line"><span>${esc(label)}</span><span>${today()}</span></div><hr>
        <div class="line"><span>Coste pagado</span><span>${eur(cost)}</span></div>
        <div class="line"><span>Cartas escaneadas</span><span>${items.length}</span></div>
        <div class="line"><span>Nuevas para tu colección</span><span>${newCards}</span></div>
        <div class="line"><span>Nuevas para objetivos</span><span>${newForGoals}</span></div>
        <div class="line"><span>Valor vendible de repetidas</span><span>${eur(sellable)}</span></div>
        <div class="line"><span>Guardadas en su destino</span><span>${items.filter(i=>i.filed).length}/${items.length}</span></div>
        ${items.some(i=>!i.filed) ? `<div class="line"><span>Pendientes de guardar</span><span>${items.filter(i=>!i.filed).map(i=>esc(i.name)+' → '+esc(i.destLabel||'')).join(', ')}</span></div>` : ''}<hr>
        <div class="line total"><span>Coste neto de la diversión</span><span>${eur(net)}</span></div>
        <p class="tiny">No es «has perdido X»: es lo que te costó avanzar en tus objetivos descontando lo que puedes vender.</p>
      </div>`);
    $('#sc').addEventListener('click', closeSheet);
    scanSession = {items:[], openingId:null, label:'', cost:0};
  });
}
/* BYOK: visión solo bajo demanda, con la clave del usuario */
async function byokIdentify(videoEl){
  const canvas = document.createElement('canvas');
  canvas.width = 768; canvas.height = Math.round(768 * videoEl.videoHeight / videoEl.videoWidth);
  canvas.getContext('2d').drawImage(videoEl, 0, 0, canvas.width, canvas.height);
  const b64 = canvas.toDataURL('image/jpeg', .82).split(',')[1];
  const prompt = 'Identifica esta carta de Pokémon TCG. Responde SOLO JSON: {"code":"DLR","number":"141","name":"..."} con el código de expansión y número impresos abajo. Si no se lee, {"code":null}.';
  const provider = S.settings.byokProvider, key = S.settings.byokKey;
  let text = '';
  if(provider === 'gemini'){
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(key), {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:'image/jpeg',data:b64}}]}]})});
    if(!r.ok) throw new Error('Gemini ' + r.status);
    const d = await r.json();
    text = d.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '';
  } else if(provider === 'openai' || provider === 'openrouter'){
    const url = provider==='openai' ? 'https://api.openai.com/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
    const model = provider==='openai' ? 'gpt-4o-mini' : 'google/gemini-2.0-flash-001';
    const r = await fetch(url, {method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer ' + key},
      body: JSON.stringify({model, messages:[{role:'user', content:[
        {type:'text', text:prompt},
        {type:'image_url', image_url:{url:'data:image/jpeg;base64,' + b64}}]}]})});
    if(!r.ok) throw new Error(provider + ' ' + r.status);
    const d = await r.json();
    text = d.choices?.[0]?.message?.content || '';
  } else if(provider === 'claude'){
    const r = await fetch('https://api.anthropic.com/v1/messages', {method:'POST',
      headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body: JSON.stringify({model:'claude-3-5-haiku-latest', max_tokens:200, messages:[{role:'user', content:[
        {type:'image', source:{type:'base64', media_type:'image/jpeg', data:b64}},
        {type:'text', text:prompt}]}]})});
    if(!r.ok) throw new Error('Claude ' + r.status);
    const d = await r.json();
    text = (d.content||[]).map(c=>c.text||'').join('');
  }
  const m = text.match(/\{[^}]*\}/);
  if(!m) return null;
  const parsed = JSON.parse(m[0]);
  if(parsed.code && parsed.number) return resolveCode(String(parsed.code).toUpperCase(), String(parsed.number).padStart(3,'0'));
  if(parsed.name){
    const list = await searchCards(parsed.name);
    if(list.length) return getCard(list[0].id);
  }
  return null;
}

/* ---------- LUPA DE CENTRADO ---------- */
async function viewLoupe(params={}){
  view.innerHTML = `<span class="dymo">Inspección honesta</span><h1>Lupa de centrado</h1>
    <p class="small muted">Mide el centrado y te da un <b>techo máximo teórico</b>. No promete ningún grado: la cámara no ve micro-rayaduras ni dents.</p>
    <div class="loupe-stage" id="loupe-stage">
      <video id="loupe-video" playsinline muted></video>
      <div class="guide-line v" id="g-l" style="left:12%"></div>
      <div class="guide-line v" id="g-r" style="left:88%"></div>
      <div class="guide-line v" id="g-il" style="left:20%"></div>
      <div class="guide-line v" id="g-ir" style="left:80%"></div>
      <div class="guide-line h" id="g-t" style="top:8%"></div>
      <div class="guide-line h" id="g-b" style="top:92%"></div>
      <div class="guide-line h" id="g-it" style="top:16%"></div>
      <div class="guide-line h" id="g-ib" style="top:84%"></div>
    </div>
    <p class="tiny muted">Arrastra las guías: exteriores al borde de la carta, interiores al borde del marco impreso. Fondo oscuro mate para ver esquinas.</p>
    <div class="obj" id="loupe-result"></div>
    <h2>Checklist con luz oblicua</h2>
    <p class="small muted">Inclina la carta unos 30° bajo una luz y responde sin autoengañarte:</p>
    <div class="checkrow"><input type="checkbox" id="chk-print"><label for="chk-print" style="margin:0">Veo líneas de impresión al cruzar la luz</label></div>
    <div class="checkrow"><input type="checkbox" id="chk-white"><label for="chk-white" style="margin:0">Puntos blancos en esquinas traseras (whitening)</label></div>
    <div class="checkrow"><input type="checkbox" id="chk-dent"><label for="chk-dent" style="margin:0">Dents, marcas de uña o abolladuras</label></div>
    <div class="checkrow"><input type="checkbox" id="chk-scratch"><label for="chk-scratch" style="margin:0">Rayaduras visibles en el holo</label></div>
    <button class="btn" id="loupe-calc" style="width:100%;margin-top:14px">Calcular techo teórico</button>
    <div id="loupe-verdict" style="margin-top:12px"></div>${FOOTER}`;
  try{ await startCamera($('#loupe-video')); }
  catch(e){ $('#loupe-result').innerHTML = '<span class="muted small">Sin cámara: puedes ajustar guías sobre la guía vacía, pero la medición real necesita foto de tu carta.</span>'; }
  const stage = $('#loupe-stage');
  const pos = {l:12, r:88, il:20, ir:80, t:8, b:92, it:16, ib:84};
  function draw(){
    $('#g-l').style.left = pos.l+'%'; $('#g-r').style.left = pos.r+'%';
    $('#g-il').style.left = pos.il+'%'; $('#g-ir').style.left = pos.ir+'%';
    $('#g-t').style.top = pos.t+'%'; $('#g-b').style.top = pos.b+'%';
    $('#g-it').style.top = pos.it+'%'; $('#g-ib').style.top = pos.ib+'%';
    const left = pos.il-pos.l, right = pos.r-pos.ir, top = pos.it-pos.t, bottom = pos.b-pos.ib;
    const lr = left+right>0 ? Math.round(left/(left+right)*100) : 50;
    const tb = top+bottom>0 ? Math.round(top/(top+bottom)*100) : 50;
    $('#loupe-result').innerHTML = `<span class="dymo amber">Centrado medido</span>
      <p style="margin:8px 0 0">Izq/Der <b>${lr}/${100-lr}</b> · Arr/Abj <b>${tb}/${100-tb}</b></p>
      <p class="small muted" style="margin:4px 0 0">Referencia: PSA 10 admite hasta 60/40 frontal; CGC 10 pide ~55/45 o mejor.</p>`;
    return {lr, tb};
  }
  draw();
  const drag = (id, key, axis) => {
    const el = $(id);
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      const move = ev => {
        const r = stage.getBoundingClientRect();
        pos[key] = Math.min(99, Math.max(1, axis==='x' ? (ev.clientX-r.left)/r.width*100 : (ev.clientY-r.top)/r.height*100));
        draw();
      };
      const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
    });
  };
  drag('#g-l','l','x'); drag('#g-r','r','x'); drag('#g-il','il','x'); drag('#g-ir','ir','x');
  drag('#g-t','t','y'); drag('#g-b','b','y'); drag('#g-it','it','y'); drag('#g-ib','ib','y');
  $('#loupe-calc').addEventListener('click', () => {
    const {lr, tb} = draw();
    const worst = Math.max(lr, 100-lr, tb, 100-tb);
    let ceiling = 10, notes = [];
    if(worst > 70){ ceiling = 8; notes.push('Centrado muy desviado: descarta notas altas.'); }
    else if(worst > 60){ ceiling = 9; notes.push('Centrado fuera del 60/40: techo en 9.'); }
    else if(worst > 55){ notes.push('Centrado apto para PSA 10 (60/40), justo para CGC 10.'); }
    else notes.push('Centrado excelente sobre el papel.');
    if($('#chk-dent').checked){ ceiling = Math.min(ceiling, 6); notes.push('Un dent baja una carta perfecta a ~6 en PSA. No la envíes buscando un 10.'); }
    if($('#chk-print').checked){ ceiling = Math.min(ceiling, 9); notes.push('Print lines visibles: techo en 9.'); }
    if($('#chk-white').checked){ ceiling = Math.min(ceiling, 9); notes.push('Whitening en esquinas: techo en 9, según cantidad.'); }
    if($('#chk-scratch').checked){ ceiling = Math.min(ceiling, 8); notes.push('Rayaduras en holo: techo en 8.'); }
    $('#loupe-verdict').innerHTML = `<div class="ticket"><div class="line total"><span>Techo máximo teórico</span><span>~${ceiling}</span></div>
      ${notes.map(n=>`<div class="line"><span>${esc(n)}</span></div>`).join('')}
      <hr><p class="tiny">Esto no es un grado ni una promesa: es el máximo al que aspiraría si todo lo que la cámara no ve estuviera perfecto. Gradear desde España cuesta unos 22–28 € por carta vía intermediario y tarda meses; en español, solo compensa con raw alto o valor sentimental.</p></div>`;
  });
}

/* ---------- PRESUPUESTO ---------- */
function periodStart(period, d=new Date()){
  const y = d.getFullYear(), m = d.getMonth();
  if(period==='monthly') return new Date(y, m, 1);
  if(period==='quarterly') return new Date(y, Math.floor(m/3)*3, 1);
  if(period==='semiannual') return new Date(y, m<6?0:6, 1);
  return new Date(y, 0, 1);
}
function spendInPeriod(period){
  const start = periodStart(period);
  return S.purchases.filter(p => new Date(p.date) >= start).reduce((a,p)=>a+Number(p.cost||0),0);
}
async function viewBudget(){
  const periods = [['monthly','Mensual'],['quarterly','Trimestral'],['semiannual','Semestral'],['annual','Anual']];
  view.innerHTML = `<span class="dymo">Tickets y topes</span><h1>Presupuesto sano</h1>
    ${periods.map(([key,label]) => {
      const spent = spendInPeriod(key), cap = S.budgets[key]||0;
      return `<div class="ticket ${cap && spent>cap?'over':''}" style="margin-bottom:12px">
        <div class="line"><span>${label.toUpperCase()}</span><span>${eur(spent)} / ${cap?eur(cap):'sin tope'}</span></div>
        ${cap?`<div class="bar ${spent>cap?'over':''}" style="margin:6px 0"><i style="width:${Math.min(100,spent/cap*100)}%"></i></div>
        <div class="line"><span>${spent>cap?'TE HAS PASADO':'Te quedan'}</span><span>${eur(Math.abs(cap-spent))}</span></div>`:''}
      </div>`;
    }).join('')}
    <div class="obj"><h3 style="margin-top:0">Topes (€, 0 = sin tope)</h3>
      <div class="grid2">${periods.map(([key,label])=>`<div><label>${label}</label>
        <input type="number" min="0" step="1" id="cap-${key}" value="${S.budgets[key]||0}"></div>`).join('')}</div>
      <button class="btn ghost small" id="cap-save" style="margin-top:10px">Guardar topes</button></div>
    <h2>Registrar compra</h2>
    <div class="obj">
      <div class="seg" id="buy-kind"><button data-k="sellado" class="on">Producto sellado</button><button data-k="suelta">Carta suelta</button></div>
      <label>Qué compraste</label><input id="buy-label" placeholder="ETB Dominio Delta, Charizard suelto…">
      <div class="grid2"><div><label>Coste €</label><input id="buy-cost" type="number" step="0.01" min="0"></div>
      <div><label>Fecha</label><input id="buy-date" type="date" value="${today()}"></div></div>
      <div id="buy-warn"></div>
      <button class="btn" id="buy-save" style="width:100%;margin-top:12px">Apuntar compra</button>
    </div>
    <h2>Historial</h2>
    <div class="list">${[...S.purchases].reverse().slice(0,40).map(p=>`
      <div class="list-item"><span class="grow"><b>${esc(p.label)}</b><br><span class="muted small">${esc(p.date)} · ${esc(p.kind)}</span></span>
      <b>${eur(p.cost)}</b><button class="btn ghost small" data-delbuy="${esc(p.id)}">×</button></div>`).join('') || '<p class="muted">Sin compras registradas.</p>'}</div>
    <h2>Aperturas</h2>
    <div class="list">${[...S.openings].reverse().map(o=>`
      <div class="ticket" style="margin-bottom:10px"><div class="line"><span>${esc(o.label)}</span><span>${esc(o.date)}</span></div>
      <div class="line"><span>Coste / vendible repetidas</span><span>${eur(o.cost)} / ${eur(o.sellableValue)}</span></div>
      <div class="line total"><span>Coste neto</span><span>${eur(o.cost-o.sellableValue)}</span></div>
      <div class="line"><span>Nuevas para objetivos</span><span>${o.newForGoals}</span></div></div>`).join('') || '<p class="muted">Aún sin aperturas cerradas desde el escáner.</p>'}</div>
    ${FOOTER}`;
  $('#cap-save').addEventListener('click', () => {
    for(const [key] of periods) S.budgets[key] = Number($('#cap-'+key).value)||0;
    save(); toast('Topes guardados'); go('budget');
  });
  let kind = 'sellado';
  $$('#buy-kind button').forEach(b => b.addEventListener('click', () => {
    $$('#buy-kind button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); kind = b.dataset.k;
  }));
  const warn = () => {
    const cost = Number($('#buy-cost').value)||0;
    const over = periods.filter(([key]) => S.budgets[key] && spendInPeriod(key)+cost > S.budgets[key]);
    $('#buy-warn').innerHTML = over.length
      ? `<div class="sticky" style="margin-top:10px"><strong>Freno</strong>Con esta compra te pasas del tope ${over.map(([,l])=>l.toLowerCase()).join(', ')}. Tú decides, pero que conste.</div>` : '';
  };
  $('#buy-cost').addEventListener('input', warn);
  $('#buy-save').addEventListener('click', () => {
    const label = $('#buy-label').value.trim(), cost = Number($('#buy-cost').value)||0;
    if(!label || cost<=0) return toast('Nombre y coste, por favor');
    S.purchases.push({id:uid(), date:$('#buy-date').value||today(), kind, label, cost});
    save(); toast('Compra apuntada'); go('budget');
  });
  $$('[data-delbuy]', view).forEach(b => b.addEventListener('click', () => {
    S.purchases = S.purchases.filter(p=>p.id!==b.dataset.delbuy); save(); go('budget');
  }));
}

/* ---------- MESA DE INTERCAMBIO ---------- */
let trade = {give:[], receive:[]};
async function viewTrade(){
  const sum = side => side.reduce((a,i)=>a+(priceOf(i.cardId)||0),0);
  const g = sum(trade.give), r = sum(trade.receive);
  const diff = r - g;
  const balanced = Math.max(g,r)===0 || Math.abs(diff) <= Math.max(g,r)*0.10;
  const col = (side, title) => `<div><span class="dymo ${side==='give'?'red':'green'}">${title}</span>
    <div class="list" style="margin-top:10px">${trade[side].map((i,idx)=>{
      const card = cache['/cards/'+i.cardId] ? cache['/cards/'+i.cardId].d : {name:i.cardId};
      return `<div class="list-item">${card.image?`<img src="${imgUrl(card)}">`:''}<span class="grow small"><b>${esc(card.name)}</b><br>
        <span class="muted">~${eur(priceOf(i.cardId))}</span></span>
        <button class="btn ghost small" data-rm="${side}:${idx}">×</button></div>`;
    }).join('') || '<p class="muted small">Vacío</p>'}</div>
    <button class="btn ghost small" data-add="${side}" style="width:100%;margin-top:8px">Añadir carta</button></div>`;
  view.innerHTML = `<span class="dymo">Feria / intercambio</span><h1>Mesa de intercambio</h1>
    <div class="balance ${balanced?'':'bad'}">DOY ${eur(g)} · RECIBO ${eur(r)}<br>
      <span class="small">${balanced?'Trato equilibrado (±10%)':'Desequilibrio de ' + eur(Math.abs(diff)) + (diff>0?' a tu favor':' en tu contra')}</span></div>
    <div class="trade-cols" style="margin-top:14px">${col('give','Lo que doy')}${col('receive','Lo que recibo')}</div>
    <button class="btn" id="close-trade" style="width:100%;margin-top:16px" ${trade.give.length||trade.receive.length?'':'disabled'}>Cerrar trato y actualizar colección</button>
    <p class="tiny muted">Precios de referencia EU. Al cerrar: salen tus cartas de la carpeta de cambios y entran las nuevas a la bandeja de entrada.</p>${FOOTER}`;
  $$('[data-add]', view).forEach(b => b.addEventListener('click', () => {
    const side = b.dataset.add;
    pickCardSheet(async card => { trade[side].push({cardId:card.id}); closeSheet(); go('trade'); });
  }));
  $$('[data-rm]', view).forEach(b => b.addEventListener('click', () => {
    const [side, idx] = b.dataset.rm.split(':'); trade[side].splice(Number(idx),1); go('trade');
  }));
  $('#close-trade').addEventListener('click', () => {
    for(const i of trade.give){
      const copy = S.copies.find(c => c.cardId===i.cardId && c.locationId==='loc-cambios') || S.copies.find(c=>c.cardId===i.cardId);
      if(copy){ copy.qty--; if(copy.qty<=0) S.copies = S.copies.filter(c=>c.id!==copy.id); }
    }
    for(const i of trade.receive) addCopy(i.cardId, {source:'intercambio', treatment:'binder-sleeve'});
    trade = {give:[], receive:[]};
    save(); playTriage('hit'); toast('Trato cerrado. Colección actualizada.'); go('home');
  });
}

/* ---------- KPIs / boletín / trackers ---------- */
async function viewKpis(){
  const {total, priced, unpriced} = collectionValue();
  const snaps = S.snapshots;
  const last = snaps[snaps.length-1], prev = snaps[snaps.length-2];
  view.innerHTML = `<span class="dymo">Boletín dominical</span><h1>Valor y movimientos</h1>
    <div class="obj"><span class="dymo amber">Valor de referencia</span>
      <div class="kpi-num">~${eur(total)}</div>
      <p class="small muted">${priced} cartas con precio · ${unpriced} sin precio. Referencia EU, no es dinero en mano.</p>
      ${last&&prev?`<p>Semana: <b class="${last.total-prev.total>=0?'up':'down'}">${last.total-prev.total>=0?'+':''}${eur(last.total-prev.total)}</b></p>`:''}
      <button class="btn ghost small" id="refresh-prices">Refrescar precios ahora</button></div>
    <h2>Mayores movimientos (último snapshot)</h2>
    <div class="list">${last && last.topMovers && last.topMovers.length ? last.topMovers.map(m=>{
      const card = cache['/cards/'+m.cardId] ? cache['/cards/'+m.cardId].d : {name:m.cardId};
      return `<button class="list-item" data-card="${esc(m.cardId)}"><span class="grow"><b>${esc(card.name)}</b></span>
        <span class="${m.to>=m.from?'up':'down'}">${eur(m.from)} → ${eur(m.to)}</span></button>`;
    }).join('') : '<p class="muted small">Sin movimientos registrados todavía. El snapshot semanal se guarda solo.</p>'}</div>
    <h2>Historial semanal</h2>
    <div class="list">${[...snaps].reverse().map(s=>`<div class="list-item"><span class="grow">${esc(s.date)}</span><b>~${eur(s.total)}</b></div>`).join('') || '<p class="muted small">Primer snapshot al abrir con cartas.</p>'}</div>
    <h2>Seguimiento de valor</h2>
    <p class="small muted">${S.trackers.length} en seguimiento (cartas y sellado). Se comprueba al abrir la app.</p>
    <button class="btn ghost" data-go="track" style="width:100%">Abrir seguimiento</button>
    <h2>Lista de compra</h2>
    <div class="list">${S.wishlist.map((w,i)=>{
      const card = cache['/cards/'+w.cardId] ? cache['/cards/'+w.cardId].d : {name:w.cardId};
      const p = priceOf(w.cardId);
      return `<div class="list-item"><span class="grow"><b>${esc(card.name)}</b><br>
        <span class="muted small">máx. ${eur(w.maxPrice)} · ahora ${p!=null?'~'+eur(p):'—'}</span></span>
        <button class="btn ghost small" data-delwish="${i}">×</button></div>`;
    }).join('') || '<p class="muted small">Vacía.</p>'}</div>${FOOTER}`;
  bindCardTiles(view);
  $('#refresh-prices').addEventListener('click', async ev => {
    ev.target.disabled = true; ev.target.textContent = 'Refrescando…';
    await refreshOwnedPrices(); S.meta.lastPriceCheck = Date.now(); save(); go('kpis');
  });
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $$('[data-delwish]', view).forEach(b => b.addEventListener('click', () => {
    S.wishlist.splice(Number(b.dataset.delwish),1); save(); go('kpis');
  }));
}

/* ---------- MÁS / AJUSTES / DATOS / DRIVE ---------- */
async function viewMore(){
  view.innerHTML = `<span class="dymo">La mesa, por detrás</span><h1>Más</h1>
    <div class="list">
      <button class="list-item" data-go="track"><span class="grow"><b>Seguimiento de valor</b><br><span class="muted small">Cartas y producto sellado, con historial y avisos</span></span>›</button>
      <button class="list-item" data-go="upcoming"><span class="grow"><b>Lo que viene</b><br><span class="muted small">Próximas expansiones y productos, con cuenta atrás</span></span>›</button>
      <button class="list-item" data-go="ratings"><span class="grow"><b>Qué merece la pena</b><br><span class="muted small">Sello A–D por formato: display y bundle sí, latas no</span></span>›</button>
      <button class="list-item" data-go="kpis"><span class="grow"><b>Boletín y KPIs</b><br><span class="muted small">Valor, movimientos, trackers, lista de compra</span></span>›</button>
      <button class="list-item" data-go="trade"><span class="grow"><b>Mesa de intercambio</b><br><span class="muted small">Balanza de precios para ferias y amigos</span></span>›</button>
      <button class="list-item" data-go="loupe"><span class="grow"><b>Lupa de centrado</b><br><span class="muted small">Inspección honesta, techo teórico</span></span>›</button>
      <button class="list-item" data-go="tray"><span class="grow"><b>Bandeja de entrada</b><br><span class="muted small">Cartas sin archivar</span></span>›</button>
    </div>
    <h2>Ajustes</h2>
    <div class="obj">
      <label>Idioma por defecto de tus cartas</label>
      <select id="set-lang">${['es','en','ja','fr','de','it','pt'].map(l=>`<option value="${l}" ${l===S.settings.lang?'selected':''}>${l.toUpperCase()}</option>`).join('')}</select>
      <div class="checkrow"><input type="checkbox" id="set-sound" ${S.settings.sound?'checked':''}>
        <label for="set-sound" style="margin:0">Sonidos y vibración</label></div>
      <h3>Sonidos propios del escáner</h3>
      <p class="tiny muted">La app trae sus sonidos. Si subes tu mp3/wav vive solo en este móvil (IndexedDB): nunca se sube ni se distribuye con la app. Ranura vacía: suena el de la app.</p>
      ${[['wobble','Balanceo','mientras busca'],['penny','Captura · hit penny sleeve','solo hits de funda'],['toploader','Hit toploader o superior','toploader, gradear…']].map(([key,label,sub]) => `
      <div class="row wrap" style="margin-top:8px">
        <span class="grow"><b class="small">${label}</b><br><span class="muted tiny">${sub} · </span><span class="muted tiny" id="audio-${key}-state">…</span></span>
        <label class="btn ghost small" style="margin:0">Subir<input type="file" id="audio-${key}" accept="audio/*" hidden></label>
        <button class="btn ghost small" id="audio-${key}-test">Probar</button>
        <button class="btn ghost small" id="audio-${key}-clear">Quitar</button>
      </div>`).join('')}
      <h3>IA con tu clave (BYOK, solo si la pides)</h3>
      <label>Proveedor</label><select id="byok-provider">
        ${[['gemini','Gemini'],['openai','OpenAI'],['claude','Claude'],['openrouter','OpenRouter']].map(([v,l])=>`<option value="${v}" ${v===S.settings.byokProvider?'selected':''}>${l}</option>`).join('')}</select>
      <label>Tu API key (se guarda solo en este móvil, nunca sale salvo a tu proveedor)</label>
      <input id="byok-key" type="password" placeholder="Pega tu clave" value="${esc(S.settings.byokKey)}" autocomplete="off">
      <button class="btn ghost small" id="settings-save" style="margin-top:10px">Guardar ajustes</button>
    </div>
    <h2>Tus datos</h2>
    <div class="obj">
      <p class="small muted">Offline-first: todo vive en este móvil. Exporta cuando quieras; nadie te secuestra la colección.</p>
      <div class="row wrap">
        <button class="btn ghost small" id="exp-json">Exportar JSON</button>
        <button class="btn ghost small" id="exp-csv">Exportar CSV</button>
        <label class="btn ghost small" style="margin:0">Importar JSON<input type="file" id="imp-json" accept="application/json" hidden></label>
      </div>
      <h3>Google Drive (tu nube)</h3>
      <p class="small muted">${S.settings.driveClientId
        ? 'Client ID configurado. La copia va a la carpeta oculta de la app en tu Drive.'
        : 'Sin Client ID de Google: la app funciona 100% local. Para sincronizar, crea un OAuth Client ID web en Google Cloud (Drive API, scope drive.appdata) y pégalo aquí.'}</p>
      <label>OAuth Client ID</label>
      <input id="drive-client" placeholder="xxxx.apps.googleusercontent.com" value="${esc(S.settings.driveClientId)}">
      <div class="row wrap" style="margin-top:10px">
        <button class="btn ghost small" id="drive-save-client">Guardar Client ID</button>
        <button class="btn small" id="drive-up" ${S.settings.driveClientId?'':'disabled'}>Subir copia a Drive</button>
        <button class="btn ghost small" id="drive-down" ${S.settings.driveClientId?'':'disabled'}>Bajar copia de Drive</button>
      </div>
      <p class="tiny muted" id="drive-status">${S.meta.dirty && S.settings.driveClientId ? 'Copia pendiente de subir.' : ''}</p>
    </div>${FOOTER}`;
  $$('[data-go]', view).forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  // Ranuras de sonido propio: subir/reemplazar, probar, quitar.
  const audioState = key => {
    const el = $('#audio-' + key + '-state'); if(!el) return;
    el.textContent = customAudio[key] ? 'archivo propio activo' : 'sonido de la app';
  };
  loadCustomAudio().then(() => ['wobble','penny','toploader'].forEach(audioState)).catch(()=>{});
  for(const key of ['wobble','penny','toploader']){
    $('#audio-' + key).addEventListener('change', async e => {
      const file = e.target.files[0]; if(!file) return;
      try{
        ac(); await setCustomAudio(key, file); audioState(key);
        toast('Sonido propio guardado solo en tu móvil');
        $('#audio-' + key + '-test').click();
      }catch(err){ toast('No pude guardar ese audio: ' + err.message); }
      e.target.value = '';
    });
    $('#audio-' + key + '-test').addEventListener('click', async () => {
      if(!$('#set-sound').checked){ toast('Activa «Sonidos y vibración» para probarlo'); return; }
      try{
        ac(); await loadCustomAudio(); await loadDefaultAudio();
        if(key === 'wobble'){
          const buf = customAudio.wobble || defaultAudio.wobble;
          if(!buf){ toast('El sonido de la app aún no cargó'); return; }
          stopWobble(); unsilenceAudio();
          const src = playBuffer(buf, {gain: customAudio.wobble ? .5 : .35, loop:true});
          setTimeout(() => { try{ src.stop(); }catch(e){} }, 3000);
        } else { const prev = S.settings.sound; S.settings.sound = true; playCapture(key); S.settings.sound = prev; }
      }catch(err){ toast('No pude reproducirlo: ' + err.message); }
    });
    $('#audio-' + key + '-clear').addEventListener('click', async () => {
      await clearCustomAudio(key).catch(()=>{});
      audioState(key);
      toast('Vuelta al sonido de la app');
    });
  }
  $('#settings-save').addEventListener('click', () => {
    S.settings.lang = $('#set-lang').value;
    S.settings.sound = $('#set-sound').checked;
    S.settings.byokProvider = $('#byok-provider').value;
    S.settings.byokKey = $('#byok-key').value.trim();
    save(); toast('Ajustes guardados');
  });
  $('#exp-json').addEventListener('click', () => download('mesa-coleccion.json', JSON.stringify(S, null, 2), 'application/json'));
  $('#exp-csv').addEventListener('click', async () => {
    const rows = [['cardId','nombre','expansion','numero','cantidad','idioma','variante','estado','ubicacion','pagina','hueco','tratamiento','precio_ref_eur']];
    for(const c of S.copies){
      const card = cache['/cards/'+c.cardId] ? cache['/cards/'+c.cardId].d : {};
      const loc = S.locations.find(l=>l.id===c.locationId);
      rows.push([c.cardId, card.name||'', card.set?card.set.name:'', card.localId||'', c.qty, c.lang, c.variant, c.condition,
        loc?loc.name:'bandeja', c.page||'', c.slot||'', c.treatment||'', priceOf(c.cardId,c.variant) ?? '']);
    }
    download('mesa-coleccion.csv', rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n'), 'text/csv');
  });
  $('#imp-json').addEventListener('change', async e => {
    const file = e.target.files[0]; if(!file) return;
    try{
      const data = JSON.parse(await file.text());
      if(!data.copies) throw new Error('Formato no reconocido');
      S = Object.assign(defaultState(), data); save(); toast('Copia importada'); go('home');
    }catch(err){ toast('Importación fallida: ' + err.message); }
  });
  $('#drive-save-client').addEventListener('click', () => {
    S.settings.driveClientId = $('#drive-client').value.trim(); save(); renderSyncPill(); go('more');
  });
  $('#drive-up').addEventListener('click', () => driveSync('up'));
  $('#drive-down').addEventListener('click', () => driveSync('down'));
}
function download(name, content, type){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], {type}));
  a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}
/* Drive appDataFolder con Google Identity Services (token 1 h, offline-first) */
let driveToken = null;
function driveAuth(){
  return new Promise((resolve, reject) => {
    if(driveToken) return resolve(driveToken);
    if(!window.google || !google.accounts) return reject(new Error('Google Identity aún cargando o sin conexión'));
    const client = google.accounts.oauth2.initTokenClient({
      client_id: S.settings.driveClientId,
      scope: 'https://www.googleapis.com/auth/drive.appdata',
      callback: resp => {
        if(resp.error) reject(new Error(resp.error));
        else { driveToken = resp.access_token; setTimeout(()=>driveToken=null, 55*60*1000); resolve(driveToken); }
      },
    });
    client.requestAccessToken();
  });
}
async function driveSync(dir){
  const status = $('#drive-status');
  try{
    if(status) status.textContent = 'Conectando con tu Drive…';
    const token = await driveAuth();
    const headers = {Authorization:'Bearer ' + token};
    const listRes = await fetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name='triaje.json'&fields=files(id,modifiedTime)", {headers});
    if(!listRes.ok) throw new Error('Drive ' + listRes.status);
    const list = await listRes.json();
    const fileId = list.files && list.files[0] && list.files[0].id;
    if(dir === 'up'){
      const body = JSON.stringify(S);
      const meta = {name:'triaje.json', parents:['appDataFolder']};
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(meta)], {type:'application/json'}));
      form.append('file', new Blob([body], {type:'application/json'}));
      const url = fileId
        ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`
        : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      const r = await fetch(url, {method: fileId?'PATCH':'POST', headers, body:form});
      if(!r.ok) throw new Error('Subida ' + r.status);
      S.meta.dirty = false; save(); S.meta.dirty = false; localStorage.setItem(LS_KEY, JSON.stringify(S));
      renderSyncPill();
      if(status) status.textContent = 'Copia subida a tu Drive ' + new Date().toLocaleTimeString('es-ES');
      toast('Copia en tu Drive');
    } else {
      if(!fileId) throw new Error('No hay copia en Drive todavía');
      const r = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {headers});
      if(!r.ok) throw new Error('Descarga ' + r.status);
      const data = await r.json();
      if(!confirm('Esto sustituye tus datos locales por la copia de Drive. ¿Seguir?')) return;
      S = Object.assign(defaultState(), data);
      S.meta.dirty = false; localStorage.setItem(LS_KEY, JSON.stringify(S));
      renderSyncPill(); toast('Copia bajada de Drive'); go('home');
    }
  }catch(e){
    if(status) status.textContent = 'Drive: ' + e.message + '. Tus datos siguen a salvo en el móvil.';
    toast('Drive no disponible: ' + e.message);
  }
}

/* ---------- arranque ---------- */
const VIEWS = {home:viewHome, explore:viewExplore, serie:viewSerie, set:viewSet, goals:viewGoals, goal:viewGoal,
  binders:viewBinders, binder:viewBinder, tray:viewTray, scan:viewScan, loupe:viewLoupe,
  budget:viewBudget, trade:viewTrade, kpis:viewKpis, more:viewMore, track:viewTrack, upcoming:viewUpcoming, ratings:viewRatings};
renderSyncPill();
go('home');
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if(swReloaded) return; swReloaded = true; location.reload();
  });
  navigator.serviceWorker.register('sw.js')
    .then(reg => reg.update().catch(()=>{}))
    .catch(()=>{});
}
