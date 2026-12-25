// Automatisch übersetzt aus luna_farm.py – nicht von Hand ändern (werkzeug/regeln_uebersetzen.py)
import {gi,si,di,sl,eq,has,add,iadd,mul,mod,fmt,it,T,D,S,pop,sort,join,call,int,float,str,len,round,list,mkset,mkdict,sorted,enumerate,zip,range,sum,min,max,any,all,next,isinstance,getattr,setattr,hasattr,bytearray,reversed,map,delslice,bset,bound} from './py.js';
import * as luna_chat from './luna_chat.js';
import * as DL from './luna_daylight.js';
import {hashlib,json,math,random,secrets,time} from './py.js';
let BG,FG,CARD,MUTED,ACC,GOLD,CROPS,CROP,GOODS,TREE_SECS,TREE_HOLZ,TREE_APFEL,PRODUCTS,FABS,ANIMALS,PEN_MAX,FAB,_a,_n,IS_ANIMAL,FAB_MAX,BUILDINGS,BUILD,MAX_TIER,PRESTIGE_COINS,RATE,TAX,WATER,HELP_REWARD,HELP_PER_DAY,MAX_BODY,GW,GH,VIEW_W,VIEW_H,DIMS,PATH_COST,STAGE_TIERS,STAGE_NAMES,BCOLOR,DEFAULT_BLD;
[BG,FG,CARD,MUTED,ACC] = ["#1e1631", "#efe9ff", "#2a2043", "#8f84a8", "#ff6fa5"];
GOLD = "#ffd27a";
CROPS = [["weizen", "Weizen", "🌾", 120, 3, 2, 1], ["karotte", "Karotten", "🥕", 300, 3, 4, 2], ["kartoffel", "Kartoffeln", "🥔", 600, 4, 5, 4], ["zuckerrohr", "Zuckerrohr", "🎋", 900, 4, 6, 5], ["tomate", "Tomaten", "🍅", 1200, 4, 9, 6], ["baumwolle", "Baumwolle", "☁️", 1500, 4, 8, 7], ["mais", "Mais", "🌽", 1800, 5, 10, 8], ["erdbeere", "Erdbeeren", "🍓", 2700, 6, 12, 11], ["kuerbis", "Kürbisse", "🎃", 5400, 4, 45, 14], ["feuerschote", "Feuerschoten", "🌶️", 10800, 5, 100, 18]];
CROP = (() => { const $r = new D(); for (const $v1 of it(CROPS)) { const c = $v1; $r.set(gi(c, 0), c); } return $r; })();
GOODS = (() => { const $r = new D(); for (const $v2 of it(CROPS)) { const c = $v2; $r.set(gi(c, 0), [gi(c, 1), gi(c, 2), gi(c, 5)]); } return $r; })();
si(GOODS, "apfel", ["Äpfel", "🍎", 3]);
[TREE_SECS,TREE_HOLZ,TREE_APFEL] = [600, 3, 2];
PRODUCTS = new D([["mehl", ["Mehl", "🥣", 9]], ["futter", ["Tierfutter", "🪣", 12]], ["apfelsaft", ["Apfelsaft", "🧃", 14]], ["karottensaft", ["Karottensaft", "🥤", 18]], ["zucker", ["Zucker", "🍬", 27]], ["brot", ["Brot", "🍞", 27]], ["kuchen", ["Kuchen", "🍰", 104]], ["stoff", ["Stoff", "🧵", 36]], ["milch", ["Milch", "🥛", 40]], ["kaese", ["Käse", "🧀", 180]], ["marmelade", ["Marmelade", "🍯", 95]], ["eisen", ["Eisenbarren", "🔩", 60]], ["butter", ["Butter", "🧈", 110]], ["wolle", ["Wolle", "🐑", 38]], ["speck", ["Speck", "🥓", 55]], ["eier", ["Eier", "🥚", 22]], ["pullover", ["Wollpullover", "🧥", 160]]]);
GOODS.update(PRODUCTS);
FABS = [["muehle", "Getreidemühle", "🌾", "Mahlt Weizen zu Mehl und Weizen mit Karotten zu Tierfutter", 3, 300, 40, [["mehl", new D([["weizen", 3]]), 60], ["futter", new D([["weizen", 2], ["karotte", 1]]), 60]]], ["saftpresse", "Saftpresse", "🧃", "Presst Äpfel und Karotten zu Saft", 4, 400, 50, [["apfelsaft", new D([["apfel", 3]]), 90], ["karottensaft", new D([["karotte", 3]]), 120]]], ["zuckermuehle", "Zuckermühle", "🎋", "Macht aus Zuckerrohr feinen Zucker", 5, 600, 70, [["zucker", new D([["zuckerrohr", 3]]), 120]]], ["baeckerei", "Bäckerei", "🥖", "Backt Brot und Erdbeerkuchen", 6, 900, 90, [["brot", new D([["mehl", 2]]), 180], ["kuchen", new D([["mehl", 2], ["erdbeere", 2], ["zucker", 1]]), 300]]], ["weberei", "Weberei", "🧶", "Webt Baumwolle zu Stoff und strickt Wolle zu Pullovern", 7, 1200, 110, [["stoff", new D([["baumwolle", 3]]), 240], ["pullover", new D([["wolle", 3]]), 300]]], ["molkerei", "Molkerei", "🐄", "Macht aus Milch Butter und Käse", 9, 1800, 150, [["butter", new D([["milch", 2]]), 200], ["kaese", new D([["milch", 3]]), 300]]], ["marmelade", "Marmeladenküche", "🍯", "Kocht Erdbeeren mit Zucker zu Marmelade", 11, 2500, 180, [["marmelade", new D([["erdbeere", 3], ["zucker", 1]]), 240]]], ["schmelze", "Schmelze", "🔥", "Schmilzt mit Holzkohle Erz zu Eisenbarren", 13, 3500, 250, [["eisen", new D([["holz", 8]]), 300]]]];
ANIMALS = [["huehnerstall", "Hühnerstall", "🐔", "Hühner legen Eier – sie fressen Mais und Weizen", 2, 200, 30, [["eier", new D([["mais", 1], ["weizen", 2]]), 120]]], ["schweinestall", "Schweinestall", "🐖", "Schweine geben Speck – sie fressen Tierfutter", 4, 500, 60, [["speck", new D([["futter", 3]]), 300]]], ["kuhweide", "Kuhweide", "🐄", "Kühe geben Milch – sie fressen Tierfutter", 5, 700, 80, [["milch", new D([["futter", 2]]), 180]]], ["schafweide", "Schafweide", "🐑", "Schafe geben Wolle – sie fressen Tierfutter", 6, 800, 90, [["wolle", new D([["futter", 2]]), 240]]]];
PEN_MAX = 4;
FAB = (() => { const $r = new D(); for (const $v3 of it(add(FABS, ANIMALS))) { const x = $v3; $r.set(gi(x, 0), x); } return $r; })();
for (const $v4 of it(ANIMALS)) {
  _a = $v4;
  for (let $i5 = 2, $e5 = (PEN_MAX + 1); $i5 < $e5; $i5++) {
    _n = $i5;
    si(FAB, fmt("%s_%d", [gi(_a, 0), _n]), _a);
  }
}
IS_ANIMAL = (() => { const $r = new S(); for (const $v6 of it(FAB.items())) { const [k,v] = $v6; if (!(has(ANIMALS, v))) continue; $r.add(k); } return $r; })();
function fab_base(fid) {
  return ((has(FAB, fid)) ? gi(gi(FAB, fid), 0) : fid);
}
function pen_ids(base) {
  return add([base], (() => { const $r = []; for (let $i7 = 2, $e7 = (PEN_MAX + 1); $i7 < $e7; $i7++) { const n = $i7; $r.push(fmt("%s_%d", [base, n])); } return $r; })());
}
function pen_count(f,base) {
  return sum((() => { let $9; const $r = []; for (const $v8 of it(pen_ids(base))) { const i = $v8; if (!T((T($9 = f.get("fab")) ? $9 : new D([])).get(i))) continue; $r.push(1); } return $r; })());
}
function fab_label(fid) {
  let base,nr;
  base = fab_base(fid);
  nr = sl(fid, (len(base) + 1), null);
  return add(gi(gi(FAB, fid), 1), (T(nr) ? add(" ", nr) : ""));
}
FAB_MAX = 10;
BUILDINGS = [["haus", "Bauernhaus", "🏡", "+5 % Erntepreis, mehr Felder, neue Pflanzen", 80, 20], ["felder", "Äcker", "🚜", "+15 % Ernte pro Tier", 40, 10], ["wald", "Wald", "🌳", "+15 % Holz pro Tier", 35, 6], ["scheune", "Scheune", "🛖", "+60 Lagerplatz pro Tier", 50, 12], ["brunnen", "Brunnen", "⛲", "−2 % Wachstumszeit pro Tier", 60, 15], ["markt", "Markt", "🏪", "+4 % Verkaufspreis pro Tier", 70, 15], ["saege", "Sägewerk", "🪚", "+6 % Holz pro Tier", 55, 10]];
BUILD = (() => { const $r = new D(); for (const $v10 of it(BUILDINGS)) { const b = $v10; $r.set(gi(b, 0), b); } return $r; })();
MAX_TIER = 20;
PRESTIGE_COINS = 50;
RATE = 20;
TAX = 0.1;
WATER = 0.3;
[HELP_REWARD,HELP_PER_DAY] = [3, 20];
function state(data) {
  let f,now,b,k,v;
  f = data.setdefault("farm",new D([]));
  if (!T(f.get("fields"))) {
    now = time.time();
    f.update(mkdict(null, [["taler", 50], ["holz", 10], ["store", new D([])], ["seed", "weizen"], ["log", []], ["seen", []], ["help_since", "12h"], ["fields", (() => { const $r = []; for (let $i11 = 0, $e11 = 4; $i11 < $e11; $i11++) { const _ = $i11; $r.push(new D([["c", ""], ["s", 0], ["r", 0], ["w", ""]])); } return $r; })()], ["trees", (() => { const $r = []; for (let $i12 = 0, $e12 = 2; $i12 < $e12; $i12++) { const _ = $i12; $r.push(new D([["s", now], ["r", add(now, TREE_SECS)], ["w", ""]])); } return $r; })()], ["b", (() => { const $r = new D(); for (const $v13 of it(BUILDINGS)) { const b = $v13; $r.set(gi(b, 0), 1); } return $r; })()], ["created", int(now)]]));
  }
  f.setdefault("b",new D([]));
  for (const $v14 of it(BUILDINGS)) {
    b = $v14;
    gi(f, "b").setdefault(gi(b, 0),1);
  }
  for (const $v15 of it([["store", new D([])], ["log", []], ["seen", []], ["taler", 0], ["holz", 0], ["seed", "weizen"], ["help_since", "12h"], ["trees", []], ["helped", new D([])]])) {
    [k,v] = $v15;
    f.setdefault(k,v);
  }
  return f;
}
function tier(f,bid) {
  return int(gi(f, "b").get(bid,1));
}
function prestige(f) {
  return int(f.get("prestige",0));
}
function max_fields(f) {
  let h;
  h = (2 * (tier(f,"haus") - 1));
  return Math.max(((4 + h) + (4 * prestige(f))),((int(f.get("kept_f",0)) + 4) + h));
}
function max_trees(f) {
  let h;
  h = (tier(f,"haus") - 1);
  return Math.max(((2 + h) + (2 * prestige(f))),((int(f.get("kept_t",0)) + 2) + h));
}
function capacity(f) {
  return (80 + (60 * (tier(f,"scheune") - 1)));
}
function stored(f) {
  return sum(gi(f, "store").values());
}
function prestige_grow(n) {
  return Math.max(0.4,(1 - (0.05 * n)));
}
function grow_factor(f) {
  return ((1 - (0.02 * (tier(f,"brunnen") - 1))) * prestige_grow(prestige(f)));
}
function price(f,gid) {
  return (((gi(gi(GOODS, gid), 2) * (1 + (0.04 * (tier(f,"markt") - 1)))) * (1 + (0.05 * (tier(f,"haus") - 1)))) * (1 + (0.1 * prestige(f))));
}
function crop_yield(f,cid) {
  return Math.max(1,int(round((gi(gi(CROP, cid), 4) * (1 + (0.15 * (tier(f,"felder") - 1)))))));
}
function wood_yield(f) {
  let m;
  m = ((1 + (0.15 * (tier(f,"wald") - 1))) * (1 + (0.06 * (tier(f,"saege") - 1))));
  return Math.max(1,int(round((TREE_HOLZ * m))));
}
function unlocked(f,cid) {
  return (tier(f,"haus") >= gi(gi(CROP, cid), 6));
}
function upgrade_cost(f,bid) {
  let t,_,tb,hb;
  t = tier(f,bid);
  [_,_,_,_,tb,hb] = gi(BUILD, bid);
  return [int(round((tb * Math.pow(1.42, (t - 1))))), int(round((hb * Math.pow(1.38, (t - 1)))))];
}
function field_cost(f) {
  return (25 + (20 * len(gi(f, "fields"))));
}
function tree_cost(f) {
  return (15 + (10 * len(gi(f, "trees"))));
}
function progress(p,now) {
  let span;
  if (!T(p.get("r"))) {
    return 0.0;
  }
  span = Math.max(1.0,(gi(p, "r") - gi(p, "s")));
  return Math.max(0.0,Math.min(1.0,((now - gi(p, "s")) / span)));
}
function ready(p,now) {
  return (T(p.get("r")) && (now >= gi(p, "r")));
}
function log(f,text) {
  gi(f, "log").append([int(time.time()), text]);
  delslice(gi(f, "log"), null, (-30));
}
function plant(f,i,cid,now) {
  let p,cost,secs;
  p = gi(gi(f, "fields"), i);
  if (T(gi(p, "c"))) {
    return [false, "Hier wächst schon etwas."];
  }
  if (!T(unlocked(f,cid))) {
    return [false, fmt("%s gibt's ab Bauernhaus Tier %d.", [gi(gi(CROP, cid), 1), gi(gi(CROP, cid), 6)])];
  }
  cost = gi(gi(CROP, cid), 5);
  if ((gi(f, "taler") < cost)) {
    return [false, fmt("Nicht genug Taler für Saatgut (%d).", [cost])];
  }
  si(f, "taler", (gi(f, "taler") - cost));
  secs = (gi(gi(CROP, cid), 3) * grow_factor(f));
  p.update(mkdict(null, [["c", cid], ["s", now], ["r", add(now, secs)], ["w", ""]]));
  return [true, ""];
}
function harvest_field(f,i,now) {
  let p,n,cid;
  p = gi(gi(f, "fields"), i);
  if ((!T(gi(p, "c")) || !T(ready(p,now)))) {
    return [false, ""];
  }
  n = crop_yield(f,gi(p, "c"));
  if ((add(stored(f), n) > capacity(f))) {
    return [false, "Die Scheune ist voll! Verkauf erst etwas auf dem Markt."];
  }
  si(gi(f, "store"), gi(p, "c"), add(gi(f, "store").get(gi(p, "c"),0), n));
  cid = gi(p, "c");
  p.update(mkdict(null, [["c", ""], ["s", 0], ["r", 0], ["w", ""]]));
  return [true, fmt("+%d %s", [n, gi(gi(CROP, cid), 2)])];
}
function harvest_tree(f,i,now) {
  let p,apples,h,secs;
  p = gi(gi(f, "trees"), i);
  if (!T(ready(p,now))) {
    return [false, ""];
  }
  apples = ((add(stored(f), TREE_APFEL) <= capacity(f)) ? TREE_APFEL : 0);
  h = wood_yield(f);
  si(f, "holz", iadd(gi(f, "holz"), h));
  if (T(apples)) {
    si(gi(f, "store"), "apfel", add(gi(f, "store").get("apfel",0), apples));
  }
  secs = (TREE_SECS * grow_factor(f));
  p.update(mkdict(null, [["s", now], ["r", add(now, secs)], ["w", ""]]));
  return [true, add(fmt("+%d 🪵", [h]), (T(apples) ? fmt(" +%d 🍎", [apples]) : ""))];
}
function harvest_all(f,now) {
  let got,full,i,ok,msg,$17;
  [got,full] = [0, false];
  for (let $i16 = 0, $e16 = len(gi(f, "fields")); $i16 < $e16; $i16++) {
    i = $i16;
    [ok,msg] = harvest_field(f,i,now);
    got = iadd(got, ok);
    full = (T($17 = full) ? $17 : (has(msg, "voll")));
  }
  for (let $i18 = 0, $e18 = len(gi(f, "trees")); $i18 < $e18; $i18++) {
    i = $i18;
    got = iadd(got, gi(harvest_tree(f,i,now), 0));
  }
  return [got, full];
}
function plant_all(f,cid,now) {
  let n,i,p,ok,msg;
  n = 0;
  for (const $v19 of it(enumerate(gi(f, "fields")))) {
    [i,p] = $v19;
    if (!T(gi(p, "c"))) {
      [ok,msg] = plant(f,i,cid,now);
      if (!T(ok)) {
        return [n, msg];
      }
      n = (n + 1);
    }
  }
  return [n, ""];
}
function sell(f,gid,n) {
  let money;
  n = Math.min(n,gi(f, "store").get(gid,0));
  if ((n <= 0)) {
    return 0;
  }
  money = int(round((price(f,gid) * n)));
  si(gi(f, "store"), gid, (gi(gi(f, "store"), gid) - n));
  if (!T(gi(gi(f, "store"), gid))) {
    di(gi(f, "store"), gid);
  }
  si(f, "taler", iadd(gi(f, "taler"), money));
  si(f, "earned", add(f.get("earned",0), money));
  if ((has(PRODUCTS, gid))) {
    si(f, "fab_sold", add(f.get("fab_sold",0), n));
  }
  return money;
}
function sell_all(f) {
  return sum((() => { const $r = []; for (const $v20 of it(list(gi(f, "store")))) { const g = $v20; $r.push(sell(f,g,gi(f, "store").get(g,0))); } return $r; })());
}
function upgrade(f,bid) {
  let t,h;
  if ((tier(f,bid) >= MAX_TIER)) {
    return [false, fmt("Schon auf Tier %d – mehr geht nicht!", [MAX_TIER])];
  }
  [t,h] = upgrade_cost(f,bid);
  if (((gi(f, "taler") < t) || (gi(f, "holz") < h))) {
    return [false, fmt("Dafür brauchst du %d Taler und %d Holz.", [t, h])];
  }
  si(f, "taler", (gi(f, "taler") - t));
  si(f, "holz", (gi(f, "holz") - h));
  si(gi(f, "b"), bid, (tier(f,bid) + 1));
  return [true, fmt("%s ist jetzt Tier %d!", [gi(gi(BUILD, bid), 1), gi(gi(f, "b"), bid)])];
}
function build_field(f) {
  let c;
  if ((len(gi(f, "fields")) >= max_fields(f))) {
    return [false, "Mehr Felder gibt's erst mit einem größeren Bauernhaus."];
  }
  c = field_cost(f);
  if ((gi(f, "taler") < c)) {
    return [false, fmt("Ein neues Feld kostet %d Taler.", [c])];
  }
  si(f, "taler", (gi(f, "taler") - c));
  gi(f, "fields").append(new D([["c", ""], ["s", 0], ["r", 0], ["w", ""]]));
  return [true, "Neues Feld gebaut!"];
}
function plant_tree(f,now) {
  let c;
  if ((len(gi(f, "trees")) >= max_trees(f))) {
    return [false, "Mehr Bäume gibt's erst mit einem größeren Bauernhaus."];
  }
  c = tree_cost(f);
  if ((gi(f, "taler") < c)) {
    return [false, fmt("Ein Baum kostet %d Taler.", [c])];
  }
  si(f, "taler", (gi(f, "taler") - c));
  gi(f, "trees").append(new D([["s", now], ["r", add(now, (TREE_SECS * grow_factor(f)))], ["w", ""]]));
  return [true, "Baum gepflanzt!"];
}
function can_prestige(f) {
  let missing;
  missing = (() => { const $r = []; for (const $v21 of it(BUILDINGS)) { const b = $v21; if (!(tier(f,gi(b, 0)) < MAX_TIER)) continue; $r.push(gi(b, 1)); } return $r; })();
  return [!T(missing), missing];
}
function prestige_up(f,data,now) {
  let ok,missing,n,st,p,$22,$25;
  [ok,missing] = can_prestige(f);
  if (!T(ok)) {
    return [false, fmt("Für Prestige müssen alle Gebäude auf Tier %d sein (fehlt: %s).", [MAX_TIER, join(", ", missing)])];
  }
  $22 = (prestige(f) + 1);
  n = $22;
  si(f, "prestige", $22);
  f.update(mkdict(null, [["taler", 50], ["holz", 10], ["store", new D([])], ["seed", "weizen"], ["b", (() => { const $r = new D(); for (const $v23 of it(BUILDINGS)) { const b = $v23; $r.set(gi(b, 0), 1); } return $r; })()], ["kept_f", len(gi(f, "fields"))], ["kept_t", len(gi(f, "trees"))]]));
  for (const $v24 of it((T($25 = f.get("fab")) ? $25 : new D([])).values())) {
    st = $v24;
    st.update(mkdict(null, [["t", 1], ["q", []]]));
  }
  for (const $v26 of it(gi(f, "fields"))) {
    p = $v26;
    p.update(mkdict(null, [["c", ""], ["s", 0], ["r", 0], ["w", ""]]));
  }
  for (const $v27 of it(gi(f, "trees"))) {
    p = $v27;
    p.update(mkdict(null, [["s", now], ["r", add(now, (TREE_SECS * grow_factor(f)))], ["w", ""]]));
  }
  si(data, "coins", (int(data.get("coins",0)) + PRESTIGE_COINS));
  log(f,fmt("⭐ Prestige %d: Neustart mit %d Feldern und %d Bäumen (+%d Mondmünzen)", [n, len(gi(f, "fields")), len(gi(f, "trees")), PRESTIGE_COINS]));
  return [true, fmt("⭐ Prestige %d! Felder und Bäume bleiben – ab jetzt +%d %% Preis und %d %% schnelleres Wachstum. +%d Mondmünzen!", [n, (10 * n), round((100 * (1 - prestige_grow(n)))), PRESTIGE_COINS])];
}
function fab_tier(f,fid) {
  let $28;
  return int((T($28 = f.get("fab")) ? $28 : new D([])).get(fid,new D([])).get("t",0));
}
function fab_unlocked(f,fid) {
  return (tier(f,"haus") >= gi(gi(FAB, fid), 4));
}
function fab_speed(f,fid) {
  return (1 - (0.06 * (Math.max(1,fab_tier(f,fid)) - 1)));
}
function fab_slots(f,fid) {
  return (2 + Math.max(1,fab_tier(f,fid)));
}
function fab_upgrade_cost(f,fid) {
  let t;
  t = fab_tier(f,fid);
  return [int(round(((gi(gi(FAB, fid), 5) * 0.6) * Math.pow(1.5, (t - 1))))), int(round(((gi(gi(FAB, fid), 6) * 0.5) * Math.pow(1.45, (t - 1)))))];
}
function recipe(fid,out) {
  let r;
  for (const $v29 of it(gi(gi(FAB, fid), 7))) {
    r = $v29;
    if ((eq(gi(r, 0), out))) {
      return r;
    }
  }
  return null;
}
function have(f,item) {
  return ((item === "holz") ? int(gi(f, "holz")) : int(gi(f, "store").get(item,0)));
}
function pen_build_cost(f,base) {
  let k;
  k = (1 + (0.5 * pen_count(f,base)));
  return [int(round((gi(gi(FAB, base), 5) * k))), int(round((gi(gi(FAB, base), 6) * k)))];
}
function fab_build(f,fid) {
  let _,name,emo,need,ct,ch,nr,free;
  fid = fab_base(fid);
  [_,name,emo,_,need,ct,ch,_] = gi(FAB, fid);
  nr = 1;
  if ((has(IS_ANIMAL, fid))) {
    free = (() => { const $r = []; for (const $v30 of it(pen_ids(fid))) { const i = $v30; if (!!T(fab_tier(f,i))) continue; $r.push(i); } return $r; })();
    if (!T(free)) {
      return [false, fmt("Du hast schon %d × %s – mehr geht nicht.", [PEN_MAX, name])];
    }
    [ct,ch] = pen_build_cost(f,fid);
    nr = ((PEN_MAX - len(free)) + 1);
    fid = gi(free, 0);
  } else if (T(fab_tier(f,fid))) {
    return [false, fmt("%s steht schon.", [name])];
  }
  if ((tier(f,"haus") < need)) {
    return [false, fmt("%s gibt's ab Bauernhaus Tier %d.", [name, need])];
  }
  if (((gi(f, "taler") < ct) || (gi(f, "holz") < ch))) {
    return [false, fmt("%s kostet %d Taler und %d Holz.", [name, ct, ch])];
  }
  si(f, "taler", (gi(f, "taler") - ct));
  si(f, "holz", (gi(f, "holz") - ch));
  si(f.setdefault("fab",new D([])), fid, new D([["t", 1], ["q", []]]));
  if ((has(IS_ANIMAL, fid))) {
    return [true, fmt("%s %s%s gebaut! Klick drauf, um die Tiere zu füttern.", [emo, name, ((nr > 1) ? fmt(" Nr. %d", [nr]) : "")])];
  }
  return [true, fmt("%s %s gebaut! Klick sie an, um Waren herzustellen.", [emo, name])];
}
function fab_upgrade(f,fid) {
  let t,ct,ch;
  t = fab_tier(f,fid);
  if (!T(t)) {
    return [false, ""];
  }
  if ((t >= FAB_MAX)) {
    return [false, fmt("Schon auf Tier %d – mehr geht nicht!", [FAB_MAX])];
  }
  [ct,ch] = fab_upgrade_cost(f,fid);
  if (((gi(f, "taler") < ct) || (gi(f, "holz") < ch))) {
    return [false, fmt("Dafür brauchst du %d Taler und %d Holz.", [ct, ch])];
  }
  si(f, "taler", (gi(f, "taler") - ct));
  si(f, "holz", (gi(f, "holz") - ch));
  si(gi(gi(f, "fab"), fid), "t", (t + 1));
  if ((has(IS_ANIMAL, fid))) {
    return [true, fmt("%s ist jetzt Tier %d – mehr Tiere, die schneller liefern!", [fab_label(fid), (t + 1)])];
  }
  return [true, fmt("%s ist jetzt Tier %d – schneller und mit mehr Plätzen!", [gi(gi(FAB, fid), 1), (t + 1)])];
}
function fab_start(f,fid,out,now) {
  let st,r,miss,k,n,start,$31;
  st = (T($31 = f.get("fab")) ? $31 : new D([])).get(fid);
  r = recipe(fid,out);
  if ((!T(st) || !T(r))) {
    return [false, ""];
  }
  if ((len(gi(st, "q")) >= fab_slots(f,fid))) {
    return [false, fmt("Alle %d Plätze sind belegt – hol fertige Waren ab oder bau die Fabrik aus.", [fab_slots(f,fid)])];
  }
  miss = (() => { const $r = []; for (const $v32 of it(gi(r, 1).items())) { const [k,n] = $v32; if (!(have(f,k) < n)) continue; $r.push([k, n]); } return $r; })();
  if (T(miss)) {
    return [false, add("Es fehlt: ", join(", ", (() => { const $r = []; for (const $v33 of it(miss)) { const [k,n] = $v33; $r.push(fmt("%d %s", [(n - have(f,k)), ((k === "holz") ? "Holz" : gi(gi(GOODS, k), 0))])); } return $r; })()))];
  }
  for (const $v34 of it(gi(r, 1).items())) {
    [k,n] = $v34;
    if ((k === "holz")) {
      si(f, "holz", (gi(f, "holz") - n));
    } else {
      si(gi(f, "store"), k, (gi(gi(f, "store"), k) - n));
      if (!T(gi(gi(f, "store"), k))) {
        di(gi(f, "store"), k);
      }
    }
  }
  start = max(add([now], (() => { const $r = []; for (const $v35 of it(gi(st, "q"))) { const j = $v35; $r.push(gi(j, 2)); } return $r; })()), {});
  gi(st, "q").append([out, start, add(start, (gi(r, 2) * fab_speed(f,fid)))]);
  return [true, fmt("%s %s in Arbeit – fertig in %s.", [gi(gi(GOODS, out), 1), gi(gi(GOODS, out), 0), mmss((gi(gi(gi(st, "q"), (-1)), 2) - now))])];
}
function fab_done(f,fid,now) {
  let st,$36;
  st = (T($36 = f.get("fab")) ? $36 : new D([])).get(fid);
  return (T(st) ? sum((() => { const $r = []; for (const $v37 of it(gi(st, "q"))) { const j = $v37; if (!(gi(j, 2) <= now)) continue; $r.push(1); } return $r; })()) : 0);
}
function fab_collect(f,fid,now) {
  let st,got,full,keep,j,$38;
  st = (T($38 = f.get("fab")) ? $38 : new D([])).get(fid);
  [got,full] = [[], false];
  if (!T(st)) {
    return [got, full];
  }
  keep = [];
  for (const $v39 of it(gi(st, "q"))) {
    j = $v39;
    if (((gi(j, 2) <= now) && !T(full))) {
      if (((stored(f) + 1) > capacity(f))) {
        full = true;
        keep.append(j);
        continue;
      }
      si(gi(f, "store"), gi(j, 0), (gi(f, "store").get(gi(j, 0),0) + 1));
      got.append(gi(j, 0));
    } else {
      keep.append(j);
    }
  }
  si(st, "q", keep);
  return [got, full];
}
function exchange_preview(taler) {
  let per,coins,tax;
  per = int(round((RATE * (1 + TAX))));
  coins = Math.floor(Math.max(0,int(taler)) / per);
  tax = ((coins * per) - (coins * RATE));
  return [(coins * per), coins, tax];
}
function exchange(f,data,taler) {
  let used,coins,tax,before;
  taler = Math.min(int(taler),int(gi(f, "taler")));
  [used,coins,tax] = exchange_preview(taler);
  if ((coins <= 0)) {
    return [false, fmt("Für 1 Mondmünze brauchst du mindestens %d Taler (inkl. Steuern).", [int(round((RATE * (1 + TAX))))])];
  }
  before = int(data.get("coins",0));
  si(f, "taler", (gi(f, "taler") - used));
  si(data, "coins", add(before, coins));
  log(f,fmt("🪙 Umtausch: %d Taler → %d Mondmünzen (%d → %d)", [used, coins, before, gi(data, "coins")]));
  return [true, fmt("%d Taler → %d Mondmünzen (davon %d Taler Steuern). Du hast jetzt %d Mondmünzen.", [used, coins, tax, gi(data, "coins")])];
}
function apply_help(f,h,now) {
  let kind,i,who,lst,p,rest,ok,msg;
  [kind,i,who] = [h.get("kind"), h.get("i"), sl(str(h.get("name","Ein Freund")), null, 30)];
  lst = ((kind === "field") ? gi(f, "fields") : ((kind === "tree") ? gi(f, "trees") : null));
  if (((lst == null) || !isinstance(i, "int") || !(0 <= i && i < len(lst)))) {
    return null;
  }
  p = gi(lst, i);
  if ((h.get("act") === "water")) {
    if ((((kind === "field") && !T(gi(p, "c"))) || T(ready(p,now)) || T(p.get("w")))) {
      return null;
    }
    rest = (gi(p, "r") - now);
    si(p, "r", (now + (rest * (1 - WATER))));
    si(p, "w", who);
    return fmt("💧 %s hat %s gegossen.", [who, ((kind === "field") ? add("dein Feld mit ", gi(gi(CROP, gi(p, "c")), 1)) : "einen Baum")]);
  }
  if ((h.get("act") === "harvest")) {
    [ok,msg] = (((kind === "field") ? harvest_field : harvest_tree))(f,i,now);
    return (T(ok) ? fmt("🧺 %s hat für dich geerntet: %s", [who, msg]) : null);
  }
  return null;
}
function snapshot(f,name) {
  let r,$43;
  r = ((v) => { let $40; return int((T($40 = v) ? $40 : 0)); });
  return new D([["type", "farm"], ["v", 1], ["ts", int(time.time())], ["name", sl(name, null, 30)], ["f", (() => { const $r = []; for (const $v41 of it(gi(f, "fields"))) { const p = $v41; $r.push([gi(p, "c"), r(gi(p, "s")), r(gi(p, "r")), (T(p.get("w")) ? 1 : 0)]); } return $r; })()], ["t", (() => { const $r = []; for (const $v42 of it(gi(f, "trees"))) { const p = $v42; $r.push([r(gi(p, "s")), r(gi(p, "r")), (T(p.get("w")) ? 1 : 0)]); } return $r; })()], ["b", mkdict(gi(f, "b"), [])], ["l", (T($43 = f.get("layout")) ? $43 : new D([]))], ["pr", prestige(f)], ["fx", (() => { let $45; const $r = new D(); for (const $v44 of it((T($45 = f.get("fab")) ? $45 : new D([])).items())) { const [k,v] = $v44; $r.set(k, v.get("t",1)); } return $r; })()]]);
}
MAX_BODY = 3900;
[GW,GH] = [36, 36];
[VIEW_W,VIEW_H] = [14, 10];
DIMS = new D([["field", [1, 1]], ["tree", [1, 1]], ["bld", [2, 2]], ["path", [1, 1]], ["fab", [2, 2]]]);
PATH_COST = 10;
STAGE_TIERS = [1, 5, 10, 15, 20];
STAGE_NAMES = ["Holz", "Blumen", "Stein", "Banner", "Gold"];
function stage(t) {
  return sum((() => { const $r = []; for (const $v46 of it(sl(STAGE_TIERS, 1, null))) { const x = $v46; if (!(t >= x)) continue; $r.push(1); } return $r; })());
}
BCOLOR = new D([["haus", "#b5654a"], ["felder", "#8a6a3a"], ["wald", "#5f7a3a"], ["scheune", "#a0402f"], ["brunnen", "#6f8fa8"], ["markt", "#c98a3a"], ["saege", "#8a6248"]]);
DEFAULT_BLD = new D([["haus", [0, 0]], ["scheune", [2, 0]], ["markt", [4, 0]], ["brunnen", [6, 0]], ["saege", [8, 0]], ["wald", [10, 0]], ["felder", [10, 2]]]);
function layout_items(lay,nf,nt) {
  let out,i,x,y,bid,fid,$48,$50,$52,$54,$56;
  out = [];
  for (const $v47 of it(enumerate((T($48 = lay.get("p")) ? $48 : [])))) {
    [i,[x,y]] = $v47;
    out.append([["path", i], "path", i, x, y, 1, 1]);
  }
  for (const $v49 of it((T($50 = lay.get("b")) ? $50 : new D([])).items())) {
    [bid,[x,y]] = $v49;
    if ((has(BUILD, bid))) {
      out.append([["bld", bid], "bld", bid, x, y, 2, 2]);
    }
  }
  for (const $v51 of it((T($52 = lay.get("x")) ? $52 : new D([])).items())) {
    [fid,[x,y]] = $v51;
    if ((has(FAB, fid))) {
      out.append([["fab", fid], "fab", fid, x, y, 2, 2]);
    }
  }
  for (const $v53 of it(enumerate(sl((T($54 = lay.get("f")) ? $54 : []), null, nf)))) {
    [i,[x,y]] = $v53;
    out.append([["field", i], "field", i, x, y, 1, 1]);
  }
  for (const $v55 of it(enumerate(sl((T($56 = lay.get("t")) ? $56 : []), null, nt)))) {
    [i,[x,y]] = $v55;
    out.append([["tree", i], "tree", i, x, y, 1, 1]);
  }
  return out;
}
function _occupied(lay,skip=null) {
  let occ,key,kind,idx,x,y,w,h;
  occ = mkset();
  for (const $v57 of it(layout_items(lay,Math.pow(10, 6),Math.pow(10, 6)))) {
    [key,kind,idx,x,y,w,h] = $v57;
    if ((!eq(key, skip))) {
      occ.update((() => { const $r = []; for (let $i58 = 0, $e58 = w; $i58 < $e58; $i58++) { const dx = $i58; for (let $i59 = 0, $e59 = h; $i59 < $e59; $i59++) { const dy = $i59; $r.push([add(x, dx), add(y, dy)]); } } return $r; })());
    }
  }
  return occ;
}
function fits(lay,key,x,y) {
  let w,h,occ;
  [w,h] = gi(DIMS, gi(key, 0));
  if (((x < 0) || (y < 0) || (add(x, w) > GW) || (add(y, h) > GH))) {
    return false;
  }
  occ = _occupied(lay,key);
  return !(() => {  for (let $i60 = 0, $e60 = w; $i60 < $e60; $i60++) { const dx = $i60; for (let $i61 = 0, $e61 = h; $i61 < $e61; $i61++) { const dy = $i61; if ((has(occ, [add(x, dx), add(y, dy)]))) return true; } } return false; })();
}
function farm_center(lay) {
  let pts;
  pts = (() => { const $r = []; for (const $v62 of it(layout_items(lay,Math.pow(10, 6),Math.pow(10, 6)))) { const [,kind,,x,y,w,h] = $v62; if (!(kind !== "path")) continue; $r.push([(x + (w / 2)), (y + (h / 2))]); } return $r; })();
  if (!T(pts)) {
    return [6.0, 5.0];
  }
  return [(sum((() => { const $r = []; for (const $v63 of it(pts)) { const p = $v63; $r.push(gi(p, 0)); } return $r; })()) / len(pts)), (sum((() => { const $r = []; for (const $v64 of it(pts)) { const p = $v64; $r.push(gi(p, 1)); } return $r; })()) / len(pts))];
}
function free_spot(lay,w,h,extra=[],from_bottom=false) {
  let occ,cx,cy,ix,iy,best,bd,r,y,x,d;
  occ = bset('|', _occupied(lay), (() => { const $r = new S(); for (const $v65 of it(extra)) { const e = $v65; $r.add(list(e)); } return $r; })());
  [cx,cy] = farm_center(lay);
  cy = iadd(cy, (T(from_bottom) ? 3 : (-1)));
  [ix,iy] = [int(cx), int(cy)];
  [best,bd] = [null, null];
  for (let $i66 = 0, $e66 = Math.max(GW,GH); $i66 < $e66; $i66++) {
    r = $i66;
    for (let $i67 = (iy - r), $e67 = (add(iy, r) + 1); $i67 < $e67; $i67++) {
      y = $i67;
      for (let $i68 = (ix - r), $e68 = (add(ix, r) + 1); $i68 < $e68; $i68++) {
        x = $i68;
        if ((T(r) && (!eq(Math.max(Math.abs((x - ix)),Math.abs((y - iy))), r)))) {
          continue;
        }
        if (((x < 0) || (y < 0) || (add(x, w) > GW) || (add(y, h) > GH))) {
          continue;
        }
        if ((() => {  for (let $i69 = 0, $e69 = w; $i69 < $e69; $i69++) { const dx = $i69; for (let $i70 = 0, $e70 = h; $i70 < $e70; $i70++) { const dy = $i70; if ((has(occ, [add(x, dx), add(y, dy)]))) return true; } } return false; })()) {
          continue;
        }
        d = (Math.pow(((x + (w / 2)) - cx), 2) + Math.pow(((y + (h / 2)) - cy), 2));
        if (((bd == null) || (d < bd))) {
          [best,bd] = [[x, y], d];
        }
      }
    }
    if (((best != null) && (Math.pow((r - 1), 2) > bd))) {
      return best;
    }
  }
  return best;
}
function item_pos(lay,key) {
  let kind,idx;
  [kind,idx] = key;
  if ((kind === "bld")) {
    return list(gi(gi(lay, "b"), idx));
  }
  if ((kind === "fab")) {
    return list(gi(gi(lay, "x"), idx));
  }
  return list(gi(gi(lay, gi(new D([["field", "f"], ["tree", "t"], ["path", "p"]]), kind)), idx));
}
function set_pos(lay,key,x,y) {
  let kind,idx;
  [kind,idx] = key;
  if ((kind === "bld")) {
    si(gi(lay, "b"), idx, [x, y]);
  } else if ((kind === "fab")) {
    si(gi(lay, "x"), idx, [x, y]);
  } else {
    si(gi(lay, gi(new D([["field", "f"], ["tree", "t"], ["path", "p"]]), kind)), idx, [x, y]);
  }
}
function build_path(f,x,y) {
  let lay;
  lay = gi(f, "layout");
  if (!T(fits(lay,["path", (-1)],x,y))) {
    return [false, "Da ist schon etwas."];
  }
  if ((gi(f, "taler") < PATH_COST)) {
    return [false, fmt("Ein Wegstück kostet %d Taler.", [PATH_COST])];
  }
  si(f, "taler", (gi(f, "taler") - PATH_COST));
  gi(lay, "p").append([x, y]);
  return [true, fmt("Wegstück gebaut (−%d Taler).", [PATH_COST])];
}
function remove_path(f,i) {
  let lay;
  lay = gi(f, "layout");
  if ((0 <= i && i < len(gi(lay, "p")))) {
    pop(gi(lay, "p"),i);
    return [true, "Wegstück entfernt."];
  }
  return [false, ""];
}
function ensure_layout(f) {
  let lay,fid,key,kind,idx,x,y,w,h,spot,bid,pos,$79,$81,$82,$83,$84;
  lay = f.setdefault("layout",new D([]));
  lay.setdefault("b",new D([]));
  lay.setdefault("f",[]);
  lay.setdefault("t",[]);
  lay.setdefault("p",[]);
  lay.setdefault("x",new D([]));
  for (const $v71 of it((() => { let $73; const $r = []; for (const $v72 of it(gi(lay, "x"))) { const k = $v72; if (!(!has((T($73 = f.get("fab")) ? $73 : new D([])), k))) continue; $r.push(k); } return $r; })())) {
    fid = $v71;
    di(gi(lay, "x"), fid);
  }
  si(lay, "p", (() => { let $75,$76; const $r = []; for (const $v74 of it(gi(lay, "p"))) { const p = $v74; if (!((0 <= ($75 = gi(p, 0)) && $75 < GW) && (0 <= ($76 = gi(p, 1)) && $76 < GH))) continue; $r.push(p); } return $r; })());
  for (const $v77 of it(layout_items(lay,len(gi(f, "fields")),len(gi(f, "trees"))))) {
    [key,kind,idx,x,y,w,h] = $v77;
    if (((x < 0) || (y < 0) || (add(x, w) > GW) || (add(y, h) > GH))) {
      spot = free_spot(lay,w,h,undefined,(kind === "tree"));
      if (T(spot)) {
        set_pos(lay,key,...it(spot));
      }
    }
  }
  for (const $v78 of it(DEFAULT_BLD.items())) {
    [bid,pos] = $v78;
    if ((!has(gi(lay, "b"), bid))) {
      si(gi(lay, "b"), bid, list((T(fits(lay,["bld", bid],...it(pos))) ? pos : (T($79 = free_spot(lay,2,2)) ? $79 : [0, 0]))));
    }
  }
  for (const $v80 of it((T($81 = f.get("fab")) ? $81 : new D([])))) {
    fid = $v80;
    if (((has(FAB, fid)) && (!has(gi(lay, "x"), fid)))) {
      si(gi(lay, "x"), fid, list((T($82 = free_spot(lay,2,2)) ? $82 : [0, 0])));
    }
  }
  delslice(gi(lay, "f"), len(gi(f, "fields")), null);
  delslice(gi(lay, "t"), len(gi(f, "trees")), null);
  while ((len(gi(lay, "f")) < len(gi(f, "fields")))) {
    gi(lay, "f").append(list((T($83 = free_spot(lay,1,1)) ? $83 : [0, 0])));
  }
  while ((len(gi(lay, "t")) < len(gi(f, "trees")))) {
    gi(lay, "t").append(list((T($84 = free_spot(lay,1,1,undefined,true)) ? $84 : [0, 0])));
  }
  return lay;
}
function mmss(secs) {
  secs = Math.max(0,int(secs));
  if ((secs >= 3600)) {
    return fmt("%d:%02d h", [Math.floor(secs / 3600), Math.floor(mod(secs, 3600) / 60)]);
  }
  return fmt("%d:%02d", [Math.floor(secs / 60), mod(secs, 60)]);
}
export {BG,FG,CARD,MUTED,ACC,GOLD,CROPS,CROP,GOODS,TREE_SECS,TREE_HOLZ,TREE_APFEL,PRODUCTS,FABS,ANIMALS,PEN_MAX,FAB,_a,_n,IS_ANIMAL,fab_base,pen_ids,pen_count,fab_label,FAB_MAX,BUILDINGS,BUILD,MAX_TIER,PRESTIGE_COINS,RATE,TAX,WATER,HELP_REWARD,HELP_PER_DAY,state,tier,prestige,max_fields,max_trees,capacity,stored,prestige_grow,grow_factor,price,crop_yield,wood_yield,unlocked,upgrade_cost,field_cost,tree_cost,progress,ready,log,plant,harvest_field,harvest_tree,harvest_all,plant_all,sell,sell_all,upgrade,build_field,plant_tree,can_prestige,prestige_up,fab_tier,fab_unlocked,fab_speed,fab_slots,fab_upgrade_cost,recipe,have,pen_build_cost,fab_build,fab_upgrade,fab_start,fab_done,fab_collect,exchange_preview,exchange,apply_help,snapshot,MAX_BODY,GW,GH,VIEW_W,VIEW_H,DIMS,PATH_COST,STAGE_TIERS,STAGE_NAMES,stage,BCOLOR,DEFAULT_BLD,layout_items,_occupied,fits,farm_center,free_spot,item_pos,set_pos,build_path,remove_path,ensure_layout,mmss};
