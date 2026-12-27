// Automatisch übersetzt aus luna_realm.py – nicht von Hand ändern (werkzeug/regeln_uebersetzen.py)
import {gi,si,di,sl,eq,has,add,iadd,mul,mod,fmt,it,T,D,S,pop,sort,join,call,int,float,str,len,round,list,mkset,mkdict,sorted,enumerate,zip,range,sum,min,max,any,all,next,isinstance,getattr,setattr,hasattr,bytearray,reversed,map,delslice,bset,bound} from './py.js';
import {time,hashlib,base64,heapq,math,random,zlib} from './py.js';
let TICK,CARRY,POP_MAX,AI_POP,CROWD,TIER_MAX,MAP_N,RAID_N,RAID_TIME,OFFLINE_MAX,INF,NB,WORK,PATH_LIMIT,PATH_BUDGET,RES,RES_ORDER,NODES,GATHER,UNITS,UNIT_ORDER,ARMY,HEAL_N,BUILDERS,MONSTERS,BLDS,BLD_ORDER,FISH_TIME,FISH_CATCH,WALLS,AGES,TEAMS,SLOT_COLORS,ALLY_PIDS,N_PLAYERS,ALLY_NAMES,ALLY_CFG,DIFF,UPG_BASE,TECH_GATES,TECH_NAMES,TECH_AT,TRAINER,TECH_EFFECT,TECHS,_typ,_names,_i,_ic,_nm,_g,_base,_f,_cost,FORT_R,RESERVED,SIEGE_TIME,SIEGE_FAR,$4;
TICK = 0.05;
CARRY = 10;
POP_MAX = 999;
AI_POP = 200;
CROWD = 300;
TIER_MAX = 30;
MAP_N = 256;
RAID_N = 72;
RAID_TIME = 180;
OFFLINE_MAX = (8 * 3600);
INF = (1 << 30);
NB = [[1, 0, 10], [(-1), 0, 10], [0, 1, 10], [0, (-1), 10], [1, 1, 14], [1, (-1), 14], [(-1), 1, 14], [(-1), (-1), 14]];
WORK = ["gather", "drop", "farm", "build"];
PATH_LIMIT = 3000;
PATH_BUDGET = 2500;
RES = new D([["nahrung", ["🍖", "Nahrung"]], ["holz", ["🪵", "Holz"]], ["gold", ["💰", "Gold"]], ["kristall", ["💎", "Kristall"]]]);
RES_ORDER = ["nahrung", "holz", "gold", "kristall"];
NODES = new D([["baum", ["holz", 120, "🌲"]], ["beere", ["nahrung", 200, "🫐"]], ["gold", ["gold", 800, "🪙"]], ["kristall", ["kristall", 600, "💎"]]]);
GATHER = new D([["nahrung", 0.62], ["holz", 0.55], ["gold", 0.5], ["kristall", 0.4]]);
UNITS = new D([["kobold", mkdict(null, [["name", "Kobold"], ["icon", "🦎"], ["hp", 25], ["atk", 3], ["rng", 0.9], ["cd", 1.5], ["speed", 1.7], ["sight", 4], ["r", 0.28], ["cost", new D([["nahrung", 50]])], ["time", 10], ["age", 1], ["pop", 1], ["info", "Sammelt Rohstoffe und baut Gebäude."]])], ["welpe", mkdict(null, [["name", "Drachenwelpe"], ["icon", "🐲"], ["hp", 60], ["atk", 7], ["rng", 0.9], ["cd", 1.2], ["speed", 1.9], ["sight", 5], ["r", 0.33], ["cost", new D([["nahrung", 60], ["gold", 20]])], ["time", 12], ["age", 1], ["pop", 1], ["info", "Flinker Nahkämpfer."]])], ["speier", mkdict(null, [["name", "Feuerspeier"], ["icon", "🦖"], ["hp", 42], ["atk", 6], ["rng", 5], ["cd", 1.8], ["speed", 1.6], ["sight", 6], ["r", 0.33], ["cost", new D([["holz", 40], ["gold", 40]])], ["time", 14], ["age", 2], ["pop", 1], ["proj", true], ["info", "Spuckt Feuerbälle aus der Ferne."]])], ["gross", mkdict(null, [["name", "Großdrache"], ["icon", "🐉"], ["hp", 240], ["atk", 16], ["rng", 2.5], ["cd", 2.0], ["speed", 2.3], ["sight", 7], ["r", 0.55], ["cost", new D([["nahrung", 150], ["gold", 120], ["kristall", 60]])], ["time", 30], ["age", 3], ["pop", 3], ["fly", true], ["proj", true], ["siege", 1.5], ["info", "Fliegt über alles hinweg – stark gegen Gebäude."]])], ["elf", mkdict(null, [["name", "Elfenschützin"], ["icon", "🧝"], ["hp", 48], ["atk", 8], ["rng", 6.5], ["cd", 1.5], ["speed", 1.9], ["sight", 8], ["r", 0.3], ["cost", new D([["holz", 50], ["gold", 35]])], ["time", 14], ["age", 2], ["pop", 1], ["proj", true], ["arrow", true], ["info", "Bogenschützin: trifft aus großer Entfernung, hält aber wenig aus."]])], ["dunkelelf", mkdict(null, [["name", "Dunkelelf"], ["icon", "🥷"], ["hp", 110], ["atk", 12], ["rng", 0.9], ["cd", 1.0], ["speed", 2.1], ["sight", 6], ["r", 0.32], ["cost", new D([["nahrung", 70], ["gold", 45]])], ["time", 16], ["age", 2], ["pop", 1], ["info", "Nahkämpfer mit zwei Klingen: schnell, zäh und gefährlich."]])], ["druide", mkdict(null, [["name", "Druide"], ["icon", "🧙"], ["hp", 70], ["atk", 0], ["heal", 8], ["rng", 5], ["cd", 1.6], ["speed", 1.9], ["sight", 8], ["r", 0.3], ["cost", new D([["nahrung", 60], ["gold", 40]])], ["time", 16], ["age", 2], ["pop", 1], ["info", "Heilt bis zu 3 verletzte Wesen in der Nähe auf einmal. Folgt deiner Armee, kämpft aber nicht."]])], ["luna", mkdict(null, [["name", "Königin Luna"], ["icon", "👸"], ["hp", 420], ["atk", 13], ["rng", 4.5], ["cd", 1.3], ["speed", 2.0], ["sight", 9], ["r", 0.34], ["cost", new D([])], ["time", 1], ["age", 1], ["pop", 0], ["proj", true], ["queen", true], ["info", "Deine Königin: wirft Mondfeuer, baut und repariert. Fällt sie, ist dein Reich verloren!"]])], ["spinne", mkdict(null, [["name", "Höhlenspinne"], ["icon", "🕷️"], ["hp", 40], ["atk", 5], ["rng", 0.9], ["cd", 1.2], ["speed", 1.8], ["sight", 5], ["r", 0.3], ["age", 1], ["pop", 0], ["monster", true], ["info", "Lauert in Monsterhöhlen."]])], ["wolf", mkdict(null, [["name", "Schattenwolf"], ["icon", "🐺"], ["hp", 75], ["atk", 8], ["rng", 0.9], ["cd", 1.1], ["speed", 2.3], ["sight", 6], ["r", 0.34], ["age", 1], ["pop", 0], ["monster", true], ["info", "Schnell und bissig – jagt im Rudel."]])], ["troll", mkdict(null, [["name", "Höhlentroll"], ["icon", "👹"], ["hp", 260], ["atk", 20], ["rng", 1.1], ["cd", 2.2], ["speed", 1.3], ["sight", 5], ["r", 0.5], ["age", 1], ["pop", 0], ["monster", true], ["siege", 2.0], ["info", "Langsam, aber haut sogar Mauern kaputt."]])], ["lindwurm", mkdict(null, [["name", "Lindwurm"], ["icon", "🐍"], ["hp", 900], ["atk", 34], ["rng", 1.4], ["cd", 2.0], ["speed", 1.5], ["sight", 6], ["r", 0.7], ["age", 1], ["pop", 0], ["monster", true], ["siege", 1.5], ["info", "Der Boss tiefer Monsterhöhlen."]])]]);
UNIT_ORDER = ["kobold", "welpe", "speier", "elf", "dunkelelf", "druide", "gross"];
ARMY = ["welpe", "speier", "elf", "dunkelelf", "druide", "gross"];
HEAL_N = 3;
BUILDERS = ["kobold", "luna"];
MONSTERS = ["spinne", "wolf", "troll", "lindwurm"];
BLDS = new D([["hort", mkdict(null, [["name", "Drachennest"], ["icon", "🪺"], ["size", 3], ["hp", 1600], ["cost", new D([])], ["time", 1], ["age", 1], ["unique", true], ["drop", RES_ORDER], ["train", ["kobold"]], ["atk", 6], ["rng", 6], ["cd", 2.0], ["sight", 8], ["info", "Herz deines Reichs: bildet Kobolde aus und nimmt alle Rohstoffe an. Sein Tier bestimmt, wie weit alles andere ausgebaut werden kann."]])], ["hoehle", mkdict(null, [["name", "Wohnhöhle"], ["icon", "🛖"], ["size", 2], ["hp", 300], ["cost", new D([["holz", 30]])], ["time", 15], ["age", 1], ["sight", 3], ["info", "Platz für 5 Wesen – jedes Tier +1."]])], ["lager", mkdict(null, [["name", "Lager"], ["icon", "🛒"], ["size", 2], ["hp", 450], ["cost", new D([["holz", 100]])], ["time", 20], ["age", 1], ["drop", ["holz", "gold", "kristall"]], ["sight", 4], ["info", "Kobolde bringen Holz, Gold und Kristall hierher. Jedes Tier +2 % Ertrag."]])], ["feld", mkdict(null, [["name", "Feld"], ["icon", "🌾"], ["size", 2], ["hp", 100], ["cost", new D([["holz", 60]])], ["time", 10], ["age", 1], ["field", 300], ["sight", 2], ["info", "Wächst immer wieder nach. Höheres Tier = mehr Nahrung und schnelleres Wachsen."]])], ["brut", mkdict(null, [["name", "Brutstätte"], ["icon", "🥚"], ["size", 3], ["hp", 900], ["cost", new D([["holz", 150]])], ["time", 30], ["age", 1], ["train", ["welpe"]], ["sight", 4], ["info", "Brütet Drachenwelpen aus. Höheres Tier = stärkere Welpen."]])], ["nest", mkdict(null, [["name", "Feuergrube"], ["icon", "🌋"], ["size", 3], ["hp", 900], ["cost", new D([["holz", 150], ["gold", 50]])], ["time", 35], ["age", 2], ["train", ["speier"]], ["sight", 4], ["info", "Brütet Feuerspeier aus. Höheres Tier = stärkere Speier."]])], ["turm", mkdict(null, [["name", "Feuerturm"], ["icon", "🗼"], ["size", 2], ["hp", 700], ["cost", new D([["holz", 50], ["kristall", 80]])], ["time", 30], ["age", 2], ["atk", 9], ["rng", 7], ["cd", 1.8], ["sight", 8], ["info", "Schießt Feuer auf Feinde. Höheres Tier = mehr Feuer."]])], ["horst", mkdict(null, [["name", "Drachenhorst"], ["icon", "⛰️"], ["size", 3], ["hp", 1200], ["cost", new D([["holz", 200], ["gold", 150], ["kristall", 100]])], ["time", 45], ["age", 3], ["train", ["gross"]], ["sight", 5], ["info", "Brütet Großdrachen aus."]])], ["posten", mkdict(null, [["name", "Außenposten"], ["icon", "⛺"], ["size", 2], ["hp", 650], ["cost", new D([["holz", 200], ["gold", 50]])], ["time", 35], ["age", 1], ["drop", RES_ORDER], ["train", ["kobold"]], ["sight", 6], ["info", "Kleines Nest in der Ferne: nimmt alle Rohstoffe an und bildet Kobolde aus."]])], ["mauer", mkdict(null, [["name", "Drachenmauer"], ["icon", "🧱"], ["size", 1], ["hp", 450], ["cost", new D([["holz", 10]])], ["time", 4], ["age", 1], ["sight", 2], ["wall", true], ["info", "Hält Feinde auf. Ziehen = ganze Mauer. Ausbau verstärkt alle Mauern auf einmal."]])], ["tor", mkdict(null, [["name", "Stadttor"], ["icon", "🏰"], ["size", 1], ["hp", 600], ["cost", new D([["holz", 60], ["gold", 20]])], ["time", 8], ["age", 1], ["sight", 3], ["wall", true], ["gate", true], ["info", "Großes Tor mit Fallgitter: zieh es über 2 Felder deiner Mauer. Deine Wesen gehen durch, Feinde nicht."]])], ["elfenhain", mkdict(null, [["name", "Elfenhain"], ["icon", "🌳"], ["size", 3], ["hp", 950], ["cost", new D([["holz", 180], ["gold", 60]])], ["time", 35], ["age", 2], ["train", ["elf", "dunkelelf", "druide"]], ["sight", 5], ["info", "Bildet Elfenschützinnen (Bogen), Dunkelelfen (Nahkampf) und Druiden (Heilung) aus. Höheres Tier = stärker."]])], ["fischer", mkdict(null, [["name", "Fischerhütte"], ["icon", "🎣"], ["size", 2], ["hp", 260], ["cost", new D([["holz", 80]])], ["time", 16], ["age", 1], ["sight", 4], ["water", true], ["info", "Steht auf einem See direkt am Ufer. Der Fischer fährt von selbst hinaus und bringt laufend Nahrung – ganz ohne Kobolde."]])], ["lair", mkdict(null, [["name", "Monsterhöhle"], ["icon", "🕳️"], ["size", 2], ["hp", 420], ["cost", new D([])], ["time", 1], ["age", 1], ["sight", 3], ["lair", true], ["info", "Hier hausen Monster. Zerstöre die Höhle für Beute und Mondmünzen!"]])]]);
BLD_ORDER = ["hoehle", "lager", "feld", "fischer", "brut", "nest", "elfenhain", "turm", "horst", "posten", "mauer", "tor"];
FISH_TIME = 20.0;
FISH_CATCH = 6;
WALLS = ["mauer", "tor"];
AGES = [null, ["Ei-Zeitalter", "🥚", 1], ["Schlüpf-Zeitalter", "🐣", 3], ["Flammen-Zeitalter", "🔥", 6]];
TEAMS = [["Lunas Clan", "#3b82f6", [0.23, 0.51, 0.96]], ["Glutklauen", "#8b1d1d", [0.55, 0.11, 0.11]], ["Wildnis", "#9a8a66", [0.6, 0.54, 0.4]]];
SLOT_COLORS = [["Blau", "#3b82f6", [0.23, 0.51, 0.96]], ["Rot", "#ef4444", [0.94, 0.27, 0.27]], ["Grün", "#84cc16", [0.52, 0.8, 0.09]], ["Gelb", "#facc15", [0.98, 0.8, 0.08]], ["Türkis", "#22d3ee", [0.13, 0.83, 0.93]], ["Lila", "#c026d3", [0.75, 0.15, 0.83]], ["Orange", "#f97316", [0.98, 0.45, 0.09]], ["Grau", "#a8b0bd", [0.66, 0.69, 0.74]]];
ALLY_PIDS = list(range(3,10));
N_PLAYERS = 10;
ALLY_NAMES = ["Smaragdschwinge", "Sonnenkralle", "Frostfeder", "Nachtschuppe", "Bernsteinzahn", "Silberhorn", "Sturmflügel"];
ALLY_CFG = mkdict(null, [["name", "Verbündet"], ["workers", 8], ["first", 0], ["wave", 5], ["grow", 1], ["bonus", 1.0], ["coins", 0], ["every", 300], ["pace", 330]]);
DIFF = new D([["leicht", mkdict(null, [["name", "Leicht"], ["workers", 12], ["first", 900], ["wave", 4], ["grow", 1], ["bonus", 0.8], ["coins", 20], ["every", 480], ["pace", 420]])], ["mittel", mkdict(null, [["name", "Mittel"], ["workers", 18], ["first", 600], ["wave", 6], ["grow", 2], ["bonus", 1.0], ["coins", 40], ["every", 360], ["pace", 300]])], ["schwer", mkdict(null, [["name", "Schwer"], ["workers", 24], ["first", 420], ["wave", 8], ["grow", 3], ["bonus", 1.25], ["coins", 80], ["every", 280], ["pace", 220]])]]);
UPG_BASE = new D([["hort", new D([["nahrung", 100], ["holz", 120], ["gold", 40], ["kristall", 30]])], ["mauer", new D([["holz", 60], ["gold", 15]])]]);
TECH_GATES = [5, 10, 15, 20, 25];
TECH_NAMES = new D([["hort", [["🔥", "Glutherz"], ["📜", "Drachenschrift"], ["👑", "Schuppenkrone"], ["🌙", "Mondfeuer-Ritual"], ["🐉", "Uralter Drachenbund"]]], ["hoehle", [["🪨", "Felsbetten"], ["🕯️", "Glutlampen"], ["🛏️", "Moospolster"], ["🏘️", "Höhlenviertel"], ["🏯", "Drachenstadt"]]], ["lager", [["🧺", "Flechtkörbe"], ["🛒", "Schubkarren"], ["🐎", "Lastechsen"], ["⚖️", "Handelswaage"], ["🏦", "Schatzkammer"]]], ["feld", [["💧", "Bewässerung"], ["🌱", "Glutdünger"], ["🔁", "Fruchtwechsel"], ["🚜", "Schwerer Pflug"], ["🌾", "Dreifelderwirtschaft"]]], ["fischer", [["🪝", "Knochenhaken"], ["🕸️", "Feine Netze"], ["🛶", "Leichte Boote"], ["🐟", "Fischschwarm-Kunde"], ["🌊", "Segen der Seedrachen"]]], ["brut", [["🥚", "Warme Schalen"], ["🍖", "Kraftfutter"], ["🛡️", "Schuppenpanzer"], ["💪", "Krallentraining"], ["⚔️", "Welpen-Elite"]]], ["nest", [["🌋", "Heiße Glut"], ["🎯", "Zielspucken"], ["💥", "Feuerbälle"], ["☄️", "Lavastrahl"], ["🔥", "Flammensturm"]]], ["elfenhain", [["🏹", "Langbogen"], ["🗡️", "Zwillingsklingen"], ["🍃", "Waldläufer"], ["🌟", "Sternenpfeile"], ["🌳", "Weltenbaum"]]], ["turm", [["🔥", "Brandpfeile"], ["🧱", "Steinmantel"], ["👁️", "Wachtfeuer"], ["🌋", "Lavaschütten"], ["🗼", "Leuchtturm der Drachen"]]], ["horst", [["🪶", "Starke Schwingen"], ["🛡️", "Drachenpanzer"], ["🌪️", "Sturmflug"], ["⚡", "Donnerbrüllen"], ["🐲", "Drachenfürsten"]]], ["posten", [["⛺", "Feste Zelte"], ["🔭", "Späher"], ["🏕️", "Grenzlager"], ["🚩", "Banner des Clans"], ["🏰", "Grenzfeste"]]], ["mauer", [["🪵", "Palisaden"], ["🧱", "Steinmauern"], ["⛓️", "Eisenbeschläge"], ["🏰", "Bergfried"], ["💎", "Kristallwälle"]]]]);
TECH_AT = new D([["mauer", "hort"]]);
TRAINER = new D([["kobold", "hort"], ["welpe", "brut"], ["speier", "nest"], ["elf", "elfenhain"], ["dunkelelf", "elfenhain"], ["druide", "elfenhain"], ["gross", "horst"]]);
TECH_EFFECT = new D([["hort", "Kobolde sammeln 5 % schneller und werden zäher, das Nest wird stärker."], ["hoehle", "Jede Wohnhöhle bietet 1 Platz mehr."], ["lager", "+5 % auf Holz, Gold und Kristall beim Abgeben."], ["feld", "Felder wachsen 10 % schneller nach."], ["fischer", "Alle Fischer fangen 10 % mehr."], ["brut", "Alle Drachenwelpen +5 % Leben und Angriff."], ["nest", "Alle Feuerspeier +5 % Leben und Angriff."], ["elfenhain", "Alle Elfen, Dunkelelfen und Druiden +5 % Leben, Angriff und Heilung."], ["turm", "Alle Feuertürme +5 % Feuer und Leben."], ["horst", "Alle Großdrachen +5 % Leben und Angriff."], ["posten", "Alle Außenposten +5 % Leben und 1 Platz mehr."], ["mauer", "Alle Mauern und Tore +10 % Leben."]]);
TECHS = new D([]);
for (const $v1 of it(TECH_NAMES.items())) {
  [_typ,_names] = $v1;
  for (const $v2 of it(enumerate(_names))) {
    [_i,[_ic,_nm]] = $v2;
    _g = gi(TECH_GATES, _i);
    _base = (T($4 = UPG_BASE.get(_typ)) ? $4 : (() => { const $r = new D(); for (const $v3 of it(gi(gi(BLDS, _typ), "cost").items())) { const [k,v] = $v3; $r.set(k, Math.max(10,Math.floor(v / 2))); } return $r; })());
    _f = ((_g * (1 + (_g / 12.0))) * 2.5);
    _cost = (() => { const $r = new D(); for (const $v5 of it(_base.items())) { const [k,v] = $v5; $r.set(k, (int((((v * _f) / 25) + 0.5)) * 5)); } return $r; })();
    if ((_g >= 10)) {
      si(_cost, "kristall", (_cost.get("kristall",0) + (5 * _g)));
    }
    si(TECHS, fmt("%s%d", [_typ, _g]), mkdict(null, [["typ", _typ], ["gate", _g], ["icon", _ic], ["name", _nm], ["cost", _cost], ["time", (25 + (4 * _g))], ["at", TECH_AT.get(_typ,_typ)], ["need", (T(_i) ? fmt("%s%d", [_typ, gi(TECH_GATES, (_i - 1))]) : null)]]));
  }
}
function tech_key(typ) {
  return ((has(WALLS, typ)) ? "mauer" : typ);
}
function cost_text(cost) {
  let $6;
  return (T($6 = join(" ", (() => { const $r = []; for (const $v7 of it(cost.items())) { const [k,v] = $v7; $r.push(fmt("%d%s", [v, gi(gi(RES, k), 0)])); } return $r; })())) ? $6 : "gratis");
}
function age_of(tier) {
  return ((tier >= gi(gi(AGES, 3), 2)) ? 3 : ((tier >= gi(gi(AGES, 2), 2)) ? 2 : 1));
}
function bld_mul(t) {
  return (1 + (0.08 * (t - 1)));
}
function unit_mul(lv) {
  return (1 + (0.05 * (lv - 1)));
}
function monster_mul(lv) {
  return (1 + (0.3 * (lv - 1)));
}
function upg_cost(typ,t) {
  let base,f,out,k,v,$9;
  base = (T($9 = UPG_BASE.get(typ)) ? $9 : (() => { const $r = new D(); for (const $v8 of it(gi(gi(BLDS, typ), "cost").items())) { const [k,v] = $v8; $r.set(k, Math.max(10,Math.floor(v / 2))); } return $r; })());
  f = (t * (1 + (t / 12.0)));
  out = new D([]);
  for (const $v10 of it(base.items())) {
    [k,v] = $v10;
    if (((typ === "hort") && (k === "kristall") && (t < 3))) {
      continue;
    }
    si(out, k, (int((((v * f) / 5) + 0.5)) * 5));
  }
  return out;
}
function upg_time(t) {
  return (8 + (6 * t));
}
function lair_pack(lvl) {
  let n,kinds,out;
  n = (2 + Math.floor((lvl + 1) / 2));
  if ((lvl <= 2)) {
    kinds = ["spinne"];
  } else if ((lvl <= 4)) {
    kinds = ["spinne", "wolf"];
  } else if ((lvl <= 7)) {
    kinds = ["wolf", "wolf", "troll"];
  } else {
    kinds = ["troll", "wolf", "troll"];
  }
  out = (() => { const $r = []; for (let $i11 = 0, $e11 = n; $i11 < $e11; $i11++) { const i = $i11; $r.push(gi(kinds, mod(i, len(kinds)))); } return $r; })();
  if ((lvl >= 7)) {
    si(out, 0, "lindwurm");
  }
  return out;
}
function lair_loot(lvl) {
  return new D([["nahrung", (60 * lvl)], ["holz", (60 * lvl)], ["gold", (50 * lvl)], ["kristall", (20 * lvl)]]);
}
function nest_loot(tier) {
  return new D([["nahrung", (100 + (50 * tier))], ["holz", (100 + (50 * tier))], ["gold", (60 + (40 * tier))], ["kristall", (30 + (20 * tier))]]);
}
FORT_R = 30;
RESERVED = 26;
SIEGE_TIME = 300;
SIEGE_FAR = 36;
function world_seed(code) {
  return (int(sl(call(hashlib.sha256(call(add("drachenwelt:", code), "encode")), "hexdigest"), null, 12),16) & 1073741823);
}
function world_spots(code) {
  let n,r,glut,gap,spots,_,x,y;
  n = MAP_N;
  r = random.Random((world_seed(code) ^ 370085));
  glut = [(Math.floor(n / 2) + r.randint((-10),10)), (Math.floor(n / 2) + r.randint((-10),10))];
  gap = 64.0;
  while (true) {
    spots = [];
    for (let $i12 = 0, $e12 = 1500; $i12 < $e12; $i12++) {
      _ = $i12;
      [x,y] = [r.randint(30,(n - 34)), r.randint(30,(n - 34))];
      if ((() => {  for (const $v13 of it(add(spots, [glut]))) { const [a,b] = $v13; if (!((Math.pow((x - a), 2) + Math.pow((y - b), 2)) >= (gap * gap))) return false; } return true; })()) {
        spots.append([x, y]);
        if ((len(spots) === 8)) {
          return add(spots, [glut]);
        }
      }
    }
    gap = (gap - 1.0);
  }
}
class Player {
  constructor(...a) { this.__init__(...a); }
  __init__(pid) {
    const self = this;
    let $14;
    self.pid = pid;
    self.res = new D([["nahrung", 200], ["holz", 200], ["gold", 100], ["kristall", 0]]);
    self.age = 1;
    $14 = 0;
    self.pop = $14;
    self.cap = $14;
    [self.wall_tier,self.wall_upg] = [1, null];
    self.stats = new D([["trained", new D([])], ["kills", 0], ["lost", 0], ["gathered", (() => { const $r = new D(); for (const $v15 of it(RES)) { const k = $v15; $r.set(k, 0); } return $r; })()], ["built", 0]]);
    self.techs = mkset();
    self.lab = new D([]);
  }
  tech_n(key) {
    const self = this;
    return sum((() => { const $r = []; for (const $v16 of it(TECH_GATES)) { const g = $v16; if (!(has(self.techs, fmt("%s%d", [key, g])))) continue; $r.push(1); } return $r; })());
  }
  afford(cost) {
    const self = this;
    return (() => {  for (const $v17 of it(cost.items())) { const [k,v] = $v17; if (!(self.res.get(k,0) >= v)) return false; } return true; })();
  }
  pay(cost) {
    const self = this;
    let k,v;
    for (const $v18 of it(cost.items())) {
      [k,v] = $v18;
      si(self.res, k, (gi(self.res, k) - v));
    }
  }
  to_save() {
    const self = this;
    return new D([["res", (() => { const $r = new D(); for (const $v19 of it(self.res.items())) { const [k,v] = $v19; $r.set(k, round(v,1)); } return $r; })()], ["wt", self.wall_tier], ["wu", self.wall_upg], ["st", self.stats], ["tech", sorted(self.techs, {})], ["lab", (() => { const $r = new D(); for (const $v20 of it(self.lab.items())) { const [k,v] = $v20; $r.set(str(k), [gi(v, 0), round(gi(v, 1),4)]); } return $r; })()]]);
  }
  load(d) {
    const self = this;
    let st,k,$27;
    self.techs = (() => { let $22; const $r = new S(); for (const $v21 of it((T($22 = d.get("tech")) ? $22 : []))) { const t = $v21; if (!(has(TECHS, t))) continue; $r.add(t); } return $r; })();
    self.lab = (() => { let $24; const $r = new D(); for (const $v23 of it((T($24 = d.get("lab")) ? $24 : new D([])).items())) { const [k,v] = $v23; if (!(T(v) && (has(TECHS, gi(v, 0))))) continue; $r.set(int(k), [gi(v, 0), float(gi(v, 1))]); } return $r; })();
    self.res.update((() => { let $26; const $r = new D(); for (const $v25 of it((T($26 = d.get("res")) ? $26 : new D([])).items())) { const [k,v] = $v25; if (!(has(RES, k))) continue; $r.set(k, float(v)); } return $r; })());
    [self.wall_tier,self.wall_upg] = [int(d.get("wt",1)), d.get("wu")];
    st = (T($27 = d.get("st")) ? $27 : new D([]));
    for (const $v28 of it(self.stats)) {
      k = $v28;
      if ((has(st, k))) {
        si(self.stats, k, gi(st, k));
      }
    }
  }
}
class Ent {
  constructor(...a) { this.__init__(...a); }
  __init__(eid,cat,typ,owner,x,y,lvl=1) {
    const self = this;
    let $29;
    [self.id,self.cat,self.typ,self.owner] = [eid, cat, typ, owner];
    self.d = ((cat === "u") ? gi(UNITS, typ) : gi(BLDS, typ));
    [self.x,self.y] = ((cat === "b") ? [int(x), int(y)] : [float(x), float(y)]);
    self.lvl = lvl;
    self.tier = 1;
    self.upg = null;
    self.maxhp = 0;
    self.heal = 0.0;
    self.rad = self.d.get("r",0);
    self.set_stats();
    self.hp = self.maxhp;
    self.order = null;
    self.resume = null;
    self.cool = 0.0;
    self.scan = (random.random() * 0.5);
    self.hold = false;
    [self.carry,self.ckind] = [0.0, null];
    self.face = 0.0;
    $29 = false;
    self.moving = $29;
    self.march = $29;
    self.hit = (-99.0);
    self.atk_anim = 0.0;
    self.prog = 1.0;
    [self.queue,self.tprog,self.rally] = [[], 0.0, null];
    self.food = self.field_cap();
    self.wait_pop = false;
    self.shield = 0.0;
    [self.path,self.pkey] = [null, null];
    [self.home,self.leash,self.lair] = [null, 0.0, null];
    [self.spawn_t,self.kids] = [0.0, []];
    self.rid = null;
  }
  set_stats() {
    const self = this;
    let d,old,tb,m;
    d = self.d;
    old = self.maxhp;
    tb = getattr(self,"tb",1.0);
    if ((self.cat === "u")) {
      m = ((T(d.get("monster")) ? monster_mul(self.lvl) : unit_mul(self.lvl)) * tb);
      [self.atk,self.rng] = [(gi(d, "atk") * m), gi(d, "rng")];
      self.heal = (d.get("heal",0) * m);
    } else {
      m = ((T(d.get("lair")) ? monster_mul(self.lvl) : bld_mul(self.tier)) * tb);
      self.atk = ((d.get("atk",0) * (1 + (0.07 * (self.tier - 1)))) * tb);
      self.rng = (d.get("rng",0) + (0.05 * (self.tier - 1)));
    }
    self.mul = m;
    self.maxhp = int((gi(d, "hp") * m));
    if ((T(old) && hasattr(self,"hp"))) {
      self.hp = Math.max(1.0,(add(self.hp, self.maxhp) - old));
    }
  }
  field_cap() {
    const self = this;
    return ((self.cat === "b") ? (self.d.get("field",0) * (1 + (0.15 * (self.tier - 1)))) : 0);
  }
  get size() {
    const self = this;
    return self.d.get("size",1);
  }
  center() {
    const self = this;
    let s;
    if ((self.cat === "b")) {
      s = self.size;
      return [(self.x + (s / 2)), (self.y + (s / 2))];
    }
    return [self.x, self.y];
  }
  catch(tech=0) {
    const self = this;
    return ((FISH_CATCH * (1 + (0.1 * (self.tier - 1)))) * (1 + (0.1 * tech)));
  }
  tiles() {
    const self = this;
    let s;
    s = self.size;
    return (() => { const $r = []; for (let $i30 = 0, $e30 = s; $i30 < $e30; $i30++) { const j = $i30; for (let $i31 = 0, $e31 = s; $i31 < $e31; $i31++) { const i = $i31; $r.push([add(self.x, i), add(self.y, j)]); } } return $r; })();
  }
  bbox() {
    const self = this;
    let s;
    s = self.size;
    return [self.x, self.y, (add(self.x, s) - 1), (add(self.y, s) - 1)];
  }
  get done() {
    const self = this;
    return (self.prog >= 1.0);
  }
}
function tile_bb(t) {
  return [gi(t, 0), gi(t, 1), gi(t, 0), gi(t, 1)];
}
class Game {
  constructor(...a) { this.__init__(...a); }
  __init__(diff="mittel",seed=null,mode="realm",snap=null,army=null,fresh=true,world=null) {
    const self = this;
    let n,$32,$34,$35,$36,$37;
    self.mode = mode;
    self.world = (T(world) ? mkdict(world, []) : null);
    $32 = ((mode === "realm") ? MAP_N : RAID_N);
    self.N = $32;
    n = $32;
    if (T(world)) {
      seed = world_seed(gi(world, "code"));
    }
    self.seed = ((seed != null) ? seed : random.randrange((1 << 30)));
    self.diff = diff;
    self.rnd = random.Random(self.seed);
    self.time = 0.0;
    self.ents = new D([]);
    self.next_id = 1;
    self.players = (() => { const $r = []; for (let $i33 = 0, $e33 = N_PLAYERS; $i33 < $e33; $i33++) { const i = $i33; $r.push(new Player(i)); } return $r; })();
    self.allies = new D([]);
    self.ally_ai = new D([]);
    self.friendly = new S([0]);
    self.members = mkset();
    self.truce = mkset();
    self.awake = mkset();
    self.sieges = new D([]);
    self.terr = bytearray((n * n));
    self.res = new D([]);
    self.rgrid = new D([]);
    self.res_touched = mkset();
    self.occ = mul([0], (n * n));
    self.pas = bytearray((n * n));
    self.sep_odd = false;
    [self.bgrid,self.ugrid] = [new D([]), new D([])];
    self.pcache = new D([]);
    self.gate = new D([]);
    self.queen_dead = false;
    self.fbudget = PATH_BUDGET;
    self.vis = bytearray((n * n));
    self.seen = bytearray((n * n));
    self.new_seen = [];
    self.proj = [];
    self.events = [];
    self.winner = null;
    self.alarm_at = (-99);
    $34 = 0.0;
    self._vis_t = $34;
    self._ai_t = $34;
    self.main = mul([null], N_PLAYERS);
    self.lair_due = [];
    [self.glut_due,self.glut_level] = [null, 0];
    self.free_kob_t = 0.0;
    self.reach = null;
    self.result = null;
    if ((mode === "realm")) {
      $35 = [[36, (n - 44)], [(n - 44), 36]];
      self.base = $35;
      self.starts = $35;
      if (T(world)) {
        self.starts = world_spots(gi(world, "code"));
        self.base = [gi(self.starts, int(gi(world, "slot"))), gi(self.starts, 8)];
      }
      self.gen_map();
      self.ai = new AI(self,1,diff);
      if (T(fresh)) {
        self.setup_realm();
      }
    } else {
      self.base = [[(Math.floor(n / 2) - 1), (n - 6)], [(Math.floor(n / 2) - 2), (Math.floor(n / 2) - 8)]];
      self.ai = null;
      self.setup_raid((T($36 = snap) ? $36 : new D([])),(T($37 = army) ? $37 : []));
    }
    self.recount();
    self.update_vis();
  }
  idx(x,y) {
    const self = this;
    return add((y * self.N), x);
  }
  inb(x,y) {
    const self = this;
    return ((0 <= x && x < self.N) && (0 <= y && y < self.N));
  }
  put_res(kind,x,y,amt=null) {
    const self = this;
    if ((T(self.inb(x,y)) && !T(gi(self.terr, self.idx(x,y))) && (!has(self.res, [x, y])))) {
      si(self.res, [x, y], [kind, ((amt == null) ? gi(gi(NODES, kind), 1) : amt)]);
      self.rgrid.setdefault([(x >> 3), (y >> 3)],mkset()).add([x, y]);
    }
  }
  remove_res(tile,touched=true) {
    const self = this;
    let cell;
    if ((has(self.res, tile))) {
      di(self.res, tile);
      cell = self.rgrid.get([(gi(tile, 0) >> 3), (gi(tile, 1) >> 3)]);
      if (T(cell)) {
        cell.discard(tile);
      }
      if (T(touched)) {
        self.res_touched.add(tile);
      }
      self.update_pas(...it(tile));
    }
  }
  gen_map() {
    const self = this;
    let n,r,terr,blob,near_base,water,put,_,cx,cy,rad,_k,x,y,bx,by,sx,sy,k,kind,count,size,ax,ay,steps,i,dx,dy;
    [n,r] = [self.N, self.rnd];
    terr = self.terr;
    blob = function(cx,cy,rad,fn) {
      let y,x;
      for (let $i38 = int(((cy - rad) - 1)), $e38 = int((add(cy, rad) + 2)); $i38 < $e38; $i38++) {
        y = $i38;
        for (let $i39 = int(((cx - rad) - 1)), $e39 = int((add(cx, rad) + 2)); $i39 < $e39; $i39++) {
          x = $i39;
          if ((T(self.inb(x,y)) && (math.hypot((x - cx),(y - cy)) <= add(rad, r.uniform((-0.6),0.4))))) {
            fn(x,y);
          }
        }
      }
    };
    near_base = function(x,y,d) {
      return (() => {  for (const $v40 of it(self.starts)) { const [bx,by] = $v40; if ((math.hypot(((x - bx) - 1.5),((y - by) - 1.5)) < d)) return true; } return false; })();
    };
    water = function(x,y) {
      si(terr, self.idx(x,y), 1);
    };
    put = bound(self, "put_res");
    for (let $i41 = 0, $e41 = (T(self.world) ? 18 : 11); $i41 < $e41; $i41++) {
      _ = $i41;
      [cx,cy] = [r.uniform(20,(n - 20)), r.uniform(20,(n - 20))];
      if (T(near_base(cx,cy,(T(self.world) ? 27 : 34)))) {
        continue;
      }
      rad = r.uniform(4,8);
      for (let $i42 = 0, $e42 = r.randint(1,3); $i42 < $e42; $i42++) {
        _k = $i42;
        blob(add(cx, r.uniform((-rad),rad)),add(cy, r.uniform((-rad),rad)),(rad * r.uniform(0.5,0.9)),water);
      }
    }
    for (let $i43 = 0, $e43 = Math.floor((n * n) / 250); $i43 < $e43; $i43++) {
      _ = $i43;
      [cx,cy] = [r.uniform(2,(n - 3)), r.uniform(2,(n - 3))];
      if (T(near_base(cx,cy,11))) {
        continue;
      }
      blob(cx,cy,r.uniform(1.8,4.6),((x,y) => { return put("baum",x,y); }));
    }
    for (let $i44 = 0, $e44 = n; $i44 < $e44; $i44++) {
      x = $i44;
      for (const $v45 of it([0, 1, (n - 2), (n - 1)])) {
        y = $v45;
        if ((r.random() < 0.8)) {
          put("baum",x,y);
          put("baum",y,x);
        }
      }
    }
    for (const $v46 of it(self.starts)) {
      [bx,by] = $v46;
      [cx,cy] = [(bx + 1.5), (by + 1.5)];
      sx = ((cx < (n / 2)) ? 1 : (-1));
      sy = ((cy < (n / 2)) ? 1 : (-1));
      for (let $i47 = 0, $e47 = 8; $i47 < $e47; $i47++) {
        k = $i47;
        put("beere",(int((cx - (5 * sx))) + mod(k, 4)),(int((cy + 1)) + Math.floor(k / 4)));
      }
      for (let $i48 = 0, $e48 = 6; $i48 < $e48; $i48++) {
        k = $i48;
        put("gold",(int((cx + 1)) + mod(k, 3)),(int((cy - (7 * sy))) + Math.floor(k / 3)));
      }
      for (let $i49 = 0, $e49 = 4; $i49 < $e49; $i49++) {
        k = $i49;
        put("kristall",(int((cx + (7 * sx))) + mod(k, 2)),(int((cy - (4 * sy))) + Math.floor(k / 2)));
      }
      blob((cx + (7 * sx)),(cy + (6 * sy)),2.8,((x,y) => { return put("baum",x,y); }));
      blob((cx - (3 * sx)),(cy - (10 * sy)),2.4,((x,y) => { return put("baum",x,y); }));
      blob((cx + (10 * sx)),(cy - (9 * sy)),2.2,((x,y) => { return put("baum",x,y); }));
    }
    for (const $v50 of it([["gold", Math.floor((n * n) / 1100), 5], ["kristall", Math.floor((n * n) / 1600), 4], ["beere", Math.floor((n * n) / 900), 5]])) {
      [kind,count,size] = $v50;
      for (let $i51 = 0, $e51 = count; $i51 < $e51; $i51++) {
        _ = $i51;
        [cx,cy] = [r.randint(6,(n - 8)), r.randint(6,(n - 8))];
        if (T(near_base(cx,cy,14))) {
          continue;
        }
        for (let $i52 = 0, $e52 = size; $i52 < $e52; $i52++) {
          k = $i52;
          put(kind,add(cx, mod(k, 3)),(cy + Math.floor(k / 3)));
        }
      }
    }
    for (const $v53 of it(self.starts)) {
      [bx,by] = $v53;
      for (let $i54 = (by - 3), $e54 = (by + 7); $i54 < $e54; $i54++) {
        y = $i54;
        for (let $i55 = (bx - 3), $e55 = (bx + 7); $i55 < $e55; $i55++) {
          x = $i55;
          self.remove_res([x, y],false);
          if (T(self.inb(x,y))) {
            si(terr, self.idx(x,y), 0);
          }
        }
      }
    }
    self.rebuild_pas();
    self.reach = self.flood((gi(gi(self.starts, 0), 0) - 2),gi(gi(self.starts, 0), 1));
    for (const $v56 of it(sl(self.starts, 1, null))) {
      [bx,by] = $v56;
      if (T(gi(self.reach, self.idx((bx - 2),by)))) {
        continue;
      }
      [[ax,ay],steps] = [gi(self.starts, 0), 400];
      for (let $i57 = 0, $e57 = (steps + 1); $i57 < $e57; $i57++) {
        i = $i57;
        x = int((ax + (((bx - ax) * i) / steps)));
        y = int((ay + (((by - ay) * i) / steps)));
        for (const $v58 of it([(-1), 0, 1, 2])) {
          dx = $v58;
          for (const $v59 of it([(-1), 0, 1, 2])) {
            dy = $v59;
            if (T(self.inb(add(x, dx),add(y, dy)))) {
              self.remove_res([add(x, dx), add(y, dy)],false);
              si(terr, self.idx(add(x, dx),add(y, dy)), 0);
            }
          }
        }
      }
      self.rebuild_pas();
      self.reach = self.flood((gi(gi(self.starts, 0), 0) - 2),gi(gi(self.starts, 0), 1));
    }
  }
  flood(sx,sy) {
    const self = this;
    let n,pas,seen,q,i,x,y,j,ok;
    [n,pas] = [self.N, self.pas];
    seen = bytearray((n * n));
    if (!T(self.inb(sx,sy))) {
      return seen;
    }
    q = list([add((sy * n), sx)]);
    si(seen, add((sy * n), sx), 1);
    while (T(q)) {
      i = q.shift();
      [x,y] = [mod(i, n), Math.floor(i / n)];
      for (const $v60 of it([[(i + 1), (x < (n - 1))], [(i - 1), (x > 0)], [add(i, n), (y < (n - 1))], [(i - n), (y > 0)]])) {
        [j,ok] = $v60;
        if ((T(ok) && !T(gi(seen, j)) && T(gi(pas, j)))) {
          si(seen, j, 1);
          q.append(j);
        }
      }
    }
    return seen;
  }
  rebuild_pas() {
    const self = this;
    let y,x;
    for (let $i61 = 0, $e61 = self.N; $i61 < $e61; $i61++) {
      y = $i61;
      for (let $i62 = 0, $e62 = self.N; $i62 < $e62; $i62++) {
        x = $i62;
        self.update_pas(x,y);
      }
    }
    self.pcache.clear();
  }
  update_pas(x,y) {
    const self = this;
    let i,b;
    i = self.idx(x,y);
    b = gi(self.occ, i);
    si(self.pas, i, ((!T(gi(self.terr, i)) && (!has(self.res, [x, y])) && (!T(b) || ((has(self.ents, b)) && (gi(self.ents, b).typ === "feld")))) ? 1 : 0));
  }
  setup_realm() {
    const self = this;
    let pid,bx,by,h,_;
    for (const $v63 of it(enumerate(self.base))) {
      [pid,[bx,by]] = $v63;
      h = self.add_bld("hort",pid,bx,by,true);
      si(self.main, pid, h.id);
      for (let $i64 = 0, $e64 = 3; $i64 < $e64; $i64++) {
        _ = $i64;
        self.spawn_near(h,"kobold");
      }
      self.spawn_near(h,"welpe");
    }
    self.ensure_queen();
    for (let $i65 = 0, $e65 = 34; $i65 < $e65; $i65++) {
      _ = $i65;
      self.new_lair();
    }
  }
  queen(pid=0) {
    const self = this;
    let u;
    for (const $v66 of it(self.units(pid))) {
      u = $v66;
      if ((u.typ === "luna")) {
        return u;
      }
    }
    return null;
  }
  ensure_queen() {
    const self = this;
    let h,$67;
    if (((self.mode !== "realm") || T(getattr(self,"queen_dead",false)) || (self.queen(0) != null))) {
      return null;
    }
    h = self.main_nest(0);
    if ((h == null)) {
      return null;
    }
    return (T($67 = self.spawn_near(h,"luna",h.tier,4)) ? $67 : self.spawn_near(h,"luna",h.tier,10));
  }
  new_lair(avoid_seen=false) {
    const self = this;
    let n,r,lairs,_,x,y,d0,d1,area,t,far,lvl,b,typ;
    [n,r] = [self.N, self.rnd];
    lairs = self.blds(2,"lair");
    for (let $i68 = 0, $e68 = 120; $i68 < $e68; $i68++) {
      _ = $i68;
      [x,y] = [r.randint(8,(n - 10)), r.randint(8,(n - 10))];
      d0 = math.hypot((x - gi(gi(self.base, 0), 0)),(y - gi(gi(self.base, 0), 1)));
      d1 = math.hypot((x - gi(gi(self.base, 1), 0)),(y - gi(gi(self.base, 1), 1)));
      if (((d0 < 26) || (d1 < 18))) {
        continue;
      }
      if (T(self.reserved(x,y,2,(RESERVED + 6)))) {
        continue;
      }
      if ((T(avoid_seen) && (() => {  for (let $i69 = 0, $e69 = 2; $i69 < $e69; $i69++) { const i = $i69; for (let $i70 = 0, $e70 = 2; $i70 < $e70; $i70++) { const j = $i70; if (T(gi(self.vis, self.idx(add(x, i),add(y, j))))) return true; } } return false; })())) {
        continue;
      }
      if ((() => {  for (const $v71 of it(lairs)) { const l = $v71; if ((math.hypot((x - l.x),(y - l.y)) < 16)) return true; } return false; })()) {
        continue;
      }
      area = (() => { const $r = []; for (let $i72 = (-2), $e72 = 4; $i72 < $e72; $i72++) { const j = $i72; for (let $i73 = (-2), $e73 = 4; $i73 < $e73; $i73++) { const i = $i73; $r.push([add(x, i), add(y, j)]); } } return $r; })();
      if ((() => {  for (const $v74 of it(area)) { const t = $v74; if ((!T(self.inb(...it(t))) || T(gi(self.terr, self.idx(...it(t)))) || T(gi(self.occ, self.idx(...it(t)))))) return true; } return false; })()) {
        continue;
      }
      if (!(() => {  for (const $v75 of it(area)) { const t = $v75; if (!(!has(self.res, t))) continue; if (T(gi(self.reach, self.idx(...it(t))))) return true; } return false; })()) {
        if (!(() => {  for (const $v76 of it(area)) { const [tx,ty] = $v76; for (const $v77 of it(sl(NB, null, 4))) { const [dx,dy,] = $v77; if (!T(self.inb(add(tx, dx),add(ty, dy)))) continue; if (T(gi(self.reach, self.idx(add(tx, dx),add(ty, dy))))) return true; } } return false; })()) {
          continue;
        }
      }
      for (const $v78 of it(area)) {
        t = $v78;
        self.remove_res(t);
      }
      far = Math.max(1.0,((math.hypot(n,n) * 0.92) - 26));
      lvl = Math.max(1,Math.min(10,(1 + int((9.6 * Math.pow((Math.max(0.0,(d0 - 26)) / far), 0.85))))));
      b = self.add_bld("lair",2,x,y,true);
      b.lvl = lvl;
      b.set_stats();
      b.hp = b.maxhp;
      for (const $v79 of it(lair_pack(lvl))) {
        typ = $v79;
        self.lair_spawn(b,typ);
      }
      b.spawn_t = (self.time + 40);
      return b;
    }
    return null;
  }
  lair_spawn(b,typ) {
    const self = this;
    let u;
    u = self.spawn_near(b,typ,b.lvl);
    if (T(u)) {
      [u.home,u.leash,u.lair] = [b.center(), 10.0, b.id];
      b.kids.append(u.id);
    }
    return u;
  }
  setup_raid(snap,army) {
    const self = this;
    let n,r,x,y,_,cx,cy,k,bx,by,h,p1,typ,dx,dy,tier,tx,ty,b,hc,lvl,cnt,u,rid,i;
    [n,r] = [self.N, self.rnd];
    for (let $i80 = 0, $e80 = n; $i80 < $e80; $i80++) {
      x = $i80;
      for (const $v81 of it([0, 1, (n - 2), (n - 1)])) {
        y = $v81;
        if ((r.random() < 0.85)) {
          self.put_res("baum",x,y);
          self.put_res("baum",y,x);
        }
      }
    }
    for (let $i82 = 0, $e82 = 26; $i82 < $e82; $i82++) {
      _ = $i82;
      [cx,cy] = [r.choice([r.randint(3,10), r.randint((n - 11),(n - 4))]), r.randint(3,(n - 14))];
      for (let $i83 = 0, $e83 = r.randint(2,6); $i83 < $e83; $i83++) {
        k = $i83;
        self.put_res("baum",add(cx, mod(k, 3)),(cy + Math.floor(k / 3)));
      }
    }
    self.rebuild_pas();
    [bx,by] = gi(self.base, 1);
    h = self.add_bld("hort",1,bx,by,true);
    h.tier = Math.max(1,Math.min(TIER_MAX,int(snap.get("tier",1))));
    h.set_stats();
    h.hp = h.maxhp;
    si(self.main, 1, h.id);
    p1 = gi(self.players, 1);
    p1.res = (() => { let $85; const $r = new D(); for (const $v84 of it(RES)) { const k = $v84; $r.set(k, Math.max(0,int((T($85 = snap.get("res")) ? $85 : new D([])).get(k,0)))); } return $r; })();
    p1.wall_tier = Math.max(1,Math.min(TIER_MAX,int(snap.get("wt",1))));
    for (const $v86 of it(snap.get("b",[]))) {
      [typ,dx,dy,tier] = $v86;
      if (((!has(BLDS, typ)) || (has(["hort", "lair", "mauer", "tor"], typ)))) {
        continue;
      }
      [x,y] = [(bx + int(dx)), (by + int(dy))];
      if ((T(gi(BLDS, typ).get("water")) && T(self.can_place("hoehle",x,y,1)) && ((y + 2) < (n - 9)))) {
        for (const $v87 of it([[x, y], [(x + 1), y], [x, (y + 1)], [(x + 1), (y + 1)]])) {
          [tx,ty] = $v87;
          si(self.terr, self.idx(tx,ty), 1);
          self.update_pas(tx,ty);
        }
      }
      if ((T(self.can_place(typ,x,y,1)) && (add(y, gi(gi(BLDS, typ), "size")) < (n - 9)))) {
        b = self.add_bld(typ,1,x,y,true);
        b.tier = Math.max(1,Math.min(TIER_MAX,int(tier)));
        b.set_stats();
        b.hp = b.maxhp;
        b.food = b.field_cap();
      }
    }
    for (const $v88 of it(snap.get("w",[]))) {
      [dx,dy] = $v88;
      [x,y] = [(bx + int(dx)), (by + int(dy))];
      if ((T(self.can_place("mauer",x,y,1)) && (y < (n - 9)))) {
        b = self.add_bld("mauer",1,x,y,true);
        b.tier = p1.wall_tier;
        b.set_stats();
        b.hp = b.maxhp;
      }
    }
    for (const $v89 of it(snap.get("b",[]))) {
      [typ,dx,dy,tier] = $v89;
      [x,y] = [(bx + int(dx)), (by + int(dy))];
      if (((typ === "tor") && T(self.can_place("tor",x,y,1)) && (y < (n - 9)))) {
        if ((self.gate_spot(x,y,1) === "replace")) {
          continue;
        }
        b = self.add_bld("tor",1,x,y,true);
        b.hp = b.maxhp;
      }
    }
    hc = h.center();
    for (const $v90 of it(snap.get("a",[]))) {
      [typ,lvl,cnt] = $v90;
      if ((!has(ARMY, typ))) {
        continue;
      }
      for (let $i91 = 0, $e91 = Math.min(int(cnt),60); $i91 < $e91; $i91++) {
        _ = $i91;
        u = self.spawn_near(h,typ,Math.max(1,Math.min(TIER_MAX,int(lvl))),9);
        if (T(u)) {
          [u.home,u.leash] = [hc, 15.0];
        }
      }
    }
    self.raid_total = sum((() => { const $r = []; for (const $v92 of it(self.blds(1))) { const b = $v92; if (!(!has(WALLS, b.typ))) continue; $r.push(1); } return $r; })());
    self.army_in = list(army);
    k = 0;
    for (const $v93 of it(army)) {
      [typ,lvl,rid] = $v93;
      x = ((n / 2) + ((mod(k, 12) - 5.5) * 0.9));
      y = ((n - 4.5) - (Math.floor(k / 12) * 0.9));
      u = self.add_unit(typ,0,x,y,lvl);
      u.rid = rid;
      u.face = ((-math.pi) / 2);
      k = (k + 1);
    }
    for (let $i94 = 0, $e94 = (n * n); $i94 < $e94; $i94++) {
      i = $i94;
      si(self.seen, i, 1);
    }
  }
  set_diff(diff) {
    const self = this;
    self.diff = diff;
    if (T(self.ai)) {
      self.ai = new AI(self,1,diff);
    }
  }
  passable_near(tx,ty) {
    const self = this;
    let rad,best,y,x,d;
    [tx,ty] = [Math.max(0,Math.min((self.N - 1),tx)), Math.max(0,Math.min((self.N - 1),ty))];
    if (T(gi(self.pas, self.idx(tx,ty)))) {
      return [tx, ty];
    }
    for (let $i95 = 1, $e95 = 14; $i95 < $e95; $i95++) {
      rad = $i95;
      best = null;
      for (let $i96 = (ty - rad), $e96 = (add(ty, rad) + 1); $i96 < $e96; $i96++) {
        y = $i96;
        for (let $i97 = (tx - rad), $e97 = (add(tx, rad) + 1); $i97 < $e97; $i97++) {
          x = $i97;
          if ((T(self.inb(x,y)) && T(gi(self.pas, self.idx(x,y))))) {
            d = math.hypot((x - tx),(y - ty));
            if (((best == null) || (d < gi(best, 0)))) {
              best = [d, x, y];
            }
          }
        }
      }
      if (T(best)) {
        return [gi(best, 1), gi(best, 2)];
      }
    }
    return [tx, ty];
  }
  walk(i,owner) {
    const self = this;
    let $98;
    return (T($98 = gi(self.pas, i)) ? $98 : (eq(self.gate.get(i), owner)));
  }
  hd(x,y,bb) {
    let x0,y0,x1,y1,dx,dy;
    [x0,y0,x1,y1] = bb;
    dx = ((x < x0) ? (x0 - x) : ((x > x1) ? (x - x1) : 0));
    dy = ((y < y0) ? (y0 - y) : ((y > y1) ? (y - y1) : 0));
    return ((10 * add(dx, dy)) - (6 * ((dx < dy) ? dx : dy)));
  }
  astar(sx,sy,bb,arrive,own=(-1)) {
    const self = this;
    let n,pas,gate,x0,y0,x1,y1,start,best_h,best,gcost,came,heap,found,exp,limit,push,pop$,f,gc,i,x,y,dx,dy,hv,ddx,ddy,c,nx,ny,j,ng,ex,ey,path;
    [n,pas,gate] = [self.N, self.pas, self.gate];
    [x0,y0,x1,y1] = bb;
    start = add((sy * n), sx);
    [best_h,best] = [self.hd(sx,sy,bb), start];
    gcost = new D([[start, 0]]);
    came = new D([]);
    heap = [[best_h, 0, start]];
    found = false;
    exp = 0;
    limit = PATH_LIMIT;
    [push,pop$] = [heapq.heappush, heapq.heappop];
    while ((T(heap) && (exp < limit))) {
      [f,gc,i] = pop$(heap);
      if ((gc > gcost.get(i,INF))) {
        continue;
      }
      exp = (exp + 1);
      [x,y] = [mod(i, n), Math.floor(i / n)];
      dx = ((x < x0) ? (x0 - x) : ((x > x1) ? (x - x1) : 0));
      dy = ((y < y0) ? (y0 - y) : ((y > y1) ? (y - y1) : 0));
      hv = ((10 * add(dx, dy)) - (6 * ((dx < dy) ? dx : dy)));
      if ((hv <= arrive)) {
        [best,found] = [i, true];
        break;
      }
      if ((hv < best_h)) {
        [best_h,best] = [hv, i];
      }
      for (const $v99 of it(NB)) {
        [ddx,ddy,c] = $v99;
        [nx,ny] = [add(x, ddx), add(y, ddy)];
        if (((nx < 0) || (ny < 0) || (nx >= n) || (ny >= n))) {
          continue;
        }
        j = add((ny * n), nx);
        if ((!T(gi(pas, j)) && (!eq(gate.get(j), own)))) {
          continue;
        }
        if ((T(ddx) && T(ddy) && !((T(gi(pas, add((y * n), nx))) || (eq(gate.get(add((y * n), nx)), own))) && (T(gi(pas, add((ny * n), x))) || (eq(gate.get(add((ny * n), x)), own)))))) {
          continue;
        }
        ng = add(gc, c);
        if ((ng < gcost.get(j,INF))) {
          si(gcost, j, ng);
          si(came, j, i);
          ex = ((nx < x0) ? (x0 - nx) : ((nx > x1) ? (nx - x1) : 0));
          ey = ((ny < y0) ? (y0 - ny) : ((ny > y1) ? (ny - y1) : 0));
          push(heap,[(ng + (1.2 * ((10 * add(ex, ey)) - (6 * ((ex < ey) ? ex : ey))))), ng, j]);
        }
      }
    }
    self.fbudget = (self.fbudget - exp);
    if ((eq(best, start))) {
      return (T(found) ? [[], true] : null);
    }
    path = [];
    i = best;
    while ((!eq(i, start))) {
      path.append([mod(i, n), Math.floor(i / n)]);
      i = gi(came, i);
    }
    path.reverse();
    return [path, found];
  }
  move_toward(u,px,py,dt) {
    const self = this;
    let dx,dy,d,st;
    [dx,dy] = [(px - u.x), (py - u.y)];
    d = math.hypot(dx,dy);
    if ((d < 0.0001)) {
      return true;
    }
    st = (gi(u.d, "speed") * dt);
    u.face = math.atan2(dy,dx);
    u.moving = true;
    if ((st >= d)) {
      [u.x,u.y] = [px, py];
      return true;
    }
    u.x = (u.x + ((dx / d) * st));
    u.y = (u.y + ((dy / d) * st));
    return false;
  }
  step(u,key,bb,dt,arrive=14) {
    const self = this;
    let gx,gy,n,tx,ty,ck,hit,res,p,k,rest,nx,ny,$100;
    if (T(u.d.get("fly"))) {
      [gx,gy] = [((add(gi(bb, 0), gi(bb, 2)) / 2) + 0.5), ((add(gi(bb, 1), gi(bb, 3)) / 2) + 0.5)];
      if ((math.hypot((gx - u.x),(gy - u.y)) <= Math.max(0.4,((arrive / 10) - 0.3)))) {
        u.moving = false;
        return true;
      }
      self.move_toward(u,gx,gy,dt);
      return false;
    }
    n = self.N;
    [tx,ty] = [int(u.x), int(u.y)];
    if (!T(self.inb(tx,ty))) {
      return null;
    }
    if ((self.hd(tx,ty,bb) <= arrive)) {
      u.moving = false;
      u.path = null;
      return true;
    }
    if (((!eq(u.pkey, key)) || (u.path == null))) {
      ck = [key, arrive, Math.floor(tx / 3), Math.floor(ty / 3), u.owner];
      hit = self.pcache.get(ck);
      res = null;
      if ((T(hit) && ((self.time - gi(hit, 0)) < 8) && T(gi(hit, 1)))) {
        p = gi(hit, 1);
        k = min(range(len(p)), {key: ((i) => { return Math.max(Math.abs((gi(gi(p, i), 0) - tx)),Math.abs((gi(gi(p, i), 1) - ty))); })});
        if ((Math.max(Math.abs((gi(gi(p, k), 0) - tx)),Math.abs((gi(gi(p, k), 1) - ty))) <= 1)) {
          rest = ((eq(gi(p, k), [tx, ty])) ? sl(p, (k + 1), null) : sl(p, k, null));
          if (T(rest)) {
            res = [list(rest), gi(hit, 2)];
          }
        }
      }
      if ((res == null)) {
        if ((self.fbudget <= 0)) {
          return false;
        }
        res = self.astar(tx,ty,bb,arrive,u.owner);
        if ((res == null)) {
          $100 = null;
          u.path = $100;
          u.pkey = $100;
          u.moving = false;
          return null;
        }
        if ((len(self.pcache) > 300)) {
          self.pcache.clear();
        }
        si(self.pcache, ck, [self.time, list(gi(res, 0)), gi(res, 1)]);
      }
      [u.path,u.pkey] = [gi(res, 0), key];
      if (!T(u.path)) {
        return (T(gi(res, 1)) ? true : null);
      }
    }
    if (!T(u.path)) {
      u.path = null;
      return false;
    }
    [nx,ny] = gi(u.path, 0);
    if (!T(self.walk(add((ny * n), nx),u.owner))) {
      u.path = null;
      return false;
    }
    if (((Math.abs((nx - tx)) > 2) || (Math.abs((ny - ty)) > 2))) {
      u.path = null;
      return false;
    }
    if (((len(u.path) > 1) && (math.hypot(((nx + 0.5) - u.x),((ny + 0.5) - u.y)) < 0.6))) {
      pop(u.path,0);
      [nx,ny] = gi(u.path, 0);
    }
    if (T(self.move_toward(u,(nx + 0.5),(ny + 0.5),dt))) {
      pop(u.path,0);
    }
    return false;
  }
  new_id() {
    const self = this;
    self.next_id = (self.next_id + 1);
    return self.next_id;
  }
  add_unit(typ,owner,x,y,lvl=1,eid=null) {
    const self = this;
    let u,$101;
    u = new Ent((T($101 = eid) ? $101 : self.new_id()),"u",typ,owner,x,y,lvl);
    si(self.ents, u.id, u);
    self.apply_tb(u);
    return u;
  }
  add_bld(typ,owner,x,y,done=false,eid=null,quiet=false) {
    const self = this;
    let b,tx,ty,c,$102;
    b = new Ent((T($102 = eid) ? $102 : self.new_id()),"b",typ,owner,x,y);
    if ((has(WALLS, typ))) {
      b.tier = gi(self.players, owner).wall_tier;
      b.set_stats();
      b.hp = b.maxhp;
    }
    self.apply_tb(b);
    b.prog = (T(done) ? 1.0 : 0.0);
    if (!T(done)) {
      b.hp = Math.max(1,(b.maxhp * 0.1));
    }
    si(self.ents, b.id, b);
    for (const $v103 of it(b.tiles())) {
      [tx,ty] = $v103;
      si(self.occ, self.idx(tx,ty), b.id);
      self.update_pas(tx,ty);
      if ((typ === "tor")) {
        si(self.gate, self.idx(tx,ty), owner);
      }
    }
    for (const $v104 of it(self.cells(b))) {
      c = $v104;
      self.bgrid.setdefault(c,mkset()).add(b.id);
    }
    self.pcache.clear();
    if (!T(quiet)) {
      self.push_out(b);
      self.events.append(["bld", b]);
    }
    return b;
  }
  cells(b) {
    let s;
    s = b.size;
    return (() => { const $r = []; for (let $i105 = (b.y >> 3), $e105 = (((add(b.y, s) - 1) >> 3) + 1); $i105 < $e105; $i105++) { const cy = $i105; for (let $i106 = (b.x >> 3), $e106 = (((add(b.x, s) - 1) >> 3) + 1); $i106 < $e106; $i106++) { const cx = $i106; $r.push([cx, cy]); } } return $r; })();
  }
  push_out(b) {
    const self = this;
    let u,spot,$108,$109;
    if ((b.typ === "feld")) {
      return null;
    }
    for (const $v107 of it(self.units())) {
      u = $v107;
      if (T(u.d.get("fly"))) {
        continue;
      }
      if (((b.x <= ($108 = u.x) && $108 < add(b.x, b.size)) && (b.y <= ($109 = u.y) && $109 < add(b.y, b.size)))) {
        spot = self.free_near(b);
        if (T(spot)) {
          [u.x,u.y] = [(gi(spot, 0) + 0.5), (gi(spot, 1) + 0.5)];
          u.path = null;
        }
      }
    }
  }
  free_near(b,rnd=false,rad=8) {
    const self = this;
    let cx,cy,best,r,y,x,k;
    [cx,cy] = b.center();
    best = [];
    for (let $i110 = 1, $e110 = rad; $i110 < $e110; $i110++) {
      r = $i110;
      for (let $i111 = (int(b.y) - r), $e111 = (int(add(b.y, b.size)) + r); $i111 < $e111; $i111++) {
        y = $i111;
        for (let $i112 = (int(b.x) - r), $e112 = (int(add(b.x, b.size)) + r); $i112 < $e112; $i112++) {
          x = $i112;
          if ((T(self.inb(x,y)) && T(gi(self.pas, self.idx(x,y))) && !((b.x <= x && x < add(b.x, b.size)) && (b.y <= y && y < add(b.y, b.size))))) {
            best.append([math.hypot(((x + 0.5) - cx),((y + 0.5) - cy)), x, y]);
          }
        }
      }
      if ((len(best) >= (T(rnd) ? 6 : 1))) {
        sort(best, {});
        k = (T(rnd) ? self.rnd.randrange(Math.min(6,len(best))) : 0);
        return [gi(gi(best, k), 1), gi(gi(best, k), 2)];
      }
    }
    if (T(best)) {
      sort(best, {});
      return [gi(gi(best, 0), 1), gi(gi(best, 0), 2)];
    }
    return null;
  }
  spawn_near(b,typ,lvl=1,rad=8) {
    const self = this;
    let spot;
    spot = self.free_near(b,true,rad);
    if (!T(spot)) {
      return null;
    }
    return self.add_unit(typ,b.owner,(gi(spot, 0) + 0.5),(gi(spot, 1) + 0.5),lvl);
  }
  units(owner=null) {
    const self = this;
    return (() => { const $r = []; for (const $v113 of it(self.ents.values())) { const e = $v113; if (!((e.cat === "u") && ((owner == null) || (eq(e.owner, owner))))) continue; $r.push(e); } return $r; })();
  }
  blds(owner=null,typ=null) {
    const self = this;
    return (() => { const $r = []; for (const $v114 of it(self.ents.values())) { const e = $v114; if (!((e.cat === "b") && ((owner == null) || (eq(e.owner, owner))) && ((typ == null) || (eq(e.typ, typ))))) continue; $r.push(e); } return $r; })();
  }
  blds_in(x0,y0,x1,y1) {
    const self = this;
    let seen,out,cy,cx,bid,b;
    [seen,out] = [mkset(), []];
    for (let $i115 = (Math.max(0,int(y0)) >> 3), $e115 = ((Math.max(0,int(y1)) >> 3) + 1); $i115 < $e115; $i115++) {
      cy = $i115;
      for (let $i116 = (Math.max(0,int(x0)) >> 3), $e116 = ((Math.max(0,int(x1)) >> 3) + 1); $i116 < $e116; $i116++) {
        cx = $i116;
        for (const $v117 of it(self.bgrid.get([cx, cy],[]))) {
          bid = $v117;
          if ((!has(seen, bid))) {
            seen.add(bid);
            b = self.ents.get(bid);
            if ((b != null)) {
              out.append(b);
            }
          }
        }
      }
    }
    return out;
  }
  main_nest(pid=0) {
    const self = this;
    let i;
    i = gi(self.main, pid);
    return (T(i) ? self.ents.get(i) : null);
  }
  nest_tier(pid) {
    const self = this;
    let h;
    h = self.main_nest(pid);
    return (T(h) ? h.tier : 1);
  }
  bld_pop(b) {
    const self = this;
    let t;
    t = b.tier;
    if ((b.typ === "hort")) {
      return (6 + (t - 1));
    }
    if ((b.typ === "hoehle")) {
      return ((5 + (t - 1)) + gi(self.players, b.owner).tech_n("hoehle"));
    }
    if ((b.typ === "posten")) {
      return ((2 + Math.floor((t - 1) / 3)) + gi(self.players, b.owner).tech_n("posten"));
    }
    return 0;
  }
  tech_mul(e) {
    const self = this;
    let p,key;
    if ((!has([0, 1], e.owner))) {
      return 1.0;
    }
    p = gi(self.players, e.owner);
    if ((e.cat === "b")) {
      key = tech_key(e.typ);
      return (1 + (((key === "mauer") ? 0.1 : 0.05) * p.tech_n(key)));
    }
    key = TRAINER.get(e.typ);
    return (T(key) ? (1 + (0.05 * p.tech_n(key))) : 1.0);
  }
  apply_tb(e) {
    const self = this;
    let tb;
    tb = self.tech_mul(e);
    if ((Math.abs((getattr(e,"tb",1.0) - tb)) > 1e-09)) {
      e.tb = tb;
      e.set_stats();
    }
  }
  tech_ok(pid) {
    const self = this;
    return ((pid === 0) && (self.mode === "realm"));
  }
  lab_of(b) {
    const self = this;
    return ((has([0, 1], b.owner)) ? gi(self.players, b.owner).lab.get(b.id) : null);
  }
  techs_at(b) {
    const self = this;
    if (T(b.d.get("lair"))) {
      return [];
    }
    return (() => { const $r = []; for (const $v118 of it(TECHS.items())) { const [tid,t] = $v118; if (!(eq(gi(t, "at"), b.typ))) continue; $r.push([tid, t]); } return $r; })();
  }
  next_tech(b,key=null) {
    const self = this;
    let p,g,tid,$119;
    p = gi(self.players, b.owner);
    key = (T($119 = key) ? $119 : tech_key(b.typ));
    for (const $v120 of it(TECH_GATES)) {
      g = $v120;
      tid = fmt("%s%d", [key, g]);
      if ((!has(p.techs, tid))) {
        return tid;
      }
    }
    return null;
  }
  tech_check(b,tid) {
    const self = this;
    let p,t,cur,what;
    p = gi(self.players, b.owner);
    t = gi(TECHS, tid);
    if (!T(b.done)) {
      return [null, "Erst fertig bauen."];
    }
    if ((has(p.techs, tid))) {
      return [null, "Schon erforscht."];
    }
    if ((() => {  for (const $v121 of it(p.lab.values())) { const v = $v121; if ((eq(gi(v, 0), tid))) return true; } return false; })()) {
      return [null, "Wird schon erforscht."];
    }
    if (T(self.lab_of(b))) {
      return [null, "Hier wird schon geforscht."];
    }
    if (((b.upg != null) || ((has(WALLS, b.typ)) && (p.wall_upg != null)))) {
      return [null, "Während des Ausbaus wird nicht geforscht."];
    }
    if ((T(gi(t, "need")) && (!has(p.techs, gi(t, "need"))))) {
      return [null, fmt("Erforsche zuerst „%s“.", [gi(gi(TECHS, gi(t, "need")), "name")])];
    }
    cur = ((gi(t, "typ") === "mauer") ? p.wall_tier : b.tier);
    if ((cur < gi(t, "gate"))) {
      what = ((gi(t, "typ") === "mauer") ? "die Mauern" : gi(b.d, "name"));
      return [null, fmt("Bau zuerst %s auf Tier %d aus.", [what, gi(t, "gate")])];
    }
    if (!T(p.afford(gi(t, "cost")))) {
      return [gi(t, "cost"), fmt("Für „%s“ brauchst du %s.", [gi(t, "name"), cost_text(gi(t, "cost"))])];
    }
    return [gi(t, "cost"), null];
  }
  cmd_research(b,tid) {
    const self = this;
    let cost,err,p;
    [cost,err] = self.tech_check(b,tid);
    if (T(err)) {
      return err;
    }
    p = gi(self.players, b.owner);
    p.pay(cost);
    si(p.lab, b.id, [tid, 0.0]);
    return null;
  }
  cmd_cancel_research(b) {
    const self = this;
    let p,job,k,v;
    p = gi(self.players, b.owner);
    job = pop(p.lab,b.id,null);
    if (T(job)) {
      for (const $v122 of it(gi(gi(TECHS, gi(job, 0)), "cost").items())) {
        [k,v] = $v122;
        si(p.res, k, iadd(gi(p.res, k), v));
      }
    }
  }
  finish_research(pid,bid) {
    const self = this;
    let p,tid,t,e;
    p = gi(self.players, pid);
    tid = gi(pop(p.lab,bid), 0);
    p.techs.add(tid);
    t = gi(TECHS, tid);
    for (const $v123 of it(list(self.ents.values()))) {
      e = $v123;
      if ((eq(e.owner, pid))) {
        self.apply_tb(e);
      }
    }
    self.recount();
    self.events.append(["tech", pid, tid]);
    if ((pid === 0)) {
      self.msg(0,fmt("🔬 %s %s erforscht! %s", [gi(t, "icon"), gi(t, "name"), gi(TECH_EFFECT, gi(t, "typ"))]));
    }
  }
  tech_gate(b,t) {
    const self = this;
    let tid;
    if ((!T(self.tech_ok(b.owner)) || (!has(TECH_GATES, t)))) {
      return null;
    }
    tid = fmt("%s%d", [tech_key(b.typ), t]);
    return ((has(gi(self.players, b.owner).techs, tid)) ? null : tid);
  }
  recount() {
    const self = this;
    let pops,caps,e,p,bid,pid;
    [pops,caps] = [mul([0], N_PLAYERS), mul([0], N_PLAYERS)];
    for (const $v124 of it(self.ents.values())) {
      e = $v124;
      if ((e.cat === "u")) {
        si(pops, e.owner, iadd(gi(pops, e.owner), e.d.get("pop",0)));
      } else if (T(e.done)) {
        si(caps, e.owner, iadd(gi(caps, e.owner), self.bld_pop(e)));
      }
    }
    for (const $v125 of it(self.players)) {
      p = $v125;
      [p.pop,p.cap] = [gi(pops, p.pid), Math.min((T(p.pid) ? AI_POP : POP_MAX),gi(caps, p.pid))];
      for (const $v126 of it((() => { const $r = []; for (const $v127 of it(p.lab)) { const k = $v127; if (!(!has(self.ents, k))) continue; $r.push(k); } return $r; })())) {
        bid = $v126;
        di(p.lab, bid);
      }
    }
    for (const $v128 of it([0, 1])) {
      pid = $v128;
      gi(self.players, pid).age = age_of(self.nest_tier(pid));
    }
  }
  dist_to(u,t) {
    let s,dx,dy;
    if ((t.cat === "b")) {
      s = t.size;
      dx = Math.max((t.x - u.x),0,(u.x - add(t.x, s)));
      dy = Math.max((t.y - u.y),0,(u.y - add(t.y, s)));
      return math.hypot(dx,dy);
    }
    return Math.max(0.0,(math.hypot((t.x - u.x),(t.y - u.y)) - gi(t.d, "r")));
  }
  nearest(x,y,items) {
    const self = this;
    let best,bd,e,cx,cy,d;
    [best,bd] = [null, 1000000000.0];
    for (const $v129 of it(items)) {
      e = $v129;
      [cx,cy] = e.center();
      d = math.hypot((cx - x),(cy - y));
      if ((d < bd)) {
        [best,bd] = [e, d];
      }
    }
    return [best, bd];
  }
  visible_to(pid,x,y) {
    const self = this;
    let tx,ty,$130;
    if ((pid !== 0)) {
      return true;
    }
    [tx,ty] = [int(x), int(y)];
    return (T($130 = self.inb(tx,ty)) ? gi(self.vis, self.idx(tx,ty)) : $130);
  }
  foe(a,b) {
    const self = this;
    let m,o;
    if (((eq(a, b)) || ((has(self.friendly, a)) && (has(self.friendly, b))))) {
      return false;
    }
    if (((has(self.members, a)) || (has(self.members, b)))) {
      [m,o] = ((has(self.members, a)) ? [a, b] : [b, a]);
      return ((o === 0) && (!has(self.truce, m)));
    }
    return !((has(self.allies, a)) && (has(self.allies, b)) && (eq(self.lead(a), self.lead(b))));
  }
  lead(owner) {
    const self = this;
    let a,$131;
    a = self.allies.get(owner);
    return (T(a) ? (T($131 = a.get("lead")) ? $131 : owner) : owner);
  }
  slot_order() {
    const self = this;
    let rank;
    rank = new D([["friend", 0], ["ai", 1], ["rhelp", 2]]);
    return sorted(self.allies, {key: ((pid) => { return [rank.get(gi(gi(self.allies, pid), "kind"),2), gi(gi(self.allies, pid), "t")]; })});
  }
  slot_of(owner) {
    const self = this;
    if ((owner === 0)) {
      return 1;
    }
    if ((has(self.allies, owner))) {
      return (2 + self.slot_order().index(owner));
    }
    return null;
  }
  team(owner) {
    const self = this;
    let s,col,name;
    s = self.slot_of(owner);
    if ((s == null)) {
      return ((owner < len(TEAMS)) ? gi(TEAMS, owner) : gi(TEAMS, 2));
    }
    col = gi(SLOT_COLORS, (s - 1));
    name = ((owner === 0) ? gi(gi(TEAMS, 0), 0) : gi(gi(self.allies, owner), "name"));
    return [name, gi(col, 1), gi(col, 2)];
  }
  ally_spot(kind="ai") {
    const self = this;
    let n,rng,taken,lairs,near0,tries,sx,sy,gap,area;
    n = self.N;
    rng = random.Random();
    taken = add(list(self.starts), (() => { const $r = []; for (const $v132 of it(self.allies)) { const p = $v132; $r.push(gi(gi(self.allies, p), "base")); } return $r; })());
    lairs = (() => { const $r = []; for (const $v133 of it(self.ents.values())) { const e = $v133; if (!((e.cat === "b") && T(e.d.get("lair")))) continue; $r.push(e.center()); } return $r; })();
    near0 = ((has(["friend", "rhelp"], kind)) ? 45 : 30);
    for (let $i134 = 0, $e134 = 1500; $i134 < $e134; $i134++) {
      tries = $i134;
      [sx,sy] = [rng.randrange(12,(n - 16)), rng.randrange(12,(n - 16))];
      gap = ((tries < 900) ? 34 : 24);
      if ((math.hypot((sx - gi(gi(self.base, 0), 0)),(sy - gi(gi(self.base, 0), 1))) < near0)) {
        continue;
      }
      if (!(() => {  for (const $v135 of it(taken)) { const [tx,ty] = $v135; if (!(math.hypot((sx - tx),(sy - ty)) > gap)) return false; } return true; })()) {
        continue;
      }
      if ((() => {  for (const $v136 of it(lairs)) { const [lx,ly] = $v136; if ((math.hypot((sx - lx),(sy - ly)) < 10)) return true; } return false; })()) {
        continue;
      }
      area = (() => { const $r = []; for (let $i137 = (sy - 4), $e137 = (sy + 8); $i137 < $e137; $i137++) { const j = $i137; for (let $i138 = (sx - 4), $e138 = (sx + 8); $i138 < $e138; $i138++) { const i = $i138; $r.push([i, j]); } } return $r; })();
      if ((() => {  for (const $v139 of it(area)) { const [i,j] = $v139; if ((T(gi(self.terr, self.idx(i,j))) || T(gi(self.occ, self.idx(i,j))))) return true; } return false; })()) {
        continue;
      }
      if (((self.reach != null) && !(() => {  for (const $v140 of it(area)) { const [i,j] = $v140; if (T(gi(self.reach, self.idx(i,j)))) return true; } return false; })())) {
        continue;
      }
      return [sx, sy];
    }
    return null;
  }
  refresh_friendly() {
    const self = this;
    self.friendly = bset('|', new S([0]), (() => { const $r = new S(); for (const $v141 of it(self.allies.items())) { const [p,a] = $v141; if (!(gi(a, "kind") === "ai")) continue; $r.add(p); } return $r; })());
    self.members = (() => { const $r = new S(); for (const $v142 of it(self.allies.items())) { const [p,a] = $v142; if (!T(a.get("mid"))) continue; $r.add(p); } return $r; })();
  }
  is_rival(owner) {
    const self = this;
    let a;
    a = self.allies.get(owner);
    return (T(a) && (has(["friend", "rhelp"], gi(a, "kind"))));
  }
  reserved(x,y,s=1,rad=RESERVED) {
    const self = this;
    let cx,cy,i,bx,by;
    if (!T(self.world)) {
      return false;
    }
    [cx,cy] = [(x + (s / 2)), (y + (s / 2))];
    for (const $v143 of it(enumerate(sl(self.starts, null, 8)))) {
      [i,[bx,by]] = $v143;
      if (((!eq(i, gi(self.world, "slot"))) && ((Math.pow(((cx - bx) - 1.5), 2) + Math.pow(((cy - by) - 1.5), 2)) < (rad * rad)))) {
        return true;
      }
    }
    return false;
  }
  member_pid(mid) {
    const self = this;
    return ((() => {  for (const $v144 of it(self.members)) { const p = $v144; if (!(eq(gi(self.allies, p).get("mid"), mid))) continue; return p; } return undefined; })() ?? null);
  }
  set_member(mid,name,slot,snap,until=0) {
    const self = this;
    let pid,new$,free,order,out,a,keys,$148,$149,$150;
    slot = int(slot);
    if ((!T(self.world) || (eq(slot, gi(self.world, "slot"))) || !(0 <= slot && slot < 8))) {
      return [null, false];
    }
    [pid,new$] = [self.member_pid(mid), false];
    if ((pid == null)) {
      free = (() => { const $r = []; for (const $v145 of it(ALLY_PIDS)) { const p = $v145; if (!(!has(self.allies, p))) continue; $r.push(p); } return $r; })();
      if (!T(free)) {
        order = self.slot_order();
        out = add((() => { const $r = []; for (const $v146 of it(order)) { const p = $v146; if (!(gi(gi(self.allies, p), "kind") === "ai")) continue; $r.push(p); } return $r; })(), (() => { const $r = []; for (const $v147 of it(order)) { const p = $v147; if (!(gi(gi(self.allies, p), "kind") === "rhelp")) continue; $r.push(p); } return $r; })());
        if (!T(out)) {
          return [null, false];
        }
        self.remove_ally(gi(out, (-1)));
        free = [gi(out, (-1))];
      }
      [pid,new$] = [gi(free, 0), true];
      si(self.allies, pid, mkdict(null, [["kind", "friend"], ["name", sl(str(name), null, 24)], ["pin", null], ["t", round(self.time,1)], ["base", list(gi(self.starts, slot))], ["lead", null], ["mid", mid], ["slot", slot], ["snap", null], ["until", 0], ["dirty", false]]));
      gi(self.players, pid).__init__(pid);
      si(self.main, pid, null);
      self.refresh_friendly();
    }
    a = gi(self.allies, pid);
    [$149,$150] = [sl(str(name), null, 24), float((T($148 = until) ? $148 : 0))];
    si(a, "name", $149);
    si(a, "until", $150);
    if ((T(snap) && ((gi(a, "snap") == null) || (snap.get("ts",0) > gi(a, "snap").get("ts",0))))) {
      keys = ["b", "w", "a", "q", "tier", "wt"];
      if (((gi(a, "snap") == null) || (() => {  for (const $v151 of it(keys)) { const k = $v151; if ((!eq(gi(a, "snap").get(k), snap.get(k)))) return true; } return false; })())) {
        si(a, "dirty", true);
      }
      si(a, "snap", snap);
    }
    self.check_truce();
    return [pid, new$];
  }
  drop_member(mid) {
    const self = this;
    let pid,p;
    pid = self.member_pid(mid);
    if ((pid != null)) {
      pop(self.sieges,pid,null);
      for (const $v152 of it((() => { const $r = []; for (const $v153 of it(self.allies.items())) { const [p,a] = $v153; if (!(eq(a.get("lead"), pid))) continue; $r.push(p); } return $r; })())) {
        p = $v152;
        self.remove_ally(p);
      }
      self.remove_ally(pid);
      self.recount();
    }
  }
  check_truce() {
    const self = this;
    let now;
    now = time.time();
    self.truce = (() => { const $r = new S(); for (const $v154 of it(self.members)) { const p = $v154; if (!((gi(self.allies, p).get("until",0) > now) && (!has(self.sieges, p)))) continue; $r.add(p); } return $r; })();
  }
  near_member(pid,rad) {
    const self = this;
    let bx,by;
    [bx,by] = gi(gi(self.allies, pid), "base");
    return (() => { const $r = []; for (const $v155 of it(self.units(0))) { const u = $v155; if (!((Math.abs(((u.x - bx) - 1.5)) <= rad) && (Math.abs(((u.y - by) - 1.5)) <= rad))) continue; $r.push(u); } return $r; })();
  }
  place_fort(pid) {
    const self = this;
    let a,e,snap,bx,by,p,h,typ,dx,dy,tier,hc,left,lvl,cnt,_,u,$158;
    a = gi(self.allies, pid);
    si(a, "dirty", false);
    for (const $v156 of it((() => { const $r = []; for (const $v157 of it(self.ents.values())) { const e = $v157; if (!(eq(e.owner, pid))) continue; $r.push(e); } return $r; })())) {
      e = $v156;
      self.kill(e,null);
    }
    si(self.main, pid, null);
    snap = (T($158 = a.get("snap")) ? $158 : new D([]));
    if ((int(snap.get("tier",0)) < 1)) {
      return null;
    }
    [bx,by] = gi(a, "base");
    p = gi(self.players, pid);
    p.__init__(pid);
    p.res = (() => { let $160; const $r = new D(); for (const $v159 of it(RES)) { const k = $v159; $r.set(k, Math.max(0,int((T($160 = snap.get("res")) ? $160 : new D([])).get(k,0)))); } return $r; })();
    p.wall_tier = Math.max(1,Math.min(TIER_MAX,int(snap.get("wt",1))));
    h = self.fort_bld(pid,"hort",bx,by,gi(snap, "tier"));
    if ((h == null)) {
      return null;
    }
    si(self.main, pid, h.id);
    for (const $v161 of it(snap.get("b",[]))) {
      [typ,dx,dy,tier] = $v161;
      if (((has(BLDS, typ)) && (!has(["hort", "lair", "mauer", "tor"], typ)))) {
        self.fort_bld(pid,typ,(bx + int(dx)),(by + int(dy)),tier);
      }
    }
    for (const $v162 of it(snap.get("w",[]))) {
      [dx,dy] = $v162;
      self.fort_bld(pid,"mauer",(bx + int(dx)),(by + int(dy)),p.wall_tier);
    }
    for (const $v163 of it(snap.get("b",[]))) {
      [typ,dx,dy,tier] = $v163;
      if ((typ === "tor")) {
        self.fort_bld(pid,"tor",(bx + int(dx)),(by + int(dy)),p.wall_tier);
      }
    }
    [hc,left] = [h.center(), 40];
    for (const $v164 of it(snap.get("a",[]))) {
      [typ,lvl,cnt] = $v164;
      if ((!has(ARMY, typ))) {
        continue;
      }
      for (let $i165 = 0, $e165 = Math.min(int(cnt),left); $i165 < $e165; $i165++) {
        _ = $i165;
        left = (left - 1);
        u = self.spawn_near(h,typ,Math.max(1,Math.min(TIER_MAX,int(lvl))),9);
        if (T(u)) {
          [u.home,u.leash] = [hc, 15.0];
        }
      }
    }
    if (T(snap.get("q"))) {
      u = self.spawn_near(h,"luna",h.tier,6);
      if (T(u)) {
        [u.home,u.leash] = [hc, 10.0];
      }
    }
    self.recount();
  }
  fort_bld(pid,typ,x,y,tier) {
    const self = this;
    let s,water,area,c,b;
    s = gi(gi(BLDS, typ), "size");
    water = T(gi(BLDS, typ).get("water"));
    area = (() => { const $r = []; for (let $i166 = 0, $e166 = s; $i166 < $e166; $i166++) { const j = $i166; for (let $i167 = 0, $e167 = s; $i167 < $e167; $i167++) { const i = $i167; $r.push([add(x, i), add(y, j)]); } } return $r; })();
    if ((() => {  for (const $v168 of it(area)) { const c = $v168; if ((!T(self.inb(...it(c))) || (!eq(T(gi(self.terr, self.idx(...it(c)))), water)) || T(gi(self.occ, self.idx(...it(c)))))) return true; } return false; })()) {
      return null;
    }
    for (const $v169 of it(area)) {
      c = $v169;
      if ((has(self.res, c))) {
        self.remove_res(c);
        self.events.append(["res", c]);
      }
    }
    b = self.add_bld(typ,pid,x,y,true,undefined,true);
    b.tier = Math.max(1,Math.min(TIER_MAX,int(tier)));
    b.set_stats();
    b.hp = b.maxhp;
    b.food = b.field_cap();
    return b;
  }
  sync_helpers(pid) {
    const self = this;
    let a,want,row,x,y,tier,have,k,p,beaten,area,$171,$172;
    a = gi(self.allies, pid);
    want = new D([]);
    for (const $v170 of it(sl((T($171 = (T($172 = a.get("snap")) ? $172 : new D([])).get("h")) ? $171 : []), null, 7))) {
      row = $v170;
      [x,y,tier] = (() => { const $r = []; for (const $v173 of it(row)) { const v = $v173; $r.push(int(v)); } return $r; })();
      si(want, fmt("%s:%d:%d", [gi(a, "mid"), x, y]), [x, y, tier]);
    }
    have = (() => { const $r = new D(); for (const $v174 of it(self.allies.items())) { const [p,o] = $v174; if (!(eq(o.get("lead"), pid))) continue; $r.set(o.get("hkey"), p); } return $r; })();
    for (const $v175 of it(have.items())) {
      [k,p] = $v175;
      if ((!has(want, k))) {
        self.remove_ally(p);
      }
    }
    beaten = self.world.setdefault("beaten",new D([]));
    for (const $v176 of it(want.items())) {
      [k,[x,y,tier]] = $v176;
      if (((has(have, k)) || ((time.time() - beaten.get(k,0)) < (24 * 3600)))) {
        continue;
      }
      area = (() => { const $r = []; for (let $i177 = y, $e177 = (y + 3); $i177 < $e177; $i177++) { const j = $i177; for (let $i178 = x, $e178 = (x + 3); $i178 < $e178; $i178++) { const i = $i178; $r.push([i, j]); } } return $r; })();
      if (((() => {  for (const $v179 of it(area)) { const c = $v179; if ((!T(self.inb(...it(c))) || T(gi(self.terr, self.idx(...it(c)))) || T(gi(self.occ, self.idx(...it(c)))))) return true; } return false; })() || T(gi(self.vis, self.idx((x + 1),(y + 1)))) || T(self.reserved(x,y,3)))) {
        continue;
      }
      if (((() => {  for (const $v180 of it(self.allies.values())) { const o = $v180; if ((math.hypot((x - gi(gi(o, "base"), 0)),(y - gi(gi(o, "base"), 1))) < 20)) return true; } return false; })() || (math.hypot((x - gi(gi(self.base, 0), 0)),(y - gi(gi(self.base, 0), 1))) < 30))) {
        continue;
      }
      p = self.add_ally("rhelp",undefined,undefined,tier,pid,[x, y]);
      if (isinstance(p, "str")) {
        break;
      }
      si(gi(self.allies, p), "hkey", k);
    }
  }
  member_tick() {
    const self = this;
    let awake,pid,near,sg,left;
    self.check_truce();
    awake = mkset();
    for (const $v181 of it(list(self.members))) {
      pid = $v181;
      near = self.near_member(pid,46);
      if (T(near)) {
        awake.add(pid);
      }
      sg = self.sieges.get(pid);
      if (T(sg)) {
        if ((() => {  for (const $v182 of it(self.near_member(pid,SIEGE_FAR))) { const u = $v182; if ((u.typ !== "kobold")) return true; } return false; })()) {
          si(sg, "near", self.time);
        }
        left = (() => {  for (const $v183 of it(self.blds(pid))) { const b = $v183; if ((!has(WALLS, b.typ))) return true; } return false; })();
        if ((!T(left) || ((self.time - gi(sg, "near")) > 10) || ((self.time - gi(sg, "t0")) > SIEGE_TIME))) {
          self.end_siege(pid);
        }
      } else if ((T(gi(gi(self.allies, pid), "dirty")) && !T(self.near_member(pid,(FORT_R + 5))))) {
        self.place_fort(pid);
        self.sync_helpers(pid);
      }
    }
    self.awake = awake;
  }
  start_siege(pid) {
    const self = this;
    let total;
    if ((has(self.sieges, pid))) {
      return null;
    }
    total = sum((() => { const $r = []; for (const $v184 of it(self.blds(pid))) { const b = $v184; if (!(!has(WALLS, b.typ))) continue; $r.push(1); } return $r; })());
    si(self.sieges, pid, mkdict(null, [["t0", self.time], ["near", self.time], ["total", Math.max(1,total)], ["lost", 0], ["loot", new D([])]]));
    self.msg(0,fmt("⚔️ Angriff auf die Festung von %s! Du hast %d Minuten.", [gi(gi(self.allies, pid), "name"), Math.floor(SIEGE_TIME / 60)]));
  }
  siege_pct(pid) {
    const self = this;
    let sg,left;
    sg = gi(self.sieges, pid);
    left = sum((() => { const $r = []; for (const $v185 of it(self.blds(pid))) { const b = $v185; if (!(!has(WALLS, b.typ))) continue; $r.push(1); } return $r; })());
    return [Math.max(0.0,Math.min(1.0,((gi(sg, "total") - left) / gi(sg, "total")))), left];
  }
  end_siege(pid) {
    const self = this;
    let a,pct,left,sg,nest,stars,frac,res,loot,k,got,h,us,$186,$187;
    a = gi(self.allies, pid);
    [pct,left] = self.siege_pct(pid);
    sg = pop(self.sieges,pid);
    nest = (gi(self.main, pid) == null);
    stars = add(add(((pct >= 0.5) ? 1 : 0), (T(nest) ? 1 : 0)), ((left === 0) ? 1 : 0));
    frac = (T(stars) ? (0.2 * pct) : (0.05 * pct));
    res = (T($186 = (T($187 = a.get("snap")) ? $187 : new D([])).get("res")) ? $186 : new D([]));
    loot = new D([]);
    for (const $v188 of it(RES)) {
      k = $v188;
      got = gi(sg, "loot").get(k,0);
      si(loot, k, Math.max(got,Math.min(4000,int((int(res.get(k,0)) * frac)))));
      si(gi(self.players, 0).res, k, (gi(gi(self.players, 0).res, k) + (gi(loot, k) - got)));
    }
    si(a, "dirty", true);
    si(a, "until", add(time.time(), ((pct > 0) ? (6 * 3600) : (T(gi(sg, "lost")) ? 1800 : 0))));
    self.check_truce();
    if ((has(self.truce, pid))) {
      h = self.main_nest(0);
      us = (() => { const $r = []; for (const $v189 of it(self.near_member(pid,46))) { const u = $v189; if (!((has(ARMY, u.typ)) || (u.typ === "luna"))) continue; $r.push(u); } return $r; })();
      if ((T(h) && T(us))) {
        self.cmd_move(us,...it(h.center()));
      }
    }
    self.events.append(["siege_end", gi(a, "mid"), gi(a, "name"), mkdict(null, [["stars", stars], ["pct", pct], ["nest", nest], ["loot", loot], ["lost", gi(sg, "lost")], ["time", (self.time - gi(sg, "t0"))]])]);
  }
  end_sieges() {
    const self = this;
    let pid;
    for (const $v190 of it(list(self.sieges))) {
      pid = $v190;
      self.end_siege(pid);
    }
  }
  add_ally(kind="ai",name=null,pin=null,tier=null,lead=null,spot=null) {
    const self = this;
    let free,pid,bx,by,e,ex,ey,y,x,names,p,h,cap,_,col,$193,$194,$201;
    if ((self.mode !== "realm")) {
      return "Geht nur im eigenen Reich.";
    }
    free = (() => { const $r = []; for (const $v191 of it(ALLY_PIDS)) { const p = $v191; if (!(!has(self.allies, p))) continue; $r.push(p); } return $r; })();
    if (!T(free)) {
      return "Alle 8 Plätze sind schon belegt.";
    }
    if ((T(pin) && (() => {  for (const $v192 of it(self.allies.values())) { const a = $v192; if ((eq(a.get("pin"), pin))) return true; } return false; })())) {
      return fmt("%s ist schon in deiner Welt.", [(T($193 = name) ? $193 : "Dieser Freund")]);
    }
    spot = (T($194 = spot) ? $194 : self.ally_spot(kind));
    if (!T(spot)) {
      return "Auf der Karte ist kein Platz mehr frei.";
    }
    pid = gi(free, 0);
    [bx,by] = spot;
    for (const $v195 of it((() => { const $r = []; for (const $v196 of it(self.ents.values())) { const e = $v196; if (!(e.owner === 2)) continue; $r.push(e); } return $r; })())) {
      e = $v195;
      [ex,ey] = e.center();
      if ((math.hypot((ex - bx),(ey - by)) < 22)) {
        self.kill(e,null);
      }
    }
    for (let $i197 = (by - 4), $e197 = (by + 8); $i197 < $e197; $i197++) {
      y = $i197;
      for (let $i198 = (bx - 4), $e198 = (bx + 8); $i198 < $e198; $i198++) {
        x = $i198;
        if ((T(self.inb(x,y)) && !T(gi(self.occ, self.idx(x,y))))) {
          self.remove_res([x, y]);
          self.update_pas(x,y);
        }
      }
    }
    self.pcache.clear();
    names = (() => { const $r = []; for (const $v199 of it(self.allies.values())) { const a = $v199; $r.push(gi(a, "name")); } return $r; })();
    if (!T(name)) {
      name = ((() => {  for (const $v200 of it(ALLY_NAMES)) { const nm = $v200; if (!(!has(names, nm))) continue; return nm; } return undefined; })() ?? "Verbündete");
    }
    si(self.allies, pid, mkdict(null, [["kind", kind], ["name", sl(name, null, 24)], ["pin", pin], ["t", round(self.time,1)], ["base", [bx, by]], ["lead", lead]]));
    self.refresh_friendly();
    p = gi(self.players, pid);
    p.__init__(pid);
    p.res = new D([["nahrung", 300], ["holz", 300], ["gold", 150], ["kristall", 60]]);
    h = self.add_bld("hort",pid,bx,by,true);
    cap = add(self.nest_tier(0), ((kind === "friend") ? 1 : 0));
    h.tier = Math.max(1,Math.min(TIER_MAX,cap,(T($201 = tier) ? $201 : Math.max(1,(self.nest_tier(0) - 1)))));
    h.set_stats();
    h.hp = h.maxhp;
    si(self.main, pid, h.id);
    for (let $i202 = 0, $e202 = 4; $i202 < $e202; $i202++) {
      _ = $i202;
      self.spawn_near(h,"kobold",h.tier);
    }
    for (let $i203 = 0, $e203 = (2 + Math.floor(h.tier / 4)); $i203 < $e203; $i203++) {
      _ = $i203;
      self.spawn_near(h,"welpe",h.tier);
    }
    si(self.ally_ai, pid, new AllyAI(self,pid));
    self.recount();
    self.events.append(["ally", pid, kind]);
    col = gi(gi(SLOT_COLORS, (self.slot_of(pid) - 1)), 0);
    if ((kind === "rhelp")) {
    } else if ((kind === "friend")) {
      self.msg(0,fmt("⚔️ %s (%s, Platz %d) ist auf deiner Welt aufgetaucht – ein Rivale! Schütze dein Reich.", [name, col, self.slot_of(pid)]));
    } else {
      self.msg(0,fmt("🤝 %s (%s, Platz %d) ist deiner Welt beigetreten und hilft dir!", [name, col, self.slot_of(pid)]));
    }
    return pid;
  }
  ally_alive(pid) {
    const self = this;
    return ((gi(self.main, pid) != null) || (() => {  for (const $v204 of it(self.units(pid))) { const _ = $v204; if (true) return true; } return false; })());
  }
  remove_ally(pid) {
    const self = this;
    let e,a;
    for (const $v205 of it((() => { const $r = []; for (const $v206 of it(self.ents.values())) { const e = $v206; if (!(eq(e.owner, pid))) continue; $r.push(e); } return $r; })())) {
      e = $v205;
      self.kill(e,null);
    }
    pop(self.allies,pid,null);
    pop(self.ally_ai,pid,null);
    for (const $v207 of it(self.allies.values())) {
      a = $v207;
      if ((eq(a.get("lead"), pid))) {
        si(a, "lead", null);
      }
    }
    si(self.main, pid, null);
    self.refresh_friendly();
  }
  rebuild_grid() {
    const self = this;
    let g,e;
    g = new D([]);
    for (const $v208 of it(self.ents.values())) {
      e = $v208;
      if ((e.cat === "u")) {
        g.setdefault([(int(e.x) >> 3), (int(e.y) >> 3)],new D([])).setdefault(e.owner,[]).append(e);
      }
    }
    self.ugrid = g;
  }
  enemies_near(e,rad,units_only=false) {
    const self = this;
    let x,y,found,ents,cy,cx,cell,ow,lst,o,d,bid,ox,oy,out;
    [x,y] = e.center();
    found = new D([]);
    ents = self.ents;
    for (let $i209 = (int(((y - rad) - 2)) >> 3), $e209 = ((int((add(y, rad) + 2)) >> 3) + 1); $i209 < $e209; $i209++) {
      cy = $i209;
      for (let $i210 = (int(((x - rad) - 2)) >> 3), $e210 = ((int((add(x, rad) + 2)) >> 3) + 1); $i210 < $e210; $i210++) {
        cx = $i210;
        cell = self.ugrid.get([cx, cy]);
        if ((cell != null)) {
          for (const $v211 of it(cell.items())) {
            [ow,lst] = $v211;
            if (!T(self.foe(ow,e.owner))) {
              continue;
            }
            for (const $v212 of it(lst)) {
              o = $v212;
              if ((!has(ents, o.id))) {
                continue;
              }
              d = math.hypot((o.x - x),(o.y - y));
              if ((d <= rad)) {
                si(found, o.id, [d, o]);
              }
            }
          }
        }
        if (T(units_only)) {
          continue;
        }
        for (const $v213 of it(self.bgrid.get([cx, cy],[]))) {
          bid = $v213;
          o = ents.get(bid);
          if (((o == null) || !T(self.foe(o.owner,e.owner)) || (has(found, bid)))) {
            continue;
          }
          [ox,oy] = o.center();
          d = (math.hypot((ox - x),(oy - y)) - (o.size / 2));
          if ((d <= rad)) {
            si(found, bid, [(d + 3), o]);
          }
        }
      }
    }
    out = sorted(found.values(), {key: ((t) => { return gi(t, 0); })});
    return (() => { const $r = []; for (const $v214 of it(out)) { const [,o] = $v214; $r.push(o); } return $r; })();
  }
  wounded_near(e,rad) {
    const self = this;
    let out,cy,cx,cell,ow,lst,o;
    out = [];
    for (let $i215 = (int((e.y - rad)) >> 3), $e215 = ((int(add(e.y, rad)) >> 3) + 1); $i215 < $e215; $i215++) {
      cy = $i215;
      for (let $i216 = (int((e.x - rad)) >> 3), $e216 = ((int(add(e.x, rad)) >> 3) + 1); $i216 < $e216; $i216++) {
        cx = $i216;
        cell = self.ugrid.get([cx, cy]);
        if ((cell == null)) {
          continue;
        }
        for (const $v217 of it(cell.items())) {
          [ow,lst] = $v217;
          if (((!eq(ow, e.owner)) && !((has(self.friendly, ow)) && (has(self.friendly, e.owner))))) {
            continue;
          }
          for (const $v218 of it(lst)) {
            o = $v218;
            if (((o.hp < o.maxhp) && (!eq(o.id, e.id)) && (has(self.ents, o.id)) && (math.hypot((o.x - e.x),(o.y - e.y)) <= rad))) {
              out.append([(o.hp / o.maxhp), o]);
            }
          }
        }
      }
    }
    sort(out, {key: ((t) => { return gi(t, 0); })});
    return (() => { const $r = []; for (const $v219 of it(out)) { const [,o] = $v219; $r.push(o); } return $r; })();
  }
  find_node(x,y,kind,rad=10) {
    const self = this;
    let best,bd,n,pas,res,cy,cx,t,node,d,rx,ry;
    [best,bd] = [null, 1000000000.0];
    [n,pas] = [self.N, self.pas];
    res = self.res;
    for (let $i220 = (int((y - rad)) >> 3), $e220 = ((int(add(y, rad)) >> 3) + 1); $i220 < $e220; $i220++) {
      cy = $i220;
      for (let $i221 = (int((x - rad)) >> 3), $e221 = ((int(add(x, rad)) >> 3) + 1); $i221 < $e221; $i221++) {
        cx = $i221;
        for (const $v222 of it(self.rgrid.get([cx, cy],[]))) {
          t = $v222;
          node = res.get(t);
          if (((node == null) || (!eq(gi(gi(NODES, gi(node, 0)), 0), kind)))) {
            continue;
          }
          d = math.hypot((gi(t, 0) - x),(gi(t, 1) - y));
          if (((d < bd) && (d <= rad))) {
            [rx,ry] = t;
            if ((() => { let $224,$225;  for (const $v223 of it(sl(NB, null, 4))) { const [dx,dy,] = $v223; if (((0 <= ($224 = add(rx, dx)) && $224 < n) && (0 <= ($225 = add(ry, dy)) && $225 < n) && T(gi(pas, add(add((add(ry, dy) * n), rx), dx))))) return true; } return false; })()) {
              [best,bd] = [t, d];
            }
          }
        }
      }
    }
    return best;
  }
  msg(pid,text) {
    const self = this;
    if ((pid === 0)) {
      self.events.append(["msg", text]);
    }
  }
  gate_spot(x,y,pid=0) {
    const self = this;
    let o,dx,dy,n;
    if (!T(self.inb(x,y))) {
      return null;
    }
    o = self.ents.get(gi(self.occ, self.idx(x,y)));
    if ((o != null)) {
      return (((o.cat === "b") && (o.typ === "mauer") && (eq(o.owner, pid))) ? "replace" : null);
    }
    for (const $v226 of it([[1, 0], [(-1), 0], [0, 1], [0, (-1)]])) {
      [dx,dy] = $v226;
      if (T(self.inb(add(x, dx),add(y, dy)))) {
        n = self.ents.get(gi(self.occ, self.idx(add(x, dx),add(y, dy))));
        if (((n != null) && (n.cat === "b") && (has(WALLS, n.typ)) && (eq(n.owner, pid)))) {
          return "free";
        }
      }
    }
    return null;
  }
  free_tile(x,y,pid=0) {
    const self = this;
    let k;
    if ((!T(self.inb(x,y)) || (x < 1) || (y < 1) || (x > (self.N - 2)) || (y > (self.N - 2)))) {
      return false;
    }
    k = self.idx(x,y);
    return !(T(gi(self.terr, k)) || (has(self.res, [x, y])) || T(gi(self.occ, k)) || ((pid === 0) && !T(gi(self.seen, k))));
  }
  gate_check(t1,t2,pid=0) {
    const self = this;
    let spots,x,y,s;
    if (((t1 == null) || (t2 == null) || ((Math.abs((gi(t1, 0) - gi(t2, 0))) + Math.abs((gi(t1, 1) - gi(t2, 1)))) !== 1))) {
      return "Zieh das Tor über 2 Felder der Mauer (gerade, nebeneinander).";
    }
    spots = (() => { const $r = []; for (const $v227 of it([t1, t2])) { const [x,y] = $v227; $r.push(self.gate_spot(x,y,pid)); } return $r; })();
    if (!any(spots)) {
      return "Ein Tor geht nur in eine Mauer oder direkt daneben – baue zuerst eine Mauer.";
    }
    for (const $v228 of it(zip([t1, t2],spots))) {
      [[x,y],s] = $v228;
      if (((s !== "replace") && !T(self.free_tile(x,y,pid)))) {
        return "Dort ist kein Platz für das Tor.";
      }
    }
    return null;
  }
  cmd_build_gate(workers,t1,t2,pid=0) {
    const self = this;
    let err,cost,x,y,o,c,s,a,b,i,u,$229;
    err = (T($229 = self.build_check("tor",pid)) ? $229 : self.gate_check(t1,t2,pid));
    if (T(err)) {
      return err;
    }
    cost = gi(gi(BLDS, "tor"), "cost");
    if (!T(gi(self.players, pid).afford(cost))) {
      return fmt("Nicht genug Rohstoffe (%s).", [cost_text(cost)]);
    }
    [t1,t2] = sorted([list(t1), list(t2)], {});
    for (const $v230 of it([t1, t2])) {
      [x,y] = $v230;
      o = self.ents.get(gi(self.occ, self.idx(x,y)));
      if ((o != null)) {
        di(self.ents, o.id);
        si(self.occ, self.idx(x,y), 0);
        for (const $v231 of it(self.cells(o))) {
          c = $v231;
          s = self.bgrid.get(c);
          if (T(s)) {
            s.discard(o.id);
          }
        }
        self.update_pas(x,y);
        self.events.append(["die", o]);
      }
    }
    gi(self.players, pid).pay(cost);
    a = self.add_bld("tor",pid,gi(t1, 0),gi(t1, 1));
    b = self.add_bld("tor",pid,gi(t2, 0),gi(t2, 1));
    [a.kids,b.kids] = [[b.id], [a.id]];
    for (const $v232 of it(enumerate((() => { const $r = []; for (const $v233 of it(workers)) { const w = $v233; if (!(has(BUILDERS, w.typ))) continue; $r.push(w); } return $r; })()))) {
      [i,u] = $v232;
      [u.order,u.resume] = [["build", ((mod(i, 2) === 0) ? a : b).id], null];
    }
    return [a, b];
  }
  gate_mate(b) {
    const self = this;
    let m,dx,dy,o,om;
    m = (T(b.kids) ? self.ents.get(gi(b.kids, 0)) : null);
    if (((m != null) && (m.typ === "tor") && (eq(m.owner, b.owner)) && ((Math.abs((m.x - b.x)) + Math.abs((m.y - b.y))) === 1))) {
      return m;
    }
    for (const $v234 of it([[(-1), 0], [1, 0], [0, (-1)], [0, 1]])) {
      [dx,dy] = $v234;
      if (T(self.inb(add(b.x, dx),add(b.y, dy)))) {
        o = self.ents.get(gi(self.occ, self.idx(add(b.x, dx),add(b.y, dy))));
        if (((o != null) && (o.typ === "tor") && (eq(o.owner, b.owner)) && (o !== b))) {
          om = (T(o.kids) ? self.ents.get(gi(o.kids, 0)) : null);
          if (((om == null) || (om === b) || (om.typ !== "tor"))) {
            [b.kids,o.kids] = [[o.id], [b.id]];
            return o;
          }
        }
      }
    }
    return null;
  }
  gate_lift(b,now) {
    const self = this;
    let m,cx,cy,mx,my,reach,want,lift,dt,step;
    m = self.gate_mate(b);
    [cx,cy] = b.center();
    if ((m != null)) {
      if (([m.x, m.y] < [b.x, b.y])) {
        return self.gate_lift(m,now);
      }
      [mx,my] = m.center();
      [cx,cy] = [(add(cx, mx) / 2), (add(cy, my) / 2)];
    }
    reach = ((m != null) ? 2.4 : 1.9);
    want = ((T(b.done) && ((m == null) || T(m.done)) && (() => {  for (const $v235 of it(self.units(b.owner))) { const u = $v235; if ((!T(u.d.get("fly")) && (Math.abs((u.x - cx)) < reach) && (Math.abs((u.y - cy)) < reach))) return true; } return false; })()) ? 1.0 : 0.0);
    lift = getattr(b,"lift",0.0);
    dt = Math.min(0.2,Math.max(0.0,(now - getattr(b,"lift_t",now))));
    b.lift_t = now;
    step = (dt * ((want > lift) ? 1.4 : 0.9));
    b.lift = ((want > lift) ? Math.min(want,add(lift, step)) : Math.max(want,(lift - step)));
    return b.lift;
  }
  can_place(typ,x,y,pid=0) {
    const self = this;
    let spot,s,water,j,i,tx,ty,k;
    if ((typ === "tor")) {
      spot = self.gate_spot(x,y,pid);
      if ((spot == null)) {
        return false;
      }
      if ((spot === "replace")) {
        return true;
      }
    }
    s = gi(gi(BLDS, typ), "size");
    water = T(gi(BLDS, typ).get("water"));
    for (let $i236 = 0, $e236 = s; $i236 < $e236; $i236++) {
      j = $i236;
      for (let $i237 = 0, $e237 = s; $i237 < $e237; $i237++) {
        i = $i237;
        [tx,ty] = [add(x, i), add(y, j)];
        if ((!T(self.inb(tx,ty)) || (tx < 1) || (ty < 1) || (tx > (self.N - 2)) || (ty > (self.N - 2)))) {
          return false;
        }
        k = self.idx(tx,ty);
        if (((!eq(T(gi(self.terr, k)), water)) || (has(self.res, [tx, ty])) || T(gi(self.occ, k)))) {
          return false;
        }
        if (((pid === 0) && !T(gi(self.seen, k)))) {
          return false;
        }
      }
    }
    if ((T(water) && !T(self.shore(x,y,s)))) {
      return false;
    }
    return !T(self.reserved(x,y,s));
  }
  shore(x,y,s) {
    const self = this;
    return (() => {  for (let $i238 = (y - 1), $e238 = (add(y, s) + 1); $i238 < $e238; $i238++) { const ty = $i238; for (let $i239 = (x - 1), $e239 = (add(x, s) + 1); $i239 < $e239; $i239++) { const tx = $i239; if (!!((x <= tx && tx < add(x, s)) && (y <= ty && ty < add(y, s)))) continue; if ((T(self.inb(tx,ty)) && T(gi(self.pas, self.idx(tx,ty))))) return true; } } return false; })();
  }
  boat(b) {
    const self = this;
    let t,cx,cy,tx,ty,a,q,go,near,k,$240;
    t = getattr(b,"boat_t",null);
    if (((t == null) || !(t <= ($240 = self.time) && $240 < (t + 12)))) {
      [b.boat_t,b.boat_spot] = [self.time, self.find_boat(b)];
    }
    if ((b.boat_spot == null)) {
      return null;
    }
    [cx,cy] = b.center();
    [tx,ty] = b.boat_spot;
    a = math.atan2((ty - cy),(tx - cx));
    q = (b.food / FISH_TIME);
    go = ((q < 0.25) ? (q / 0.25) : ((q < 0.75) ? 1 : ((1 - q) / 0.25)));
    go = Math.max(0.0,Math.min(1.0,go));
    go = ((go * go) * (3 - (2 * go)));
    near = (1.35 / Math.max(1.4,math.hypot((tx - cx),(ty - cy))));
    k = (near + ((1 - near) * go));
    return [(cx + ((tx - cx) * k)), (cy + ((ty - cy) * k)), add(a, ((q >= 0.75) ? math.pi : 0)), (0.25 <= q && q < 0.75)];
  }
  find_boat(b) {
    const self = this;
    let cx,cy,own,free,best,i,a,c,s,r,$246;
    [cx,cy] = b.center();
    own = mkset(b.tiles());
    free = function(x,y) {
      let t,$241,$242,$243;
      t = [int(math.floor(x)), int(math.floor(y))];
      return (T($243 = (has(own, t))) ? $243 : (T($242 = self.inb(...it(t))) ? (T($241 = gi(self.terr, self.idx(...it(t)))) ? !T(gi(self.occ, self.idx(...it(t)))) : $241) : $242));
    };
    best = null;
    for (let $i244 = 0, $e244 = 16; $i244 < $e244; $i244++) {
      i = $i244;
      a = ((mod((i + (b.id * 5)), 16) * math.pi) / 8);
      [c,s] = [math.cos(a), math.sin(a)];
      r = 0.0;
      while (((r < 4.2) && (() => {  for (const $v245 of it([(-0.4), 0, 0.4])) { const w = $v245; if (!T(free(((cx + (c * (r + 0.5))) - (s * w)),((cy + (s * (r + 0.5))) + (c * w))))) return false; } return true; })())) {
        r = (r + 0.25);
      }
      if (((r >= 1.9) && ((best == null) || (r > (gi(best, 0) + 0.3))))) {
        best = [r, (cx + (c * (r - 0.15))), (cy + (s * (r - 0.15)))];
      }
    }
    return (T($246 = best) ? sl(best, 1, null) : $246);
  }
  build_check(typ,pid=0) {
    const self = this;
    let p,d,a;
    p = gi(self.players, pid);
    d = gi(BLDS, typ);
    if ((T(d.get("unique")) || T(d.get("lair")))) {
      return "Davon gibt es nur eins.";
    }
    if ((gi(d, "age") > p.age)) {
      a = gi(AGES, gi(d, "age"));
      return fmt("Braucht Nest-Tier %d (%s).", [gi(a, 2), gi(a, 0)]);
    }
    if (!T(p.afford(gi(d, "cost")))) {
      return fmt("Nicht genug Rohstoffe (%s).", [cost_text(gi(d, "cost"))]);
    }
    return null;
  }
  cmd_build(workers,typ,x,y,pid=0) {
    const self = this;
    let err,old,c,s,b,u;
    err = self.build_check(typ,pid);
    if (T(err)) {
      return err;
    }
    if (!T(self.can_place(typ,x,y,pid))) {
      if ((typ === "tor")) {
        return "Ein Tor geht nur in eine Mauer oder direkt daneben – baue zuerst eine Mauer.";
      }
      if (T(self.reserved(x,y,gi(gi(BLDS, typ), "size")))) {
        return "🌍 Dieser Platz gehört einem Mitspieler – hier kannst du nicht bauen.";
      }
      if (T(gi(BLDS, typ).get("water"))) {
        return "🎣 Eine Fischerhütte steht im See: Setz sie ganz aufs Wasser, direkt ans Ufer.";
      }
      return "Dort ist kein Platz.";
    }
    if (((typ === "tor") && (self.gate_spot(x,y,pid) === "replace"))) {
      old = gi(self.ents, gi(self.occ, self.idx(x,y)));
      di(self.ents, old.id);
      si(self.occ, self.idx(x,y), 0);
      for (const $v247 of it(self.cells(old))) {
        c = $v247;
        s = self.bgrid.get(c);
        if (T(s)) {
          s.discard(old.id);
        }
      }
      self.update_pas(x,y);
      self.events.append(["die", old]);
    }
    gi(self.players, pid).pay(gi(gi(BLDS, typ), "cost"));
    b = self.add_bld(typ,pid,x,y);
    for (const $v248 of it(workers)) {
      u = $v248;
      if ((has(BUILDERS, u.typ))) {
        [u.order,u.resume] = [["build", b.id], null];
      }
    }
    return b;
  }
  cmd_build_line(workers,typ,tiles,pid=0) {
    const self = this;
    let made,err,x,y,r,u,b,_;
    [made,err] = [[], null];
    for (const $v249 of it(tiles)) {
      [x,y] = $v249;
      r = self.build_check(typ,pid);
      if (T(r)) {
        err = r;
        break;
      }
      if (!T(self.can_place(typ,x,y,pid))) {
        continue;
      }
      gi(self.players, pid).pay(gi(gi(BLDS, typ), "cost"));
      made.append(self.add_bld(typ,pid,x,y));
    }
    if (T(made)) {
      for (const $v250 of it(workers)) {
        u = $v250;
        if ((has(BUILDERS, u.typ))) {
          [b,_] = self.nearest(u.x,u.y,made);
          [u.order,u.resume] = [["build", b.id], null];
        }
      }
    }
    return [len(made), err];
  }
  cmd_train(b,typ) {
    const self = this;
    let p,d,a;
    p = gi(self.players, b.owner);
    d = gi(UNITS, typ);
    if ((!T(b.done) || (!has(b.d.get("train",[]), typ)))) {
      return "Geht hier nicht.";
    }
    if ((gi(d, "age") > p.age)) {
      a = gi(AGES, gi(d, "age"));
      return fmt("Braucht Nest-Tier %d (%s).", [gi(a, 2), gi(a, 0)]);
    }
    if ((b.upg != null)) {
      return "Während des Ausbaus wird nicht ausgebildet.";
    }
    if (T(self.lab_of(b))) {
      return "Während geforscht wird, wird nicht ausgebildet.";
    }
    if ((len(b.queue) >= 6)) {
      return "Die Warteschlange ist voll.";
    }
    if (!T(p.afford(gi(d, "cost")))) {
      return fmt("Nicht genug Rohstoffe (%s).", [cost_text(gi(d, "cost"))]);
    }
    p.pay(gi(d, "cost"));
    b.queue.append(typ);
    return null;
  }
  cmd_cancel(b,k=(-1)) {
    const self = this;
    let typ,p,r,v;
    if (T(b.queue)) {
      typ = pop(b.queue,k);
      p = gi(self.players, b.owner);
      for (const $v251 of it(gi(gi(UNITS, typ), "cost").items())) {
        [r,v] = $v251;
        si(p.res, r, iadd(gi(p.res, r), v));
      }
      if ((has([0, ((-len(b.queue)) - 1)], k))) {
        b.tprog = 0;
      }
    }
  }
  upg_tier(b) {
    const self = this;
    return ((has(WALLS, b.typ)) ? gi(self.players, b.owner).wall_tier : b.tier);
  }
  upg_busy(b) {
    const self = this;
    return ((has(WALLS, b.typ)) ? (gi(self.players, b.owner).wall_upg != null) : (b.upg != null));
  }
  upg_check(b) {
    const self = this;
    let p,t,need,where,cost;
    p = gi(self.players, b.owner);
    if (T(b.d.get("lair"))) {
      return [null, "Monsterhöhlen kann man nicht ausbauen."];
    }
    if (!T(b.done)) {
      return [null, "Erst fertig bauen."];
    }
    t = self.upg_tier(b);
    if ((t >= TIER_MAX)) {
      return [null, fmt("Schon auf Tier %d – höher geht es nicht.", [TIER_MAX])];
    }
    if (T(self.upg_busy(b))) {
      return [null, ((has(WALLS, b.typ)) ? "Die Mauern werden schon verstärkt." : "Wird schon ausgebaut.")];
    }
    if (((b.typ !== "hort") && (t >= self.nest_tier(b.owner)))) {
      return [null, fmt("Baue zuerst das Drachennest auf Tier %d aus.", [(t + 1)])];
    }
    need = self.tech_gate(b,t);
    if (T(need)) {
      where = (((!eq(gi(gi(TECHS, need), "at"), b.typ)) && (has(WALLS, b.typ))) ? "im Drachennest" : "hier");
      return [null, fmt("🔬 Erforsche zuerst „%s“ %s, dann geht es über Tier %d hinaus.", [gi(gi(TECHS, need), "name"), where, t])];
    }
    if (T(self.lab_of(b))) {
      return [null, "Hier wird gerade geforscht."];
    }
    cost = upg_cost(((has(WALLS, b.typ)) ? "mauer" : b.typ),t);
    if (!T(p.afford(cost))) {
      return [cost, fmt("Für Tier %d brauchst du %s.", [(t + 1), cost_text(cost)])];
    }
    return [cost, null];
  }
  cmd_upgrade(b) {
    const self = this;
    let cost,err;
    [cost,err] = self.upg_check(b);
    if (T(err)) {
      return err;
    }
    gi(self.players, b.owner).pay(cost);
    if ((has(WALLS, b.typ))) {
      gi(self.players, b.owner).wall_upg = 0.0;
    } else {
      b.upg = 0.0;
    }
    return null;
  }
  cmd_cancel_upgrade(b) {
    const self = this;
    let p,k,v;
    p = gi(self.players, b.owner);
    if (!T(self.upg_busy(b))) {
      return null;
    }
    for (const $v252 of it(upg_cost(((has(WALLS, b.typ)) ? "mauer" : b.typ),self.upg_tier(b)).items())) {
      [k,v] = $v252;
      si(p.res, k, iadd(gi(p.res, k), v));
    }
    if ((has(WALLS, b.typ))) {
      p.wall_upg = null;
    } else {
      b.upg = null;
    }
  }
  finish_upgrade(b) {
    const self = this;
    let old_age,a;
    old_age = age_of(b.tier);
    b.upg = null;
    b.tier = Math.min(TIER_MAX,(b.tier + 1));
    b.set_stats();
    if ((b.typ === "feld")) {
      b.food = Math.min(b.field_cap(),(b.food + 50));
    }
    self.recount();
    self.events.append(["tier", b.owner, b.typ, b.tier, b.id]);
    if ((b.owner === 0)) {
      self.msg(0,fmt("⬆️ %s ist jetzt Tier %d!", [gi(b.d, "name"), b.tier]));
    }
    if (((b.typ === "hort") && (age_of(b.tier) > old_age))) {
      a = age_of(b.tier);
      self.msg(b.owner,fmt("%s Ihr seid im %s!", [gi(gi(AGES, a), 1), gi(gi(AGES, a), 0)]));
      self.events.append(["age", b.owner, a]);
    }
  }
  finish_wall_upgrade(p) {
    const self = this;
    let b;
    p.wall_upg = null;
    p.wall_tier = Math.min(TIER_MAX,(p.wall_tier + 1));
    for (const $v253 of it((() => { const $r = []; for (const $v254 of it(self.blds(p.pid))) { const b = $v254; if (!(has(WALLS, b.typ))) continue; $r.push(b); } return $r; })())) {
      b = $v253;
      b.tier = p.wall_tier;
      b.set_stats();
    }
    self.events.append(["tier", p.pid, "mauer", p.wall_tier, null]);
    self.msg(p.pid,fmt("⬆️ Alle Mauern und Tore sind jetzt Tier %d!", [p.wall_tier]));
  }
  cmd_move(units,x,y,amove=false) {
    const self = this;
    let tx,ty,n,rad,u;
    [tx,ty] = self.passable_near(int(x),int(y));
    n = len(units);
    rad = (14 + (int(math.sqrt(n)) * 7));
    for (const $v255 of it(units)) {
      u = $v255;
      u.order = [(T(amove) ? "amove" : "move"), [tx, ty], ((n > 1) ? rad : 4)];
      u.resume = null;
    }
  }
  cmd_smart(units,target=null,tile=null) {
    const self = this;
    let pid,u,kob,rest;
    if (!T(units)) {
      return null;
    }
    pid = gi(units, 0).owner;
    if (((target != null) && T(self.foe(target.owner,pid)))) {
      for (const $v256 of it(units)) {
        u = $v256;
        [u.order,u.resume] = [["attack", target.id], null];
      }
      return null;
    }
    if (((target != null) && (target.cat === "b") && (eq(target.owner, pid)))) {
      kob = (() => { const $r = []; for (const $v257 of it(units)) { const u = $v257; if (!(has(BUILDERS, u.typ))) continue; $r.push(u); } return $r; })();
      for (const $v258 of it(kob)) {
        u = $v258;
        if ((!T(target.done) || (target.hp < target.maxhp))) {
          u.order = ["build", target.id];
        } else if ((u.typ === "luna")) {
          u.order = ["move", [int(target.x), int(target.y)], 24];
        } else if ((target.typ === "feld")) {
          u.order = ["farm", target.id];
        } else if ((T(u.carry) && (has(target.d.get("drop",[]), u.ckind)))) {
          u.order = ["drop", null];
        } else {
          u.order = ["move", [int(target.x), int(target.y)], 24];
        }
        u.resume = null;
      }
      rest = (() => { const $r = []; for (const $v259 of it(units)) { const u = $v259; if (!(!has(BUILDERS, u.typ))) continue; $r.push(u); } return $r; })();
      if (T(rest)) {
        self.cmd_move(rest,(target.x + (target.size / 2)),(add(target.y, target.size) + 0.5));
      }
      return null;
    }
    if (((tile != null) && (has(self.res, tile)))) {
      kob = (() => { const $r = []; for (const $v260 of it(units)) { const u = $v260; if (!(u.typ === "kobold")) continue; $r.push(u); } return $r; })();
      for (const $v261 of it(kob)) {
        u = $v261;
        [u.order,u.resume] = [["gather", tile], null];
      }
      rest = (() => { const $r = []; for (const $v262 of it(units)) { const u = $v262; if (!(u.typ !== "kobold")) continue; $r.push(u); } return $r; })();
      if (T(rest)) {
        self.cmd_move(rest,(gi(tile, 0) + 0.5),(gi(tile, 1) + 0.5));
      }
      return null;
    }
    if ((tile != null)) {
      self.cmd_move(units,(gi(tile, 0) + 0.5),(gi(tile, 1) + 0.5));
    }
  }
  cmd_stop(units) {
    const self = this;
    let u,$264;
    for (const $v263 of it(units)) {
      u = $v263;
      $264 = null;
      u.order = $264;
      u.resume = $264;
      u.moving = false;
    }
  }
  cmd_delete(e) {
    const self = this;
    let p,k,v;
    if (((e.cat === "b") && (T(e.d.get("unique")) || T(e.d.get("lair"))))) {
      return "Das kann man nicht abreißen.";
    }
    if (((e.cat === "b") && !T(e.done))) {
      p = gi(self.players, e.owner);
      for (const $v265 of it(gi(e.d, "cost").items())) {
        [k,v] = $v265;
        si(p.res, k, (gi(p.res, k) + Math.floor(v / 2)));
      }
    }
    self.kill(e,null);
    return null;
  }
  expendable(units) {
    const self = this;
    let out,kob,u;
    out = [];
    kob = len((() => { const $r = []; for (const $v266 of it(self.units(0))) { const u = $v266; if (!(u.typ === "kobold")) continue; $r.push(u); } return $r; })());
    for (const $v267 of it(units)) {
      u = $v267;
      if (((u.cat !== "u") || (u.owner !== 0) || (u.typ === "luna") || (!has(self.ents, u.id)))) {
        continue;
      }
      if ((u.typ === "kobold")) {
        if ((kob <= 1)) {
          continue;
        }
        kob = (kob - 1);
      }
      out.append(u);
    }
    return out;
  }
  cmd_dismiss(units) {
    const self = this;
    let gone,u;
    gone = self.expendable(units);
    for (const $v268 of it(gone)) {
      u = $v268;
      self.kill(u,null);
    }
    return len(gone);
  }
  tick(dt) {
    const self = this;
    let p,e,pid,a;
    if ((self.winner != null)) {
      return null;
    }
    self.fbudget = PATH_BUDGET;
    self.time = iadd(self.time, dt);
    for (const $v269 of it(self.players)) {
      p = $v269;
      if ((p.wall_upg != null)) {
        p.wall_upg = (p.wall_upg + (dt / upg_time(p.wall_tier)));
        if ((p.wall_upg >= 1)) {
          self.finish_wall_upgrade(p);
        }
      }
    }
    self.rebuild_grid();
    for (const $v270 of it(list(self.ents.values()))) {
      e = $v270;
      if ((!has(self.ents, e.id))) {
        continue;
      }
      if (((has(self.members, e.owner)) && (!has(self.awake, e.owner)))) {
        continue;
      }
      if ((e.cat === "u")) {
        self.update_unit(e,dt);
      } else {
        self.update_bld(e,dt);
      }
    }
    self.update_proj(dt);
    self.separate();
    self._vis_t = iadd(self._vis_t, dt);
    if ((self._vis_t >= 0.25)) {
      self._vis_t = 0;
      self.update_vis();
      self.recount();
    }
    self._ai_t = iadd(self._ai_t, dt);
    if ((self._ai_t >= 1.0)) {
      self._ai_t = 0;
      if (T(self.ai)) {
        self.ai.think();
      }
      for (const $v271 of it(list(self.ally_ai.items()))) {
        [pid,a] = $v271;
        if ((mod((int(self.time) + pid), 2) === 0)) {
          a.think();
        }
      }
      self.slow();
      self.check_end();
    }
  }
  slow() {
    const self = this;
    let p,h,due,_,pid,name,rival;
    if ((self.mode !== "realm")) {
      return null;
    }
    p = gi(self.players, 0);
    h = self.main_nest(0);
    if ((T(h) && (self.time > self.free_kob_t) && (gi(p.res, "nahrung") < 50) && !(() => {  for (const $v272 of it(self.units(0))) { const u = $v272; if ((u.typ === "kobold")) return true; } return false; })())) {
      self.free_kob_t = (self.time + 60);
      if (T(self.spawn_near(h,"kobold"))) {
        self.msg(0,"🦎 Ein Kobold ist zu deinem Nest gewandert und hilft dir!");
      }
    }
    due = (() => { const $r = []; for (const $v273 of it(self.lair_due)) { const t = $v273; if (!(t <= self.time)) continue; $r.push(t); } return $r; })();
    if (T(due)) {
      self.lair_due = (() => { const $r = []; for (const $v274 of it(self.lair_due)) { const t = $v274; if (!(t > self.time)) continue; $r.push(t); } return $r; })();
      for (const $v275 of it(due)) {
        _ = $v275;
        self.new_lair(true);
      }
    }
    if (((gi(self.main, 1) == null) && (self.glut_due != null) && (self.time >= self.glut_due))) {
      self.glut_return();
    }
    if (T(self.members)) {
      self.member_tick();
    }
    for (const $v276 of it(list(self.allies))) {
      pid = $v276;
      if ((has(self.members, pid))) {
        continue;
      }
      if (!T(self.ally_alive(pid))) {
        name = gi(gi(self.allies, pid), "name");
        if ((T(gi(self.allies, pid).get("hkey")) && T(self.world))) {
          si(self.world.setdefault("beaten",new D([])), gi(gi(self.allies, pid), "hkey"), int(time.time()));
        }
        rival = self.is_rival(pid);
        self.remove_ally(pid);
        if (T(rival)) {
          self.msg(0,fmt("🏆 Du hast %s besiegt! Der Platz ist wieder frei.", [name]));
          self.events.append(["rival_down", pid, name]);
        } else {
          self.msg(0,fmt("💔 %s wurde besiegt und hat deine Welt verlassen.", [name]));
          self.events.append(["ally_gone", pid, name]);
        }
      }
    }
  }
  glut_coins(tier) {
    const self = this;
    return Math.max(1,int(((gi(gi(DIFF, self.diff), "coins") * Math.min(5,tier)) / 5)));
  }
  glut_return() {
    const self = this;
    let e,bx,by,spot,r,dx,dy,h,_,neu,p;
    for (const $v277 of it((() => { const $r = []; for (const $v278 of it(self.ents.values())) { const e = $v278; if (!(e.owner === 1)) continue; $r.push(e); } return $r; })())) {
      e = $v277;
      self.kill(e,null);
    }
    [bx,by] = gi(self.base, 1);
    spot = null;
    for (let $i279 = 0, $e279 = 14; $i279 < $e279; $i279++) {
      r = $i279;
      for (let $i280 = (-r), $e280 = (r + 1); $i280 < $e280; $i280++) {
        dx = $i280;
        for (const $v281 of it(((Math.abs(dx) !== r) ? [(-r), r] : range((-r),(r + 1))))) {
          dy = $v281;
          if (T(self.can_place("hort",add(bx, dx),add(by, dy),1))) {
            spot = [add(bx, dx), add(by, dy)];
            break;
          }
        }
        if (T(spot)) {
          break;
        }
      }
      if (T(spot)) {
        break;
      }
    }
    if (!T(spot)) {
      self.glut_due = (self.time + 120);
      return null;
    }
    self.glut_due = null;
    h = self.add_bld("hort",1,gi(spot, 0),gi(spot, 1),true);
    si(self.main, 1, h.id);
    for (let $i282 = 0, $e282 = 3; $i282 < $e282; $i282++) {
      _ = $i282;
      self.spawn_near(h,"kobold");
    }
    self.spawn_near(h,"welpe");
    [neu,p] = [new Player(1), gi(self.players, 1)];
    [p.res,p.techs,p.lab] = [neu.res, neu.techs, neu.lab];
    [p.wall_tier,p.wall_upg] = [neu.wall_tier, neu.wall_upg];
    self.ai.t0 = self.time;
    self.ai.next_attack = add(self.time, gi(self.ai.cfg, "first"));
    self.ai.wave = gi(self.ai.cfg, "wave");
    self.recount();
    self.msg(0,fmt("🔥 Die Glutklauen sind zurück und fangen bei Tier %d neu an!", [h.tier]));
    self.events.append(["glut_back", h.tier]);
  }
  update_bld(b,dt) {
    const self = this;
    let d,tg,cx,cy,pack,cap,grow,p,n,big,job,typ,ud,u,st,kind,val;
    d = b.d;
    if ((T(d.get("wall")) || !T(b.done))) {
      return null;
    }
    if ((T(b.atk) && (b.owner !== 2))) {
      b.cool = (b.cool - dt);
      if ((b.cool <= 0)) {
        tg = (() => { const $r = []; for (const $v283 of it(self.enemies_near(b,b.rng,true))) { const o = $v283; $r.push(o); } return $r; })();
        if (T(tg)) {
          b.cool = gi(d, "cd");
          [cx,cy] = b.center();
          self.proj.append(mkdict(null, [["x", cx], ["y", cy], ["h", 1.6], ["tid", gi(tg, 0).id], ["dmg", b.atk], ["owner", b.owner], ["src", b.id]]));
        }
      }
    }
    if (T(d.get("lair"))) {
      if ((self.time >= b.spawn_t)) {
        b.spawn_t = (self.time + 40);
        b.kids = (() => { const $r = []; for (const $v284 of it(b.kids)) { const k = $v284; if (!(has(self.ents, k))) continue; $r.push(k); } return $r; })();
        pack = lair_pack(b.lvl);
        if ((len(b.kids) < len(pack))) {
          self.lair_spawn(b,gi(pack, len(b.kids)));
        }
      }
      return null;
    }
    if ((b.typ === "feld")) {
      cap = b.field_cap();
      if ((b.food < cap)) {
        grow = ((has([0, 1], b.owner)) ? (1 + (0.1 * gi(self.players, b.owner).tech_n("feld"))) : 1);
        b.food = Math.min(cap,(b.food + (((0.45 * (1 + (0.06 * (b.tier - 1)))) * grow) * dt)));
      }
    } else if ((b.typ === "fischer")) {
      b.food = iadd(b.food, dt);
      if ((b.food >= FISH_TIME)) {
        b.food = (b.food - FISH_TIME);
        p = gi(self.players, b.owner);
        n = b.catch(((has([0, 1], b.owner)) ? p.tech_n("fischer") : 0));
        big = (random.random() < 0.05);
        n = int(round((n * (T(big) ? 5 : 1))));
        si(p.res, "nahrung", iadd(gi(p.res, "nahrung"), n));
        si(gi(p.stats, "gathered"), "nahrung", iadd(gi(gi(p.stats, "gathered"), "nahrung"), n));
        self.events.append(["fish", b, n, big]);
      }
    }
    if ((b.upg != null)) {
      b.upg = (b.upg + (dt / upg_time(b.tier)));
      if ((b.upg >= 1)) {
        self.finish_upgrade(b);
      }
      return null;
    }
    job = self.lab_of(b);
    if (T(job)) {
      si(job, 1, (gi(job, 1) + (dt / gi(gi(TECHS, gi(job, 0)), "time"))));
      if ((gi(job, 1) >= 1)) {
        self.finish_research(b.owner,b.id);
      }
      return null;
    }
    p = gi(self.players, b.owner);
    if (T(b.queue)) {
      typ = gi(b.queue, 0);
      ud = gi(UNITS, typ);
      if ((add(p.pop, gi(ud, "pop")) > p.cap)) {
        if (!T(b.wait_pop)) {
          b.wait_pop = true;
          self.msg(b.owner,"🛖 Kein Platz mehr! Baue eine Wohnhöhle oder baue sie aus.");
        }
      } else {
        b.wait_pop = false;
        b.tprog = (b.tprog + ((dt / gi(ud, "time")) * (1 + (0.02 * (b.tier - 1)))));
        if ((b.tprog >= 1)) {
          b.tprog = 0;
          pop(b.queue,0);
          u = self.spawn_near(b,typ,b.tier);
          if (T(u)) {
            p.pop = iadd(p.pop, gi(ud, "pop"));
            st = gi(p.stats, "trained");
            si(st, typ, (st.get(typ,0) + 1));
            self.events.append(["trained", b.owner, typ]);
            if (T(b.rally)) {
              [kind,val] = b.rally;
              if (((kind === "res") && (typ === "kobold") && (has(self.res, val)))) {
                u.order = ["gather", val];
              } else {
                self.cmd_move([u],(gi(val, 0) + 0.5),(gi(val, 1) + 0.5));
              }
            }
          }
        }
      }
    }
  }
  update_unit(u,dt) {
    const self = this;
    let nt,o,dh,military,amove,en,kind,tx,ty,r,$285,$286,$287;
    if ((u.typ === "luna")) {
      nt = self.nest_tier(u.owner);
      if ((!eq(u.lvl, nt))) {
        u.lvl = nt;
        u.set_stats();
      }
      if ((((self.time - u.hit) > 8) && (u.hp < u.maxhp))) {
        u.hp = Math.min(u.maxhp,(u.hp + ((u.maxhp * 0.02) * dt)));
      }
    }
    u.cool = (u.cool - dt);
    u.atk_anim = Math.max(0.0,(u.atk_anim - dt));
    u.moving = false;
    o = u.order;
    if ((bound(u, "home") != null)) {
      dh = math.hypot((u.x - gi(bound(u, "home"), 0)),(u.y - gi(bound(u, "home"), 1)));
      if ((T(o) && (gi(o, 0) === "attack") && (dh > u.leash))) {
        $285 = ["move", [int(gi(bound(u, "home"), 0)), int(gi(bound(u, "home"), 1))], 24];
        u.order = $285;
        o = $285;
        u.resume = null;
      } else if (((o == null) && (u.hp < u.maxhp) && T(u.d.get("monster")))) {
        u.hp = Math.min(u.maxhp,(u.hp + ((u.maxhp * 0.04) * dt)));
      }
    }
    u.scan = (u.scan - dt);
    if (T(u.heal)) {
      self.update_healer(u,dt);
      return null;
    }
    military = (u.typ !== "kobold");
    if ((u.scan <= 0)) {
      u.scan = 0.5;
      amove = (T($286 = o) ? (gi(o, 0) === "amove") : $286);
      if ((((o == null) && (T(military) || (u.hit > (self.time - 3)))) || T(amove))) {
        if (((bound(u, "home") == null) || (math.hypot((u.x - gi(bound(u, "home"), 0)),(u.y - gi(bound(u, "home"), 1))) < (u.leash - 1)))) {
          en = self.enemies_near(u,gi(u.d, "sight"),!T(amove));
          if (T(en)) {
            u.resume = (T(amove) ? o : null);
            $287 = ["attack", gi(en, 0).id];
            u.order = $287;
            o = $287;
          }
        }
      }
    }
    if ((o == null)) {
      return null;
    }
    kind = gi(o, 0);
    if ((has(["move", "amove"], kind))) {
      [tx,ty] = gi(o, 1);
      r = self.step(u,["t", tx, ty],[tx, ty, tx, ty],dt,gi(o, 2));
      if ((r !== false)) {
        u.order = null;
      }
    } else if ((kind === "attack")) {
      self.do_attack(u,dt);
    } else if ((kind === "gather")) {
      self.do_gather(u,dt);
    } else if ((kind === "farm")) {
      self.do_farm(u,dt);
    } else if ((kind === "build")) {
      self.do_build(u,dt);
    } else if ((kind === "drop")) {
      self.do_drop(u,dt);
    }
  }
  update_healer(u,dt) {
    const self = this;
    let hurt,total,t,n,o,amove,tx,ty,r,tt,$289,$290;
    if ((u.cool <= 0)) {
      u.cool = 0.4;
      hurt = sl(self.wounded_near(u,u.rng), null, HEAL_N);
      if (T(hurt)) {
        u.cool = gi(u.d, "cd");
        u.atk_anim = 0.5;
        total = 0.0;
        for (const $v288 of it(hurt)) {
          t = $v288;
          n = Math.min(u.heal,(t.maxhp - t.hp));
          t.hp = iadd(t.hp, n);
          total = iadd(total, n);
        }
        if (!T(u.moving)) {
          u.face = math.atan2((gi(hurt, 0).y - u.y),(gi(hurt, 0).x - u.x));
        }
        self.events.append(["heal", u, hurt, total]);
      }
    }
    o = u.order;
    if ((u.scan <= 0)) {
      u.scan = 0.5;
      amove = ((o != null) && (gi(o, 0) === "amove"));
      u.hold = T((T($289 = amove) ? self.enemies_near(u,gi(u.d, "sight")) : $289));
      if (((bound(u, "home") == null) && ((o == null) || T(amove)))) {
        hurt = self.wounded_near(u,gi(u.d, "sight"));
        if ((T(hurt) && (self.dist_to(u,gi(hurt, 0)) > (u.rng - 0.5)))) {
          u.resume = o;
          $290 = ["heal", gi(hurt, 0).id];
          u.order = $290;
          o = $290;
        }
      }
    }
    if ((o == null)) {
      return null;
    }
    if ((has(["move", "amove"], gi(o, 0)))) {
      if (((gi(o, 0) === "amove") && T(u.hold))) {
        return null;
      }
      [tx,ty] = gi(o, 1);
      if ((self.step(u,["t", tx, ty],[tx, ty, tx, ty],dt,gi(o, 2)) !== false)) {
        u.order = null;
      }
      return null;
    }
    t = ((has(["heal", "attack"], gi(o, 0))) ? self.ents.get(gi(o, 1)) : null);
    if (((t == null) || ((gi(o, 0) === "heal") && (t.hp >= t.maxhp)) || ((gi(o, 0) === "attack") && !T(self.foe(t.owner,u.owner))))) {
      [u.order,u.resume] = [u.resume, null];
      return null;
    }
    if ((self.dist_to(u,t) <= ((gi(o, 0) === "heal") ? (u.rng - 0.6) : (u.rng + 1.5)))) {
      return null;
    }
    if ((t.cat === "b")) {
      r = self.step(u,["b", t.id],t.bbox(),dt,14);
    } else {
      tt = [int(t.x), int(t.y)];
      r = self.step(u,add(["t"], tt),tile_bb(tt),dt,10);
    }
    if ((r == null)) {
      [u.order,u.resume] = [u.resume, null];
    }
  }
  do_attack(u,dt) {
    const self = this;
    let t,d,tx,ty,dmg,ox,oy,tt,r,walls;
    t = self.ents.get(gi(u.order, 1));
    if (((t == null) || !T(self.foe(t.owner,u.owner)))) {
      [u.order,u.resume] = [u.resume, null];
      return null;
    }
    d = self.dist_to(u,t);
    if ((d <= (u.rng + 0.15))) {
      [tx,ty] = t.center();
      u.face = math.atan2((ty - u.y),(tx - u.x));
      if ((u.cool <= 0)) {
        u.cool = gi(u.d, "cd");
        u.atk_anim = 0.35;
        dmg = (u.atk * ((t.cat === "b") ? u.d.get("siege",1.0) : 1.0));
        if (((u.typ === "kobold") && (t.cat === "b"))) {
          dmg = (dmg * 0.5);
        }
        if (T(u.d.get("proj"))) {
          self.proj.append(mkdict(null, [["x", u.x], ["y", u.y], ["h", (T(u.d.get("fly")) ? 1.6 : 0.6)], ["tid", t.id], ["dmg", dmg], ["owner", u.owner], ["src", u.id]]));
        } else {
          self.damage(t,dmg,u);
        }
      }
      return null;
    }
    if (((t.cat === "u") && (T(u.d.get("fly")) || (d < 5)))) {
      [ox,oy] = [u.x, u.y];
      self.move_toward(u,t.x,t.y,dt);
      if ((!T(u.d.get("fly")) && !(T(self.inb(int(u.x),int(u.y))) && T(self.walk(self.idx(int(u.x),int(u.y)),u.owner))))) {
        [u.x,u.y] = [ox, oy];
        tt = [int(t.x), int(t.y)];
        self.step(u,add(["t"], tt),tile_bb(tt),dt,10);
      }
      return null;
    }
    if ((t.cat === "b")) {
      r = self.step(u,["b", t.id],t.bbox(),dt,14);
    } else {
      tt = [int(t.x), int(t.y)];
      r = self.step(u,add(["t"], tt),tile_bb(tt),dt,10);
    }
    if ((r == null)) {
      if ((u.typ !== "kobold")) {
        walls = (() => { const $r = []; for (const $v291 of it(self.enemies_near(u,3.5))) { const o = $v291; if (!(o.cat === "b")) continue; $r.push(o); } return $r; })();
        if (T(walls)) {
          u.resume = u.order;
          u.order = ["attack", gi(walls, 0).id];
          return null;
        }
      }
      [u.order,u.resume] = [u.resume, null];
    } else if ((T(r) && (t.cat === "u"))) {
      self.move_toward(u,t.x,t.y,dt);
    }
  }
  damage(t,dmg,src) {
    const self = this;
    let owner,cx,cy;
    if (((!has(self.ents, t.id)) || (t.shield > self.time))) {
      return null;
    }
    if ((has(self.members, t.owner))) {
      if (((src == null) || !T(self.foe(t.owner,src.owner)))) {
        return null;
      }
      self.start_siege(t.owner);
    }
    t.hp = (t.hp - dmg);
    t.hit = self.time;
    owner = ((src != null) ? src.owner : null);
    if (((t.owner === 0) && (self.mode === "realm") && ((owner === 1) || (T(self.is_rival(owner)) && (!has(self.members, owner))) || ((owner === 2) && (t.cat === "b"))) && ((self.time - self.alarm_at) > 25))) {
      self.alarm_at = self.time;
      self.msg(0,"⚔️ Wir werden angegriffen!");
      [cx,cy] = t.center();
      self.events.append(["alarm", cx, cy]);
    }
    if (((t.cat === "u") && (t.order == null) && (src != null) && (has(self.ents, src.id)) && (t.typ !== "kobold") && !T(t.heal))) {
      t.order = ["attack", src.id];
    }
    if ((t.hp <= 0)) {
      if (((getattr(src,"typ",null) === "luna") && (has(self.ents, t.id)) && T(self.foe(t.owner,src.owner)))) {
        self.events.append(["qkill", src.owner, t.cat]);
      }
      if (((self.mode === "realm") && (eq(t.id, gi(self.main, 0))))) {
        return self.plunder(t,owner);
      }
      self.kill(t,owner);
    }
  }
  plunder(b,by) {
    const self = this;
    let p,lost,k,v,home1,u,hx,hy;
    b.hp = (b.maxhp * 0.25);
    b.shield = (self.time + 120);
    p = gi(self.players, 0);
    lost = new D([]);
    for (const $v292 of it(RES)) {
      k = $v292;
      v = int((gi(p.res, k) * 0.2));
      si(p.res, k, (gi(p.res, k) - v));
      si(lost, k, v);
      if ((by === 1)) {
        si(gi(self.players, 1).res, k, iadd(gi(gi(self.players, 1).res, k), v));
      }
    }
    home1 = self.main_nest(1);
    for (const $v293 of it(((has([1, 2], by)) ? self.units(by) : []))) {
      u = $v293;
      if ((T(u.order) && (has(["attack", "amove"], gi(u.order, 0))))) {
        if ((bound(u, "home") != null)) {
          [hx,hy] = bound(u, "home");
        } else if ((home1 != null)) {
          [hx,hy] = home1.center();
        } else {
          [hx,hy] = gi(self.base, 1);
        }
        self.cmd_move([u],hx,hy);
      }
    }
    self.msg(0,"💔 Dein Drachennest wurde geplündert (−20 %% Rohstoffe)! Es ist 2 Minuten geschützt.");
    self.events.append(["plunder", lost]);
  }
  take_loot(b,by) {
    const self = this;
    let sg,res,loot,lim,k,has$,got,n,stock,half,v,cx,cy,$294,$295;
    if (((self.mode !== "realm") || (!has(self.friendly, by)) || (!has(["feld", "hort"], b.typ)) || !T(b.done) || !T(self.foe(b.owner,by)))) {
      return null;
    }
    if ((has(self.members, b.owner))) {
      sg = self.sieges.get(b.owner);
      if ((sg == null)) {
        return null;
      }
      res = (T($294 = (T($295 = gi(self.allies, b.owner).get("snap")) ? $295 : new D([])).get("res")) ? $294 : new D([]));
      [loot,lim] = [new D([]), (((b.typ === "hort") || (gi(self.main, b.owner) == null)) ? 0.2 : 0.1)];
      for (const $v296 of it(((b.typ === "hort") ? RES : ["nahrung"]))) {
        k = $v296;
        has$ = int(res.get(k,0));
        got = gi(sg, "loot").get(k,0);
        n = Math.max(0,Math.min(((b.typ === "hort") ? int((has$ * 0.1)) : int(b.food)),(Math.min(4000,int((has$ * lim))) - got)));
        si(gi(sg, "loot"), k, add(got, n));
        si(loot, k, n);
      }
    } else if ((b.typ === "feld")) {
      loot = new D([["nahrung", Math.max(20,int(b.food))]]);
    } else {
      loot = nest_loot(b.tier);
      stock = gi(self.players, b.owner).res;
      for (const $v297 of it(loot)) {
        k = $v297;
        half = int((stock.get(k,0) * 0.5));
        si(stock, k, (gi(stock, k) - half));
        si(loot, k, Math.min(4000,add(gi(loot, k), half)));
      }
    }
    if ((by !== 0)) {
      for (const $v298 of it(loot)) {
        k = $v298;
        si(loot, k, Math.floor(gi(loot, k) / 2));
        si(gi(self.players, by).res, k, iadd(gi(gi(self.players, by).res, k), gi(loot, k)));
      }
    }
    for (const $v299 of it(loot.items())) {
      [k,v] = $v299;
      si(gi(self.players, 0).res, k, iadd(gi(gi(self.players, 0).res, k), v));
    }
    loot = (() => { const $r = new D(); for (const $v300 of it(loot.items())) { const [k,v] = $v300; if (!(v > 0)) continue; $r.set(k, v); } return $r; })();
    if (T(loot)) {
      [cx,cy] = b.center();
      self.events.append(["beute", by, b.typ, loot, cx, cy]);
    }
  }
  kill(e,by) {
    const self = this;
    let tx,ty,k,c,s,cx,cy,loot,p,v;
    if ((!has(self.ents, e.id))) {
      return null;
    }
    if (((e.cat === "b") && (by != null))) {
      self.take_loot(e,by);
    }
    di(self.ents, e.id);
    if ((e.cat === "b")) {
      for (const $v301 of it(e.tiles())) {
        [tx,ty] = $v301;
        k = self.idx(tx,ty);
        if ((eq(gi(self.occ, k), e.id))) {
          si(self.occ, k, 0);
          pop(self.gate,k,null);
        }
        self.update_pas(tx,ty);
      }
      for (const $v302 of it(self.cells(e))) {
        c = $v302;
        s = self.bgrid.get(c);
        if (T(s)) {
          s.discard(e.id);
        }
      }
      self.pcache.clear();
      if ((eq(e.id, gi(self.main, e.owner)))) {
        si(self.main, e.owner, null);
        if (((self.mode === "realm") && (e.owner === 1))) {
          self.glut_level = (self.glut_level + 1);
          self.glut_due = (self.time + 900);
          self.msg(0,"🏆 Das Nest der Glutklauen ist zerstört! Sie fliehen und müssen ganz von vorn anfangen.");
          self.events.append(["glut", by, e.tier]);
        }
      }
      if (T(e.d.get("lair"))) {
        [cx,cy] = e.center();
        if ((by === 0)) {
          loot = lair_loot(e.lvl);
          p = gi(self.players, 0);
          for (const $v303 of it(loot.items())) {
            [k,v] = $v303;
            si(p.res, k, iadd(gi(p.res, k), v));
          }
          self.msg(0,fmt("🕳️ Monsterhöhle (Stufe %d) zerstört! Beute: %s", [e.lvl, cost_text(loot)]));
        }
        self.events.append(["lair", by, e.lvl, cx, cy]);
        if ((self.mode === "realm")) {
          self.lair_due.append((self.time + 600));
        }
      }
    }
    if (((e.cat === "u") && (e.typ === "luna") && (self.mode === "realm") && (e.owner === 0))) {
      self.queen_dead = true;
      self.msg(0,"💔 Königin Luna ist gefallen – dein Reich ist verloren!");
      self.events.append(["queen_dead", by]);
    }
    if (((e.owner === 0) && (e.cat === "u") && (has(self.sieges, by)))) {
      si(gi(self.sieges, by), "lost", (gi(gi(self.sieges, by), "lost") + 1));
    }
    if (((by != null) && (!eq(by, e.owner)))) {
      si(gi(self.players, by).stats, "kills", iadd(gi(gi(self.players, by).stats, "kills"), ((e.cat === "u") ? 1 : 0)));
      si(gi(self.players, e.owner).stats, "lost", (gi(gi(self.players, e.owner).stats, "lost") + 1));
    }
    self.events.append(["die", e]);
    self.recount();
  }
  update_proj(dt) {
    const self = this;
    let keep,p,t,tx,ty,dx,dy,d,st,$305;
    keep = [];
    for (const $v304 of it(self.proj)) {
      p = $v304;
      t = self.ents.get(gi(p, "tid"));
      if ((t == null)) {
        continue;
      }
      [tx,ty] = t.center();
      [dx,dy] = [(tx - gi(p, "x")), (ty - gi(p, "y"))];
      d = math.hypot(dx,dy);
      st = (11 * dt);
      if ((d <= (st + 0.2))) {
        self.damage(t,gi(p, "dmg"),(T($305 = self.ents.get(gi(p, "src"))) ? $305 : new _Src(gi(p, "owner"))));
        self.events.append(["boom", tx, ty]);
        continue;
      }
      si(p, "x", (gi(p, "x") + ((dx / d) * st)));
      si(p, "y", (gi(p, "y") + ((dy / d) * st)));
      keep.append(p);
    }
    self.proj = keep;
  }
  bonus(owner) {
    const self = this;
    if (((owner === 1) && T(self.ai))) {
      return bound(self.ai, "bonus");
    }
    if ((has(self.ally_ai, owner))) {
      return (1 + (0.05 * Math.max(0,Math.floor(self.nest_tier(owner) / 5))));
    }
    return ((owner === 0) ? (1 + (0.05 * gi(self.players, owner).tech_n("hort"))) : 1.0);
  }
  dropoff(u,kind) {
    const self = this;
    let bl,b,_;
    bl = (() => { const $r = []; for (const $v306 of it(self.blds(u.owner))) { const b = $v306; if (!(T(b.done) && (has(b.d.get("drop",[]), kind)))) continue; $r.push(b); } return $r; })();
    [b,_] = self.nearest(u.x,u.y,bl);
    return b;
  }
  do_drop(u,dt) {
    const self = this;
    let b,r,p,tech,amt;
    if (!T(u.carry)) {
      [u.order,u.resume] = [u.resume, null];
      return null;
    }
    b = self.dropoff(u,u.ckind);
    if ((b == null)) {
      u.order = null;
      self.msg(u.owner,fmt("📦 Es gibt kein Lager für %s.", [gi(gi(RES, u.ckind), 1)]));
      return null;
    }
    r = self.step(u,["b", b.id],b.bbox(),dt);
    if ((r == null)) {
      u.order = null;
    } else if (T(r)) {
      p = gi(self.players, u.owner);
      tech = ((u.ckind !== "nahrung") ? (0.05 * p.tech_n("lager")) : 0);
      amt = int(round((u.carry * ((1 + (0.02 * (b.tier - 1))) + tech))));
      si(p.res, u.ckind, iadd(gi(p.res, u.ckind), amt));
      si(gi(p.stats, "gathered"), u.ckind, iadd(gi(gi(p.stats, "gathered"), u.ckind), amt));
      u.carry = 0;
      [u.order,u.resume] = [u.resume, null];
    }
  }
  do_gather(u,dt) {
    const self = this;
    let tile,node,kind,nxt,n,r,cx,cy,dd,rate,take;
    tile = gi(u.order, 1);
    node = self.res.get(tile);
    kind = (T(node) ? gi(gi(NODES, gi(node, 0)), 0) : u.ckind);
    if ((node == null)) {
      nxt = (T(kind) ? self.find_node(gi(tile, 0),gi(tile, 1),kind) : null);
      if (T(nxt)) {
        u.order = ["gather", nxt];
      } else if (T(u.carry)) {
        [u.order,u.resume] = [["drop", null], null];
      } else {
        u.order = null;
      }
      return null;
    }
    if (((u.carry >= CARRY) || (T(u.ckind) && (!eq(u.ckind, kind)) && T(u.carry)))) {
      u.resume = u.order;
      u.order = ["drop", null];
      return null;
    }
    n = self.N;
    if (!(() => { let $308,$309;  for (const $v307 of it(sl(NB, null, 4))) { const [dx,dy,] = $v307; if (((0 <= ($308 = add(gi(tile, 0), dx)) && $308 < n) && (0 <= ($309 = add(gi(tile, 1), dy)) && $309 < n) && T(gi(self.pas, add(add((add(gi(tile, 1), dy) * n), gi(tile, 0)), dx))))) return true; } return false; })()) {
      nxt = self.find_node(gi(tile, 0),gi(tile, 1),kind,8);
      if ((T(nxt) && (!eq(nxt, tile)))) {
        u.order = ["gather", nxt];
        return null;
      }
    }
    r = self.step(u,add(["r"], tile),tile_bb(tile),dt);
    if ((r == null)) {
      nxt = self.find_node(gi(tile, 0),gi(tile, 1),kind,6);
      u.order = ((T(nxt) && (!eq(nxt, tile))) ? ["gather", nxt] : null);
      return null;
    }
    if (T(r)) {
      [cx,cy] = [(gi(tile, 0) + 0.5), (gi(tile, 1) + 0.5)];
      dd = math.hypot((cx - u.x),(cy - u.y));
      if ((dd >= 1.8)) {
        self.move_toward(u,(cx + (((u.x - cx) / dd) * 1.2)),(cy + (((u.y - cy) / dd) * 1.2)),dt);
        return null;
      }
    }
    if (T(r)) {
      u.face = math.atan2(((gi(tile, 1) + 0.5) - u.y),((gi(tile, 0) + 0.5) - u.x));
      u.atk_anim = ((mod((self.time * 2), 1) < 0.5) ? 0.2 : 0);
      rate = ((gi(GATHER, kind) * dt) * self.bonus(u.owner));
      u.ckind = kind;
      take = Math.min(rate,gi(node, 1));
      si(node, 1, (gi(node, 1) - take));
      u.carry = iadd(u.carry, take);
      self.res_touched.add(tile);
      if ((gi(node, 1) <= 0.01)) {
        self.remove_res(tile);
        self.events.append(["res", tile]);
      }
    }
  }
  do_farm(u,dt) {
    const self = this;
    let b,r,take,$310,$311;
    b = self.ents.get(gi(u.order, 1));
    if (((b == null) || !T(b.done))) {
      u.order = (T(u.carry) ? ["drop", null] : null);
      return null;
    }
    if (((u.carry >= CARRY) || (T(u.ckind) && (u.ckind !== "nahrung") && T(u.carry)))) {
      u.resume = u.order;
      u.order = ["drop", null];
      return null;
    }
    r = self.step(u,["f", b.id],b.bbox(),dt,0);
    if ((r == null)) {
      u.order = null;
      return null;
    }
    if (T(r)) {
      if (!((b.x <= ($310 = u.x) && $310 < (b.x + 2)) && (b.y <= ($311 = u.y) && $311 < (b.y + 2)))) {
        self.move_toward(u,(b.x + 1),(b.y + 1),dt);
        return null;
      }
      if ((b.food < 0.5)) {
        if ((u.carry >= 3)) {
          u.resume = u.order;
          u.order = ["drop", null];
        }
        return null;
      }
      u.atk_anim = ((mod((self.time * 2), 1) < 0.5) ? 0.2 : 0);
      take = Math.min(((gi(GATHER, "nahrung") * dt) * self.bonus(u.owner)),b.food);
      b.food = (b.food - take);
      u.ckind = "nahrung";
      u.carry = iadd(u.carry, take);
    }
  }
  do_build(u,dt) {
    const self = this;
    let b,r,cx,cy,step;
    b = self.ents.get(gi(u.order, 1));
    if ((b == null)) {
      u.order = null;
      return null;
    }
    if ((T(b.done) && (b.hp >= b.maxhp))) {
      u.order = null;
      self.after_build(u,b);
      return null;
    }
    r = self.step(u,["b", b.id],b.bbox(),dt);
    if ((r == null)) {
      u.order = null;
      return null;
    }
    if (T(r)) {
      [cx,cy] = b.center();
      u.face = math.atan2((cy - u.y),(cx - u.x));
      u.atk_anim = ((mod((self.time * 3), 1) < 0.5) ? 0.2 : 0);
      if (!T(b.done)) {
        step = (dt / gi(b.d, "time"));
        b.prog = Math.min(1.0,add(b.prog, step));
        b.hp = Math.min(b.maxhp,(b.hp + ((b.maxhp * step) * 0.9)));
        if (T(b.done)) {
          if ((u.typ === "luna")) {
            self.events.append(["qbuilt", u.owner, b.typ]);
          }
          si(gi(self.players, b.owner).stats, "built", (gi(gi(self.players, b.owner).stats, "built") + 1));
          self.events.append(["built", b]);
          self.recount();
          if (((b.owner === 0) && (!has(WALLS, b.typ)))) {
            self.msg(0,fmt("%s %s ist fertig.", [gi(b.d, "icon"), gi(b.d, "name")]));
          }
        }
      } else {
        b.hp = Math.min(b.maxhp,(b.hp + (((b.maxhp * dt) / gi(b.d, "time")) * 0.5)));
      }
    }
  }
  after_build(u,b) {
    const self = this;
    let kind,t,others,o,d;
    if ((b.typ === "feld")) {
      u.order = ["farm", b.id];
    } else if ((b.typ === "lager")) {
      for (const $v312 of it(["holz", "gold", "kristall"])) {
        kind = $v312;
        t = self.find_node((b.x + 1),(b.y + 1),kind,6);
        if (T(t)) {
          u.order = ["gather", t];
          return null;
        }
      }
    } else {
      others = (() => { const $r = []; for (const $v313 of it(self.blds(u.owner))) { const o = $v313; if (!!T(o.done)) continue; $r.push(o); } return $r; })();
      [o,d] = self.nearest(u.x,u.y,others);
      if ((T(o) && (d < 12))) {
        u.order = ["build", o.id];
      }
    }
  }
  separate() {
    const self = this;
    let cells,many,force,u,cx,cy,fl,lst,near,dx,dy,a,b,mind,d,push,e,sgn,nx,ny,$315,$317,$318;
    cells = new D([]);
    many = (sum((() => { const $r = []; for (const $v314 of it(self.ents.values())) { const u = $v314; if (!(u.cat === "u")) continue; $r.push(1); } return $r; })()) > CROWD);
    self.sep_odd = (T($315 = many) ? !T(self.sep_odd) : $315);
    if (T(self.sep_odd)) {
      return null;
    }
    force = (T(many) ? 0.5 : 0.25);
    for (const $v316 of it(self.ents.values())) {
      u = $v316;
      if ((u.cat === "u")) {
        u.march = (T($318 = u.moving) ? (T($317 = (u.order != null)) ? (has(["move", "amove"], gi(u.order, 0))) : $317) : $318);
        cells.setdefault([int(u.x), int(u.y), T(u.d.get("fly"))],[]).append(u);
      }
    }
    for (const $v319 of it(cells.items())) {
      [[cx,cy,fl],lst] = $v319;
      near = list(lst);
      for (const $v320 of it([[1, 0], [0, 1], [1, 1], [(-1), 1]])) {
        [dx,dy] = $v320;
        near = iadd(near, cells.get([add(cx, dx), add(cy, dy), fl],[]));
      }
      if ((len(near) < 2)) {
        continue;
      }
      for (const $v321 of it(lst)) {
        a = $v321;
        for (const $v322 of it(near)) {
          b = $v322;
          if (((b.id <= a.id) || (T(a.march) && T(b.march)))) {
            continue;
          }
          [dx,dy] = [(b.x - a.x), (b.y - a.y)];
          mind = add(a.rad, b.rad);
          if (((dx >= mind) || (dx <= (-mind)) || (dy >= mind) || (dy <= (-mind)))) {
            continue;
          }
          d = math.hypot(dx,dy);
          if ((d < mind)) {
            if ((T(a.order) && T(b.order) && (has(WORK, gi(a.order, 0))) && (has(WORK, gi(b.order, 0))))) {
              continue;
            }
            if ((d < 0.001)) {
              [dx,dy,d] = [random.uniform((-1),1), random.uniform((-1),1), 1.0];
            }
            push = (((mind - d) * force) / d);
            for (const $v323 of it([[a, (-1)], [b, 1]])) {
              [e,sgn] = $v323;
              if (T(e.march)) {
                continue;
              }
              [nx,ny] = [add(e.x, ((sgn * dx) * push)), add(e.y, ((sgn * dy) * push))];
              if ((T(e.d.get("fly")) || (T(self.inb(int(nx),int(ny))) && T(self.walk(self.idx(int(nx),int(ny)),e.owner))))) {
                [e.x,e.y] = [nx, ny];
              }
            }
          }
        }
      }
    }
  }
  update_vis() {
    const self = this;
    let n,vis,seen,new$,friendly,many,spots,e,cx,cy,r,key,r2,y,dy,row,x,dx,i;
    n = self.N;
    if ((self.mode === "raid")) {
      self.vis = bytearray((bytearray([1]) * (n * n)));
      return null;
    }
    vis = bytearray((n * n));
    seen = self.seen;
    new$ = self.new_seen;
    friendly = self.friendly;
    many = (len(self.ents) > CROWD);
    spots = new D([]);
    for (const $v324 of it(self.ents.values())) {
      e = $v324;
      if (((!has(friendly, e.owner)) || (T(e.owner) && T(e.d.get("wall"))))) {
        continue;
      }
      [cx,cy] = e.center();
      r = add(e.d.get("sight",4), ((e.cat === "b") ? (e.size / 2) : 0));
      if ((T(many) && (e.cat === "u"))) {
        key = [(int(cx) >> 1), (int(cy) >> 1)];
        if ((spots.get(key,0) >= r)) {
          continue;
        }
        si(spots, key, r);
      }
      r2 = (r * r);
      for (let $i325 = Math.max(0,int((cy - r))), $e325 = Math.min(n,(int(add(cy, r)) + 1)); $i325 < $e325; $i325++) {
        y = $i325;
        dy = ((y + 0.5) - cy);
        row = (y * n);
        for (let $i326 = Math.max(0,int((cx - r))), $e326 = Math.min(n,(int(add(cx, r)) + 1)); $i326 < $e326; $i326++) {
          x = $i326;
          dx = ((x + 0.5) - cx);
          if ((add((dx * dx), (dy * dy)) <= r2)) {
            i = add(row, x);
            if (!T(gi(vis, i))) {
              si(vis, i, 1);
              if (!T(gi(seen, i))) {
                si(seen, i, 1);
                new$.append(i);
              }
            }
          }
        }
      }
    }
    self.vis = vis;
  }
  check_end() {
    const self = this;
    let left,attackers;
    if ((self.mode !== "raid")) {
      return null;
    }
    left = (() => {  for (const $v327 of it(self.blds(1))) { const b = $v327; if ((!has(WALLS, b.typ))) return true; } return false; })();
    attackers = self.units(0);
    if ((!T(left) || !T(attackers) || (self.time >= RAID_TIME))) {
      self.finish_raid();
    }
  }
  finish_raid() {
    const self = this;
    let left,total,pct,nest,stars,frac,loot,alive;
    if ((self.winner != null)) {
      return null;
    }
    left = sum((() => { const $r = []; for (const $v328 of it(self.blds(1))) { const b = $v328; if (!(!has(WALLS, b.typ))) continue; $r.push(1); } return $r; })());
    total = Math.max(1,self.raid_total);
    pct = ((total - left) / total);
    nest = (gi(self.main, 1) == null);
    stars = add(add(((pct >= 0.5) ? 1 : 0), (T(nest) ? 1 : 0)), ((left === 0) ? 1 : 0));
    frac = (T(stars) ? (0.2 * pct) : (0.05 * pct));
    loot = (() => { const $r = new D(); for (const $v329 of it(gi(self.players, 1).res.items())) { const [k,v] = $v329; $r.set(k, Math.min(4000,int((v * frac)))); } return $r; })();
    alive = (() => { const $r = new S(); for (const $v330 of it(self.units(0))) { const u = $v330; $r.add(u.rid); } return $r; })();
    self.result = mkdict(null, [["stars", stars], ["pct", pct], ["nest", nest], ["loot", loot], ["alive", alive], ["time", self.time], ["kills", gi(gi(self.players, 0).stats, "kills")]]);
    self.winner = (T(stars) ? 0 : 1);
    self.events.append(["raid_end", self.result]);
  }
  to_save() {
    const self = this;
    let ents,e,res;
    ents = [];
    for (const $v331 of it(self.ents.values())) {
      e = $v331;
      if ((e.cat === "b")) {
        ents.append(["b", e.id, e.typ, e.owner, e.x, e.y, round(e.hp,1), round(e.prog,3), e.tier, e.lvl, ((e.upg == null) ? null : round(e.upg,4)), list(e.queue), round(e.tprog,3), (T(e.rally) ? [gi(e.rally, 0), list(gi(e.rally, 1))] : null), round(e.food,1), round((e.spawn_t - self.time),1), list(e.kids)]);
      } else {
        ents.append(["u", e.id, e.typ, e.owner, round(e.x,2), round(e.y,2), round(e.hp,1), e.lvl, round(e.carry,2), e.ckind, _jo(e.order), _jo(e.resume), (T(bound(e, "home")) ? list(bound(e, "home")) : null), e.leash, e.lair]);
      }
    }
    res = (() => { const $r = []; for (const $v332 of it(self.res_touched)) { const [x,y] = $v332; $r.push([x, y, ((has(self.res, [x, y])) ? round(gi(gi(self.res, [x, y]), 1),1) : 0)]); } return $r; })();
    return new D([["v", 1], ["seed", self.seed], ["diff", self.diff], ["time", round(self.time,2)], ["next_id", self.next_id], ["main", list(self.main)], ["players", (() => { const $r = []; for (const $v333 of it(self.players)) { const p = $v333; $r.push(p.to_save()); } return $r; })()], ["ents", ents], ["res", res], ["seen", call(base64.b64encode(zlib.compress(bytearray(self.seen),9)), "decode", "ascii")], ["ai", (T(self.ai) ? self.ai.to_save() : new D([]))], ["lair_due", (() => { const $r = []; for (const $v334 of it(self.lair_due)) { const t = $v334; $r.push(round((t - self.time),1)); } return $r; })()], ["world", self.world], ["allies", (() => { let $336; const $r = new D(); for (const $v335 of it(self.allies.items())) { const [pid,a] = $v335; $r.set(str(pid), mkdict(a, [["dirty", T((T($336 = a.get("dirty")) ? $336 : (has(self.sieges, pid))))], ["ai", ((has(self.ally_ai, pid)) ? gi(self.ally_ai, pid).to_save() : new D([]))]])); } return $r; })()], ["glut", [((self.glut_due == null) ? null : round((self.glut_due - self.time),1)), self.glut_level]]]);
  }
  static from_save(d) {
    const cls = this;
    let g,p,pd,ally_ai,k,a,pid,x,y,t,row,_,eid,typ,owner,hp,prog,tier,lvl,upg,queue,tprog,rally,food,sp,kids,tx,ty,b,carry,ckind,order,resume,home,leash,lair,u,h,bx,by,seen,ad,gl,$338,$340,$341,$342,$343,$345,$347,$354,$359,$363,$364;
    g = new cls(d.get("diff","mittel"),gi(d, "seed"),"realm",undefined,undefined,false,d.get("world"));
    g.time = float(d.get("time",0));
    g.next_id = int(d.get("next_id",1));
    for (const $v337 of it(zip(g.players,(T($338 = d.get("players")) ? $338 : [])))) {
      [p,pd] = $v337;
      p.load(pd);
    }
    ally_ai = new D([]);
    for (const $v339 of it((T($340 = d.get("allies")) ? $340 : new D([])).items())) {
      [k,a] = $v339;
      try {
        pid = int(k);
        if ((has(ALLY_PIDS, pid))) {
          if (!T(a.get("mid"))) {
            si(ally_ai, pid, (T($341 = a.get("ai")) ? $341 : new D([])));
          }
          si(g.allies, pid, mkdict(null, [["kind", a.get("kind","ai")], ["name", sl(str(a.get("name","Verbündete")), null, 24)], ["pin", a.get("pin")], ["t", float(a.get("t",0))], ["base", list((T($342 = a.get("base")) ? $342 : [0, 0]))], ["lead", a.get("lead")]]));
          if (T(a.get("hkey"))) {
            si(gi(g.allies, pid), "hkey", gi(a, "hkey"));
          }
          if (T(a.get("mid"))) {
            gi(g.allies, pid).update(mkdict(null, [["mid", gi(a, "mid")], ["slot", int(gi(a, "slot"))], ["snap", a.get("snap")], ["until", float((T($343 = a.get("until")) ? $343 : 0))], ["dirty", T(a.get("dirty"))]]));
          }
        }
      } catch ($e) {
        continue;
      }
    }
    g.refresh_friendly();
    g.check_truce();
    for (const $v344 of it((T($345 = d.get("res")) ? $345 : []))) {
      [x,y,a] = $v344;
      t = [int(x), int(y)];
      if ((a <= 0)) {
        g.remove_res(t);
      } else if ((has(g.res, t))) {
        si(gi(g.res, t), 1, float(a));
        g.res_touched.add(t);
      }
    }
    for (const $v346 of it((T($347 = d.get("ents")) ? $347 : []))) {
      row = $v346;
      try {
        if ((gi(row, 0) === "b")) {
          [_,eid,typ,owner,x,y,hp,prog,tier,lvl,upg,queue,tprog,rally,food,sp,kids] = row;
          if ((() => {  for (const $v348 of it((() => { const $r = []; for (let $i349 = 0, $e349 = gi(gi(BLDS, typ), "size"); $i349 < $e349; $i349++) { const j = $i349; for (let $i350 = 0, $e350 = gi(gi(BLDS, typ), "size"); $i350 < $e350; $i350++) { const i = $i350; $r.push([add(x, i), add(y, j)]); } } return $r; })())) { const [tx,ty] = $v348; if (T(gi(g.occ, g.idx(tx,ty)))) return true; } return false; })()) {
            continue;
          }
          for (let $i351 = x, $e351 = add(x, gi(gi(BLDS, typ), "size")); $i351 < $e351; $i351++) {
            tx = $i351;
            for (let $i352 = y, $e352 = add(y, gi(gi(BLDS, typ), "size")); $i352 < $e352; $i352++) {
              ty = $i352;
              g.remove_res([tx, ty]);
            }
          }
          b = g.add_bld(typ,owner,x,y,true,eid,true);
          [b.tier,b.lvl] = [int(tier), int(lvl)];
          b.set_stats();
          [b.prog,b.hp] = [float(prog), float(hp)];
          b.upg = upg;
          b.queue = (() => { const $r = []; for (const $v353 of it(queue)) { const q = $v353; if (!(has(UNITS, q))) continue; $r.push(q); } return $r; })();
          b.tprog = float(tprog);
          b.rally = (T(rally) ? [gi(rally, 0), list(gi(rally, 1))] : null);
          b.food = float(food);
          b.spawn_t = (g.time + float(sp));
          b.kids = list(kids);
        } else {
          [_,eid,typ,owner,x,y,hp,lvl,carry,ckind,order,resume,home,leash,lair] = row;
          u = g.add_unit(typ,owner,x,y,int(lvl),eid);
          u.hp = float(hp);
          [u.carry,u.ckind] = [float(carry), ckind];
          [u.order,u.resume] = [_jl(order), _jl(resume)];
          u.home = (T(home) ? list(home) : null);
          [u.leash,u.lair] = [float((T($354 = leash) ? $354 : 0)), lair];
        }
      } catch ($e) {
        continue;
      }
    }
    g.main = ((() => { let $356; const $r = []; for (const $v355 of it((T($356 = d.get("main")) ? $356 : [null, null, null]))) { const m = $v355; $r.push(((has(g.ents, m)) ? m : null)); } return $r; })() + mul([null], 0));
    while ((len(g.main) < N_PLAYERS)) {
      g.main.append(null);
    }
    if ((gi(g.main, 0) == null)) {
      h = g.blds(0,"hort");
      if (T(h)) {
        si(g.main, 0, gi(h, 0).id);
      } else {
        [bx,by] = gi(g.base, 0);
        for (let $i357 = bx, $e357 = (bx + 3); $i357 < $e357; $i357++) {
          tx = $i357;
          for (let $i358 = by, $e358 = (by + 3); $i358 < $e358; $i358++) {
            ty = $i358;
            g.remove_res([tx, ty]);
          }
        }
        if (T(g.can_place("hort",bx,by,1))) {
          si(g.main, 0, g.add_bld("hort",0,bx,by,true,undefined,true).id);
        }
      }
    }
    try {
      seen = zlib.decompress(base64.b64decode(d.get("seen","")));
      if ((len(seen) === (g.N * g.N))) {
        g.seen = bytearray(seen);
      }
    } catch ($e) {
    }
    if (T(g.ai)) {
      g.ai.load((T($359 = d.get("ai")) ? $359 : new D([])));
    }
    for (const $v360 of it(ally_ai.items())) {
      [pid,ad] = $v360;
      si(g.ally_ai, pid, new AllyAI(g,pid));
      gi(g.ally_ai, pid).load(ad);
    }
    g.lair_due = (() => { let $362; const $r = []; for (const $v361 of it((T($362 = d.get("lair_due")) ? $362 : []))) { const t = $v361; $r.push((g.time + float(t))); } return $r; })();
    gl = (T($363 = d.get("glut")) ? $363 : [null, 0]);
    g.glut_due = ((gi(gl, 0) == null) ? null : (g.time + float(gi(gl, 0))));
    g.glut_level = int((T($364 = gi(gl, 1)) ? $364 : 0));
    g.events.clear();
    g.queen_new = (g.ensure_queen() != null);
    g.recount();
    g.update_vis();
    g.new_seen = [];
    return g;
  }
  offline(secs) {
    const self = this;
    let gains,u,kind,b,cap,p,k,bid,job;
    secs = Math.max(0,Math.min(OFFLINE_MAX,secs));
    gains = (() => { const $r = new D(); for (const $v365 of it(RES)) { const k = $v365; $r.set(k, 0); } return $r; })();
    if ((secs < 60)) {
      return gains;
    }
    for (const $v366 of it(self.units(0))) {
      u = $v366;
      if (((u.typ !== "kobold") || !T(u.order))) {
        continue;
      }
      if (((gi(u.order, 0) === "gather") && (has(self.res, gi(u.order, 1))))) {
        kind = gi(gi(NODES, gi(gi(self.res, gi(u.order, 1)), 0)), 0);
      } else if ((gi(u.order, 0) === "farm")) {
        kind = "nahrung";
      } else {
        continue;
      }
      si(gains, kind, (gi(gains, kind) + ((gi(GATHER, kind) * secs) * 0.25)));
    }
    for (const $v367 of it(self.blds(0,"fischer"))) {
      b = $v367;
      if (T(b.done)) {
        si(gains, "nahrung", (gi(gains, "nahrung") + (((b.catch(gi(self.players, 0).tech_n("fischer")) / FISH_TIME) * secs) * 0.25)));
      }
    }
    cap = (2000 + (500 * self.nest_tier(0)));
    p = gi(self.players, 0);
    for (const $v368 of it(gains)) {
      k = $v368;
      si(gains, k, int(Math.min(cap,gi(gains, k))));
      si(p.res, k, iadd(gi(p.res, k), gi(gains, k)));
    }
    for (const $v369 of it(self.blds(0))) {
      b = $v369;
      if ((b.upg != null)) {
        b.upg = (b.upg + (secs / upg_time(b.tier)));
        if ((b.upg >= 1)) {
          self.finish_upgrade(b);
        }
      }
      if ((b.typ === "feld")) {
        b.food = b.field_cap();
      }
    }
    if ((p.wall_upg != null)) {
      p.wall_upg = (p.wall_upg + (secs / upg_time(p.wall_tier)));
      if ((p.wall_upg >= 1)) {
        self.finish_wall_upgrade(p);
      }
    }
    for (const $v370 of it(list(p.lab.items()))) {
      [bid,job] = $v370;
      si(job, 1, (gi(job, 1) + (secs / gi(gi(TECHS, gi(job, 0)), "time"))));
      if (((gi(job, 1) >= 1) && (has(self.ents, bid)))) {
        self.finish_research(0,bid);
      }
    }
    return gains;
  }
}
function _jo(o) {
  if ((o == null)) {
    return null;
  }
  return (() => { const $r = []; for (const $v371 of it(o)) { const v = $v371; $r.push((isinstance(v, "tuple") ? list(v) : v)); } return $r; })();
}
function _jl(o) {
  let k;
  if (!T(o)) {
    return null;
  }
  k = gi(o, 0);
  if ((has(["move", "amove"], k))) {
    return [k, list(gi(o, 1)), gi(o, 2)];
  }
  if ((k === "gather")) {
    return [k, list(gi(o, 1))];
  }
  if ((has(["attack", "farm", "build", "heal"], k))) {
    return [k, gi(o, 1)];
  }
  if ((k === "drop")) {
    return ["drop", null];
  }
  return null;
}
class _Src {
  constructor(...a) { this.__init__(...a); }
  __init__(owner) {
    const self = this;
    [self.owner,self.id] = [owner, (-1)];
  }
}
class AI {
  constructor(...a) { this.__init__(...a); }
  __init__(game,pid,diff) {
    const self = this;
    [self.g,self.pid] = [game, pid];
    self.p = gi(game.players, pid);
    self.cfg = gi(DIFF, diff);
    self.bonus = gi(self.cfg, "bonus");
    self.wave = gi(self.cfg, "wave");
    self.next_attack = gi(self.cfg, "first");
    self.t0 = 0.0;
  }
  to_save() {
    const self = this;
    return new D([["wave", self.wave], ["next", round((self.next_attack - self.g.time),1)], ["t0", round((self.t0 - self.g.time),1)]]);
  }
  load(d) {
    const self = this;
    self.wave = int(d.get("wave",self.wave));
    self.next_attack = (self.g.time + float(d.get("next",gi(self.cfg, "first"))));
    self.t0 = (self.g.time + float(d.get("t0",0)));
  }
  worker_goal() {
    const self = this;
    return (gi(self.cfg, "workers") + (6 * (self.p.age - 1)));
  }
  tier_cap() {
    const self = this;
    return Math.min(TIER_MAX,(2 + int(((self.g.time - self.t0) / gi(self.cfg, "pace")))));
  }
  army_cap() {
    const self = this;
    return null;
  }
  home() {
    const self = this;
    let h,bx,by;
    h = self.g.main_nest(self.pid);
    if (T(h)) {
      return h.center();
    }
    if ((has(self.g.allies, self.pid))) {
      [bx,by] = gi(gi(self.g.allies, self.pid), "base");
      return [(bx + 1.5), (by + 1.5)];
    }
    return gi(self.g.base, self.pid);
  }
  spot(typ,near,rmin=3,rmax=14) {
    const self = this;
    let g,s,cx,cy,cands,_,a,r,x,y;
    g = self.g;
    s = gi(gi(BLDS, typ), "size");
    [cx,cy] = near;
    cands = [];
    for (let $i372 = 0, $e372 = 140; $i372 < $e372; $i372++) {
      _ = $i372;
      a = g.rnd.uniform(0,(2 * math.pi));
      r = g.rnd.uniform(rmin,rmax);
      [x,y] = [int(((cx + (math.cos(a) * r)) - (s / 2))), int(((cy + (math.sin(a) * r)) - (s / 2)))];
      if ((T(g.can_place(typ,x,y,self.pid)) && T(self.margin(x,y,s)))) {
        cands.append([r, x, y]);
      }
    }
    if (!T(cands)) {
      return null;
    }
    sort(cands, {});
    return [gi(gi(cands, 0), 1), gi(gi(cands, 0), 2)];
  }
  margin(x,y,s) {
    const self = this;
    let g,j,i,tx,ty;
    g = self.g;
    for (let $i373 = (-1), $e373 = (s + 1); $i373 < $e373; $i373++) {
      j = $i373;
      for (let $i374 = (-1), $e374 = (s + 1); $i374 < $e374; $i374++) {
        i = $i374;
        [tx,ty] = [add(x, i), add(y, j)];
        if ((T(g.inb(tx,ty)) && T(gi(g.occ, g.idx(tx,ty))))) {
          return false;
        }
      }
    }
    return true;
  }
  build(typ,near=null,builders=1) {
    const self = this;
    let g,pos,kob,r,$375;
    g = self.g;
    pos = self.spot(typ,(T($375 = near) ? $375 : self.home()));
    if (!T(pos)) {
      return false;
    }
    kob = (() => { const $r = []; for (const $v376 of it(g.units(self.pid))) { const u = $v376; if (!(u.typ === "kobold")) continue; $r.push(u); } return $r; })();
    sort(kob, {key: ((u) => { return [((u.order == null) ? 0 : ((gi(u.order, 0) === "gather") ? 1 : 2)), math.hypot((u.x - gi(pos, 0)),(u.y - gi(pos, 1)))]; })});
    r = g.cmd_build(sl(kob, null, builders),typ,gi(pos, 0),gi(pos, 1),self.pid);
    return !isinstance(r, "str");
  }
  think() {
    const self = this;
    let g,p,pid,units,kob,army,hort,blds,have,b,hx,hy,building,t,max_tier,saving,cost,err,typ,idle,want,count,u,k,tot,kind,fields,threat,$388,$392;
    [g,p,pid] = [self.g, self.p, self.pid];
    units = g.units(pid);
    kob = (() => { const $r = []; for (const $v377 of it(units)) { const u = $v377; if (!(u.typ === "kobold")) continue; $r.push(u); } return $r; })();
    army = (() => { const $r = []; for (const $v378 of it(units)) { const u = $v378; if (!(u.typ !== "kobold")) continue; $r.push(u); } return $r; })();
    hort = g.main_nest(pid);
    if ((hort == null)) {
      return null;
    }
    blds = g.blds(pid);
    have = new D([]);
    for (const $v379 of it(blds)) {
      b = $v379;
      si(have, b.typ, (have.get(b.typ,0) + 1));
    }
    [hx,hy] = self.home();
    if ((((len(kob) + len(hort.queue)) < self.worker_goal()) && !T(hort.queue) && (gi(p.res, "nahrung") >= 50) && (hort.upg == null))) {
      g.cmd_train(hort,"kobold");
    }
    building = (() => { const $r = []; for (const $v380 of it(blds)) { const b = $v380; if (!!T(b.done)) continue; $r.push(b); } return $r; })();
    if ((((p.cap - p.pop) <= 3) && (p.cap < AI_POP) && !(() => {  for (const $v381 of it(building)) { const b = $v381; if ((b.typ === "hoehle")) return true; } return false; })() && (gi(p.res, "holz") >= 30))) {
      self.build("hoehle");
    }
    if ((!T(have.get("lager")) && (gi(p.res, "holz") >= 100) && ((g.time - self.t0) > 40))) {
      t = g.find_node(hx,hy,"holz",16);
      if (T(t)) {
        self.build("lager",t);
      }
    }
    if (((have.get("lager",0) < 2) && (p.age >= 2) && (gi(p.res, "holz") >= 160))) {
      t = g.find_node(hx,hy,"gold",16);
      if (T(t)) {
        self.build("lager",t);
      }
    }
    if ((!T(have.get("brut")) && ((g.time - self.t0) > 80) && (gi(p.res, "holz") >= 150))) {
      self.build("brut");
    }
    max_tier = self.tier_cap();
    saving = new D([]);
    if (((hort.tier < max_tier) && (hort.upg == null) && (len(kob) >= (Math.min(self.worker_goal(),gi(self.cfg, "workers")) - 6)))) {
      cost = upg_cost("hort",hort.tier);
      if (T(p.afford(cost))) {
        g.cmd_upgrade(hort);
      } else {
        saving = cost;
      }
    }
    if ((p.age >= 2)) {
      if ((!T(have.get("nest")) && (gi(p.res, "holz") >= 150) && (gi(p.res, "gold") >= 50))) {
        self.build("nest");
      }
      if (((gi(self.cfg, "name") !== "Leicht") && (have.get("turm",0) < (1 + (p.age === 3))) && (gi(p.res, "holz") >= 50) && (gi(p.res, "kristall") >= 80))) {
        self.build("turm",undefined,2);
      }
    }
    if (((p.age >= 3) && !T(have.get("horst")) && T(p.afford(gi(gi(BLDS, "horst"), "cost"))))) {
      self.build("horst");
    }
    for (const $v382 of it(blds)) {
      b = $v382;
      if ((T(b.done) && (b.upg == null) && (has(["brut", "nest", "horst", "turm", "hoehle"], b.typ)) && (b.tier < (hort.tier - 1)) && (g.rnd.random() < 0.2))) {
        [cost,err] = g.upg_check(b);
        if ((!T(err) && !T(saving))) {
          g.cmd_upgrade(b);
        }
      }
    }
    if (((!T(g.find_node(hx,hy,"nahrung",12)) || (gi(p.res, "holz") > 250)) && (have.get("feld",0) < Math.max(3,Math.floor(len(kob) / 3))) && (gi(p.res, "holz") >= 60))) {
      self.build("feld");
    }
    for (const $v383 of it(blds)) {
      b = $v383;
      if ((!T(b.done) || T(b.queue) || !T(b.d.get("train")) || (has(["hort", "posten"], b.typ)) || (b.upg != null))) {
        continue;
      }
      typ = gi(gi(b.d, "train"), 0);
      if (((self.army_cap() != null) && (len(army) >= self.army_cap()))) {
        continue;
      }
      if (((len(army) >= (6 + (2 * p.age))) && T(saving))) {
        continue;
      }
      if ((() => {  for (const $v384 of it(gi(gi(UNITS, typ), "cost").items())) { const [k,v] = $v384; if (!((gi(p.res, k) - v) >= (saving.get(k,0) * 0.8))) return false; } return true; })()) {
        g.cmd_train(b,typ);
      }
    }
    idle = (() => { const $r = []; for (const $v385 of it(kob)) { const u = $v385; if (!(u.order == null)) continue; $r.push(u); } return $r; })();
    if (T(idle)) {
      want = gi(self.WANT, p.age);
      count = (() => { const $r = new D(); for (const $v386 of it(RES)) { const k = $v386; $r.set(k, 0); } return $r; })();
      for (const $v387 of it(kob)) {
        u = $v387;
        if ((T(u.order) && (has(["gather", "farm"], gi(u.order, 0))))) {
          k = ((gi(u.order, 0) === "farm") ? "nahrung" : ((has(g.res, gi(u.order, 1))) ? gi(gi(NODES, gi(gi(g.res, gi(u.order, 1)), 0)), 0) : (T($388 = u.ckind) ? $388 : "holz")));
          si(count, k, (gi(count, k) + 1));
        }
      }
      for (const $v389 of it(idle)) {
        u = $v389;
        tot = (sum(count.values()) + 1);
        kind = max(want, {key: ((k) => { return (gi(want, k) - (gi(count, k) / tot)); })});
        fields = (() => { const $r = []; for (const $v390 of it(blds)) { const b = $v390; if (!((b.typ === "feld") && T(b.done) && !(() => {  for (const $v391 of it(kob)) { const o = $v391; if ((eq(o.order, ["farm", b.id]))) return true; } return false; })())) continue; $r.push(b); } return $r; })();
        if (((kind === "nahrung") && T(fields))) {
          u.order = ["farm", gi(fields, 0).id];
        } else {
          t = (T($392 = g.find_node(u.x,u.y,kind,20)) ? $392 : g.find_node(u.x,u.y,"holz",30));
          if (T(t)) {
            u.order = ["gather", t];
          }
        }
        si(count, kind, (gi(count, kind) + 1));
      }
    }
    threat = (() => { const $r = []; for (const $v393 of it(g.units())) { const e = $v393; if (!(T(g.foe(e.owner,pid)) && (math.hypot((e.x - hx),(e.y - hy)) < 16))) continue; $r.push(e); } return $r; })();
    if (T(threat)) {
      for (const $v394 of it(army)) {
        u = $v394;
        if ((!T(u.order) || (gi(u.order, 0) !== "attack"))) {
          u.order = ["attack", gi(threat, 0).id];
        }
      }
      return null;
    }
    self.offense(army);
  }
  offense(army) {
    const self = this;
    let g,target,tx,ty,$395,$396;
    g = self.g;
    if (((g.time >= self.next_attack) && (len(army) >= Math.min(self.wave,40)))) {
      target = (T($396 = g.main_nest(0)) ? $396 : gi((T($395 = g.blds(0)) ? $395 : [null]), 0));
      if (T(target)) {
        [tx,ty] = target.center();
        g.cmd_move(army,tx,ty,true);
        self.wave = iadd(self.wave, gi(self.cfg, "grow"));
        self.next_attack = add(g.time, gi(self.cfg, "every"));
        g.msg(0,"🔥 Die Glutklauen greifen an!");
      }
    }
  }
}
AI.prototype.WANT = new D([[1, new D([["nahrung", 0.5], ["holz", 0.4], ["gold", 0.1], ["kristall", 0]])], [2, new D([["nahrung", 0.4], ["holz", 0.3], ["gold", 0.2], ["kristall", 0.1]])], [3, new D([["nahrung", 0.35], ["holz", 0.25], ["gold", 0.25], ["kristall", 0.15]])]]);
class AllyAI extends AI {
  __init__(game,pid) {
    const self = this;
    [self.g,self.pid] = [game, pid];
    self.p = gi(game.players, pid);
    self.cfg = ALLY_CFG;
    self.bonus = 1.0;
    self.wave = gi(ALLY_CFG, "wave");
    self.next_attack = (game.time + 240);
    self.t0 = game.time;
    self.helped = 0.0;
    if (T(game.is_rival(pid))) {
      self.next_attack = add(game.time, ((gi(gi(game.allies, pid), "kind") === "rhelp") ? 900 : 600));
    }
  }
  worker_goal() {
    const self = this;
    return Math.min(10,(6 + (2 * (self.p.age - 1))));
  }
  tier_cap() {
    const self = this;
    return Math.max(1,Math.min(TIER_MAX,self.g.nest_tier(0)));
  }
  army_cap() {
    const self = this;
    return (4 + (2 * self.p.age));
  }
  think() {
    const self = this;
    let g,p,want,have;
    g = self.g;
    if ((g.main_nest(self.pid) == null)) {
      return null;
    }
    p = self.p;
    for (const $v397 of it([["gold", "nahrung"], ["gold", "holz"], ["kristall", "nahrung"]])) {
      [want,have] = $v397;
      if (((gi(p.res, want) < 80) && (gi(p.res, have) > 400))) {
        si(p.res, have, (gi(p.res, have) - 100));
        si(p.res, want, (gi(p.res, want) + 40));
      }
    }
    AI.think(self);
  }
  offense(army) {
    const self = this;
    let g,h0,hx,hy,threat,free,u,target,tx,ty,$402;
    g = self.g;
    if (!T(army)) {
      return null;
    }
    if (T(g.is_rival(self.pid))) {
      return self.rival_offense(army);
    }
    h0 = g.main_nest(0);
    if (T(h0)) {
      [hx,hy] = h0.center();
      threat = (() => { const $r = []; for (const $v398 of it(g.units())) { const e = $v398; if (!(T(g.foe(e.owner,0)) && (math.hypot((e.x - hx),(e.y - hy)) < 20))) continue; $r.push(e); } return $r; })();
      if (T(threat)) {
        free = (() => { const $r = []; for (const $v399 of it(army)) { const u = $v399; if (!(!T(u.order) || (gi(u.order, 0) !== "attack"))) continue; $r.push(u); } return $r; })();
        for (const $v400 of it(free)) {
          u = $v400;
          u.order = ["attack", gi(threat, 0).id];
        }
        if ((T(free) && ((g.time - self.helped) > 60))) {
          self.helped = g.time;
          g.msg(0,fmt("🛡️ %s eilt dir zu Hilfe!", [gi(gi(g.allies, self.pid), "name")]));
          g.events.append(["ally_help", self.pid]);
        }
        return null;
      }
    }
    if (((g.time >= self.next_attack) && (len(army) >= Math.min(self.wave,self.army_cap())))) {
      target = (T($402 = g.main_nest(1)) ? $402 : ((() => {  for (const $v401 of it(g.blds(1))) { const b = $v401; return b; } return undefined; })() ?? null));
      if (T(target)) {
        [tx,ty] = target.center();
        g.cmd_move(army,tx,ty,true);
        self.wave = iadd(self.wave, gi(self.cfg, "grow"));
        self.next_attack = add(g.time, gi(self.cfg, "every"));
        g.msg(0,fmt("⚔️ %s zieht gegen die Glutklauen!", [gi(gi(g.allies, self.pid), "name")]));
        g.events.append(["ally_attack", self.pid]);
      }
    }
  }
  rival_offense(army) {
    const self = this;
    let g,target,tx,ty,$404;
    g = self.g;
    if (((g.time < self.next_attack) || (len(army) < Math.min(self.wave,self.army_cap())))) {
      return null;
    }
    target = (T($404 = g.main_nest(0)) ? $404 : ((() => {  for (const $v403 of it(g.blds(0))) { const b = $v403; return b; } return undefined; })() ?? null));
    if (!T(target)) {
      return null;
    }
    [tx,ty] = target.center();
    g.cmd_move(army,tx,ty,true);
    self.wave = iadd(self.wave, gi(self.cfg, "grow"));
    self.next_attack = add(add(g.time, gi(self.cfg, "every")), ((gi(gi(g.allies, self.pid), "kind") === "rhelp") ? 540 : 120));
    g.msg(0,fmt("⚔️ %s greift dein Reich an!", [gi(gi(g.allies, self.pid), "name")]));
    g.events.append(["rival_attack", self.pid]);
  }
}
export {TICK,CARRY,POP_MAX,AI_POP,CROWD,TIER_MAX,MAP_N,RAID_N,RAID_TIME,OFFLINE_MAX,INF,NB,WORK,PATH_LIMIT,PATH_BUDGET,RES,RES_ORDER,NODES,GATHER,UNITS,UNIT_ORDER,ARMY,HEAL_N,BUILDERS,MONSTERS,BLDS,BLD_ORDER,FISH_TIME,FISH_CATCH,WALLS,AGES,TEAMS,SLOT_COLORS,ALLY_PIDS,N_PLAYERS,ALLY_NAMES,ALLY_CFG,DIFF,UPG_BASE,TECH_GATES,TECH_NAMES,TECH_AT,TRAINER,TECH_EFFECT,TECHS,_typ,_names,_i,_ic,_nm,_g,_base,_f,_cost,tech_key,cost_text,age_of,bld_mul,unit_mul,monster_mul,upg_cost,upg_time,lair_pack,lair_loot,nest_loot,FORT_R,RESERVED,SIEGE_TIME,SIEGE_FAR,world_seed,world_spots,Player,Ent,tile_bb,Game,_jo,_jl,_Src,AI,AllyAI};
