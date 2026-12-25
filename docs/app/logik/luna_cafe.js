// Automatisch übersetzt aus luna_cafe.py – nicht von Hand ändern (werkzeug/regeln_uebersetzen.py)
import {gi,si,di,sl,eq,has,add,iadd,mul,mod,fmt,it,T,D,S,pop,sort,join,call,int,float,str,len,round,list,mkset,mkdict,sorted,enumerate,zip,range,sum,min,max,any,all,next,isinstance,getattr,setattr,hasattr,bytearray,reversed,map,delslice,bset,bound} from './py.js';
import * as luna_chat from './luna_chat.js';
import {base64,hashlib,json,math,random,secrets,time,zlib} from './py.js';
let W,D$,DAY,LV_MAX,QUEUE_MAX,STATIONS,ST_Z,ST_STAND,RECIPES,REC,UPGRADES,DEKO,WALLS,FLOORS,GUESTS,TABLES,AISLES,DOOR,TIP_FRIEND,TIP_ME,TIPS_PER_DAY;
[W,D$] = [16.0, 10.0];
DAY = 100.0;
LV_MAX = 20;
QUEUE_MAX = 8;
STATIONS = new D([["kessel", ["Teekessel", "🫖", 3.0, 1]], ["ofen", ["Backofen", "🔥", 6.3, 1]], ["herd", ["Herd", "🍳", 9.7, 2]], ["eis", ["Eistheke", "🧊", 13.0, 3]]]);
[ST_Z,ST_STAND] = [0.75, 2.0];
RECIPES = [["tee", "Mondblütentee", "🍵", "kessel", 3.0, 6, 1, [120, 200, 130], new D([["apfel", 1]])], ["keks", "Sternenkekse", "🍪", "ofen", 5.0, 9, 1, [214, 160, 90], new D([["mehl", 1]])], ["suppe", "Glutsuppe", "🍲", "herd", 6.0, 13, 2, [232, 96, 50], new D([["tomate", 1]])], ["eis", "Wolkeneis", "🍦", "eis", 4.0, 12, 3, [244, 240, 255], new D([["milch", 1]])], ["kakao", "Drachenkakao", "☕", "kessel", 4.0, 15, 4, [124, 76, 48], new D([["milch", 1]])], ["torte", "Beerentörtchen", "🍰", "ofen", 7.0, 21, 5, [246, 120, 160], new D([["erdbeere", 1]])], ["toast", "Käsetoast", "🥪", "herd", 6.0, 22, 6, [250, 200, 80], new D([["kaese", 1]])], ["sorbet", "Funkelsorbet", "🍧", "eis", 5.0, 25, 8, [120, 210, 250], new D([["karottensaft", 1]])], ["saft", "Regenbogensaft", "🍹", "kessel", 5.0, 28, 10, [255, 150, 70], new D([["apfelsaft", 1]])], ["waffel", "Flügelwaffeln", "🧇", "herd", 7.0, 34, 12, [226, 170, 84], new D([["eier", 1]])], ["becher", "Sonnenbecher", "🍨", "eis", 7.0, 40, 14, [255, 214, 107], new D([["marmelade", 1]])], ["mond", "Große Mondtorte", "🎂", "ofen", 9.0, 52, 16, [170, 140, 250], new D([["kuchen", 1]])]];
REC = (() => { const $r = new D(); for (const $v1 of it(RECIPES)) { const r = $v1; $r.set(gi(r, 0), r); } return $r; })();
UPGRADES = new D([["kessel", ["Teekessel", "🫖", "schneller, +5 % Preis, ab Stufe 4 und 8 ein Platz mehr", 10, 40, 1.8, 1]], ["ofen", ["Backofen", "🔥", "schneller, +5 % Preis, ab Stufe 4 und 8 ein Platz mehr", 10, 40, 1.8, 1]], ["herd", ["Herd", "🍳", "schneller, +5 % Preis, ab Stufe 4 und 8 ein Platz mehr", 10, 60, 1.8, 1]], ["eis", ["Eistheke", "🧊", "schneller, +5 % Preis, ab Stufe 4 und 8 ein Platz mehr", 10, 80, 1.8, 1]], ["tische", ["Tische", "🪑", "ein Tisch mehr für einen weiteren Gast", 8, 120, 2.2, 3]], ["tablett", ["Tablett", "🍽️", "Luna kann ein Teil mehr tragen", 5, 150, 3.2, 2]], ["schuhe", ["Flinke Schuhe", "👟", "Luna läuft schneller", 6, 120, 2.2, 1]], ["werbung", ["Werbeschild", "📣", "die Gäste kommen schneller", 6, 140, 2.2, 1]]]);
DEKO = new D([["pflanze", ["Mondpflanzen", "🪴", 60, 1]], ["lichter", ["Lichterkette", "✨", 150, 1]], ["teppich", ["Sternenteppich", "🌟", 300, 1]], ["regal", ["Bücherregal", "📚", 600, 2]], ["aquarium", ["Aquarium", "🐠", 1200, 2]], ["kamin", ["Kamin", "🔥", 2400, 3]], ["klavier", ["Klavier", "🎹", 4500, 3]], ["statue", ["Drachenstatue", "🐉", 8000, 4]]]);
WALLS = [["Vanille", [244, 224, 190], 0], ["Flieder", [190, 168, 232], 60], ["Minze", [164, 216, 190], 60], ["Rosé", [244, 182, 196], 60], ["Nachtblau", [72, 78, 140], 90], ["Koralle", [240, 150, 120], 90]];
FLOORS = [["Eiche", [188, 134, 84], 0], ["Kirsche", [150, 82, 62], 60], ["Birke", [222, 194, 150], 60], ["Schachbrett", [236, 230, 240], 90], ["Mondstein", [124, 122, 170], 90]];
GUESTS = new D([["fuchs", ["Fuchs", [236, 128, 60], [255, 236, 214], "spitz", "schweif"]], ["katze", ["Katze", [140, 140, 160], [226, 226, 236], "spitz", "schweif"]], ["hase", ["Hase", [232, 214, 196], [255, 250, 244], "lang", ""]], ["baer", ["Bär", [150, 100, 64], [214, 172, 128], "rund", ""]], ["frosch", ["Frosch", [112, 190, 96], [214, 240, 176], "augen", ""]], ["drache", ["Drachenkind", [90, 176, 214], [226, 246, 250], "horn", "fluegel"]], ["igel", ["Igel", [150, 122, 102], [244, 222, 196], "rund", "stachel"]], ["pinguin", ["Pinguin", [62, 70, 100], [246, 246, 252], "", "schnabel"]], ["fidibus", ["Fidibus", [148, 108, 74], [226, 196, 154], "feder", "schnabel"]]]);
TABLES = [[3.2, 4.7], [9.9, 4.7], [6.5, 7.6], [13.1, 4.7], [3.2, 7.6], [9.9, 7.6], [6.5, 4.7], [13.1, 7.6]];
AISLES = [1.3, 4.95, 8.3, 11.6, 14.8];
DOOR = [0.4, 6.15];
[TIP_FRIEND,TIP_ME,TIPS_PER_DAY] = [25, 10, 5];
function state(data) {
  let c,k,v;
  c = data.setdefault("cafe",new D([]));
  for (const $v2 of it([["lv", 1], ["xp", 0], ["taler", 40], ["days", 0], ["served", 0], ["best", 0], ["deko", []], ["wall", 0], ["floor", 0], ["walls", [0]], ["floors", [0]], ["up", new D([])], ["farm", false], ["visits", new D([])], ["seen", []], ["log", []], ["streak", 0]])) {
    [k,v] = $v2;
    if ((!has(c, k))) {
      si(c, k, v);
    }
  }
  return c;
}
function up(c,k) {
  return gi(c, "up").get(k,gi(gi(UPGRADES, k), 6));
}
function up_cost(c,k) {
  let _,top,base,f,start,n;
  [_,_,_,top,base,f,start] = gi(UPGRADES, k);
  n = up(c,k);
  return ((n >= top) ? null : int(round((base * Math.pow(f, (n - start))))));
}
function station_open(c,sid) {
  return (gi(c, "lv") >= gi(gi(STATIONS, sid), 3));
}
function buy_up(c,k) {
  let cost;
  cost = up_cost(c,k);
  if (((cost == null) || (gi(c, "taler") < cost) || ((has(STATIONS, k)) && !T(station_open(c,k))))) {
    return false;
  }
  si(c, "taler", (gi(c, "taler") - cost));
  si(gi(c, "up"), k, (up(c,k) + 1));
  return true;
}
function buy_deko(c,k) {
  if (((has(gi(c, "deko"), k)) || (gi(c, "taler") < gi(gi(DEKO, k), 2)))) {
    return false;
  }
  si(c, "taler", (gi(c, "taler") - gi(gi(DEKO, k), 2)));
  gi(c, "deko").append(k);
  return true;
}
function pick_style(c,kind,i) {
  let own,lst;
  [own,lst] = [gi(c, add(kind, "s")), ((kind === "wall") ? WALLS : FLOORS)];
  if ((!has(own, i))) {
    if ((gi(c, "taler") < gi(gi(lst, i), 2))) {
      return false;
    }
    si(c, "taler", (gi(c, "taler") - gi(gi(lst, i), 2)));
    own.append(i);
  }
  si(c, kind, i);
  return true;
}
function cosy(c) {
  return sum((() => { const $r = []; for (const $v3 of it(gi(c, "deko"))) { const k = $v3; if (!(has(DEKO, k))) continue; $r.push(gi(gi(DEKO, k), 3)); } return $r; })());
}
function xp_need(lv) {
  return (6 + (4 * lv));
}
function recipes(c) {
  return (() => { const $r = []; for (const $v4 of it(RECIPES)) { const r = $v4; if (!(gi(r, 6) <= gi(c, "lv"))) continue; $r.push(r); } return $r; })();
}
function slots(lv) {
  return ((1 + (lv >= 4)) + (lv >= 8));
}
function price(c,rid) {
  let r;
  r = gi(REC, rid);
  return (gi(r, 5) * (1 + (0.05 * (up(c,gi(r, 3)) - 1))));
}
class Guest {
  constructor(...a) { this.__init__(...a); }
  __init__(kind,table,wants,patience) {
    const self = this;
    let $5;
    [self.kind,self.table,self.wants] = [kind, table, wants];
    self.full = list(wants);
    $5 = patience;
    self.total = $5;
    self.left = $5;
    [self.x,self.z] = DOOR;
    [self.state,self.t,self.pay,self.mood] = ["in", 0.0, 0.0, 1.0];
    self.face = 1;
    self.path = [[gi(seat(table), 0), gi(DOOR, 1)], seat(table)];
    self.got = [];
  }
}
function seat(i) {
  return [(gi(gi(TABLES, i), 0) + 1.0), gi(gi(TABLES, i), 1)];
}
function stand(i) {
  return [(gi(gi(TABLES, i), 0) - 0.15), (gi(gi(TABLES, i), 1) - 1.05)];
}
function route(a,b) {
  let pts,ax,az,bx,bz,rows,g,lane;
  [pts,[ax,az],[bx,bz]] = [[], a, b];
  rows = (() => { const $r = []; for (const $v6 of it([4.7, 7.6])) { const z = $v6; if (!((Math.min(az,bz) < (z - 0.3)) && (Math.max(az,bz) > (z + 0.3)))) continue; $r.push(z); } return $r; })();
  if (T(rows)) {
    g = min(AISLES, {key: ((x) => { return (Math.abs((ax - x)) + Math.abs((bx - x))); })});
    pts = iadd(pts, [[g, az], [g, bz]]);
  } else if (((Math.abs((az - bz)) < 1.3) && (Math.abs((ax - bx)) > 1.6) && (() => {  for (const $v7 of it([4.7, 7.6])) { const z = $v7; if ((Math.abs(((add(az, bz) / 2) - z)) < 0.9)) return true; } return false; })())) {
    lane = ((az > 5) ? 6.15 : 3.35);
    pts = iadd(pts, [[ax, lane], [bx, lane]]);
  }
  return add(pts, [b]);
}
class Shift {
  constructor(...a) { this.__init__(...a); }
  __init__(c,store=null,seed=null) {
    const self = this;
    [self.c,self.store] = [c, store];
    self.rnd = random.Random(seed);
    [self.t,self.next,self.done] = [0.0, 1.2, false];
    [self.x,self.z,self.a,self.moving,self.walk] = [8.0, 3.0, 0.0, false, 0.0];
    self.face = 1;
    [self.path,self.queue,self.task,self.work] = [[], [], null, 0.0];
    self.tray = [];
    self.cook = (() => { const $r = new D(); for (const $v8 of it(STATIONS)) { const s = $v8; $r.set(s, []); } return $r; })();
    [self.guests,self.events] = [[], []];
    [self.earned,self.tips,self.happy,self.lost,self.combo,self.best] = [0.0, 0.0, 0, 0, 0, 0];
    [self.fresh,self.fid] = [0, false];
    self.tables = up(c,"tische");
    self.cap = up(c,"tablett");
    self.speed = (4.6 * (1 + (0.14 * (up(c,"schuhe") - 1))));
    self.gap = (Math.max(3.0,(8.4 - (0.3 * gi(c, "lv")))) * Math.pow(0.92, (up(c,"werbung") - 1)));
  }
  order(kind,what) {
    const self = this;
    let sid,wait,free;
    if (T(self.done)) {
      return null;
    }
    if ((len(self.queue) >= QUEUE_MAX)) {
      return "Luna hat schon genug zu tun!";
    }
    if ((kind === "cook")) {
      sid = gi(gi(REC, what), 3);
      wait = sum((() => { const $r = []; for (const $v9 of it(self.queue)) { const [k,w] = $v9; if (!((k === "cook") && (eq(gi(gi(REC, w), 3), sid)))) continue; $r.push(1); } return $r; })());
      if ((T(self.task) && (gi(self.task, 0) === "cook") && (eq(gi(gi(REC, gi(self.task, 1)), 3), sid)))) {
        wait = (wait + 1);
      }
      free = ((slots(up(self.c,sid)) - len(gi(self.cook, sid))) - wait);
      if (((free <= 0) && !(() => { let $11;  for (const $v10 of it(add(self.queue, [(T($11 = self.task) ? $11 : ["", ""])]))) { const [k,w] = $v10; if (((k === "pick") && (eq(w, sid)))) return true; } return false; })())) {
        return fmt("%s ist voll – hol erst etwas ab.", [gi(gi(STATIONS, sid), 0)]);
      }
    } else if (((kind === "pick") && !T(gi(self.cook, what)) && !(() => {  for (const $v12 of it(self.queue)) { const [k,w] = $v12; if (((k === "cook") && (eq(gi(gi(REC, w), 3), what)))) return true; } return false; })())) {
      return fmt("%s ist leer. Tippe unten auf ein Rezept.", [gi(gi(STATIONS, what), 0)]);
    } else if (((kind === "serve") && (what.state !== "wait"))) {
      return null;
    }
    if (((has(self.queue, [kind, what])) && (kind !== "cook"))) {
      return null;
    }
    self.queue.append([kind, what]);
    return null;
  }
  toss(i) {
    const self = this;
    if ((0 <= i && i < len(self.tray))) {
      pop(self.tray,i);
      self.events.append(["toss"]);
    }
  }
  target(task) {
    const self = this;
    let kind,what;
    [kind,what] = task;
    if ((kind === "serve")) {
      return stand(what.table);
    }
    return [gi(gi(STATIONS, ((kind === "cook") ? gi(gi(REC, what), 3) : what)), 2), ST_STAND];
  }
  act() {
    const self = this;
    let kind,what,sid,fresh,need,k,n,dur,ready,s,g,w,hit,$20;
    [kind,what] = self.task;
    if ((kind === "cook")) {
      sid = gi(gi(REC, what), 3);
      if ((len(gi(self.cook, sid)) >= slots(up(self.c,sid)))) {
        self.events.append(["full", sid]);
        return null;
      }
      fresh = false;
      need = gi(gi(REC, what), 8);
      if ((T(gi(self.c, "farm")) && (self.store != null) && (() => {  for (const $v13 of it(need.items())) { const [k,n] = $v13; if (!(self.store.get(k,0) >= n)) return false; } return true; })())) {
        fresh = true;
        for (const $v14 of it(need.items())) {
          [k,n] = $v14;
          si(self.store, k, (gi(self.store, k) - n));
          if ((gi(self.store, k) <= 0)) {
            di(self.store, k);
          }
        }
      }
      dur = (gi(gi(REC, what), 4) * Math.pow(0.93, (up(self.c,sid) - 1)));
      gi(self.cook, sid).append([what, dur, dur, fresh]);
      self.events.append(["cook", sid]);
    } else if ((kind === "pick")) {
      ready = (() => { const $r = []; for (const $v15 of it(gi(self.cook, what))) { const s = $v15; if (!(gi(s, 1) <= 0)) continue; $r.push(s); } return $r; })();
      if (!T(ready)) {
        if (T(gi(self.cook, what))) {
          self.work = (min((() => { const $r = []; for (const $v16 of it(gi(self.cook, what))) { const s = $v16; $r.push(gi(s, 1)); } return $r; })(), {}) + 0.02);
          return true;
        }
        return null;
      }
      for (const $v17 of it(ready)) {
        s = $v17;
        if ((len(self.tray) >= self.cap)) {
          self.events.append(["tray"]);
          break;
        }
        gi(self.cook, what).remove(s);
        self.tray.append([gi(s, 0), gi(s, 3)]);
        self.events.append(["pick"]);
      }
    } else {
      [g,n] = [what, 0];
      if ((g.state !== "wait")) {
        return null;
      }
      for (const $v18 of it(list(g.wants))) {
        w = $v18;
        hit = (T($20 = ((() => {  for (const $v21 of it(self.tray)) { const d = $v21; if (!((eq(gi(d, 0), w)) && T(gi(d, 1)))) continue; return d; } return undefined; })() ?? null)) ? $20 : ((() => {  for (const $v19 of it(self.tray)) { const d = $v19; if (!(eq(gi(d, 0), w))) continue; return d; } return undefined; })() ?? null));
        if (T(hit)) {
          self.tray.remove(hit);
          g.wants.remove(w);
          g.got.append(w);
          g.pay = iadd(g.pay, (price(self.c,w) * (T(gi(hit, 1)) ? 1.5 : 1)));
          self.fresh = iadd(self.fresh, gi(hit, 1));
          n = (n + 1);
        }
      }
      if (!T(n)) {
        self.events.append(["wrong", g]);
      } else if (T(g.wants)) {
        g.left = Math.min(g.total,(g.left + (g.total * 0.3)));
        self.events.append(["part", g]);
      } else {
        [g.state,g.t,g.mood] = ["eat", 4.5, (g.left / g.total)];
        self.combo = (self.combo + 1);
        self.best = Math.max(self.best,self.combo);
        self.events.append(["served", g, self.combo]);
      }
    }
  }
  walk_to(o,dt,speed) {
    const self = this;
    let go,tx,tz,dx,dz,d;
    go = (speed * dt);
    while ((T(o.path) && (go > 0))) {
      [tx,tz] = gi(o.path, 0);
      [dx,dz] = [(tx - o.x), (tz - o.z)];
      d = math.hypot(dx,dz);
      if ((d <= go)) {
        [o.x,o.z] = [tx, tz];
        go = (go - d);
        pop(o.path,0);
      } else {
        o.x = (o.x + ((dx / d) * go));
        o.z = (o.z + ((dz / d) * go));
        o.a = math.atan2(dx,dz);
        if ((Math.abs(dx) > 0.05)) {
          o.face = ((dx > 0) ? 1 : (-1));
        }
        go = 0;
      }
    }
    return !T(o.path);
  }
  step(dt) {
    const self = this;
    let sid,lst,s;
    if (T(self.done)) {
      return null;
    }
    self.t = iadd(self.t, dt);
    for (const $v22 of it(self.cook.items())) {
      [sid,lst] = $v22;
      for (const $v23 of it(lst)) {
        s = $v23;
        if ((gi(s, 1) > 0)) {
          si(s, 1, (gi(s, 1) - dt));
          if ((gi(s, 1) <= 0)) {
            si(s, 1, 0.0);
            self.events.append(["ready", sid]);
          }
        }
      }
    }
    self.luna(dt);
    self.guest_steps(dt);
    if ((self.t < DAY)) {
      self.next = (self.next - dt);
      if ((self.next <= 0)) {
        self.arrive();
      }
    } else if (!T(self.guests)) {
      self.done = true;
      self.events.append(["closed"]);
    }
  }
  luna(dt) {
    const self = this;
    self.moving = false;
    if ((!T(self.task) && T(self.queue))) {
      self.task = pop(self.queue,0);
      self.path = route([self.x, self.z],self.target(self.task));
      self.work = (-1.0);
    }
    if (!T(self.task)) {
      return null;
    }
    if (T(self.path)) {
      self.moving = true;
      self.walk = iadd(self.walk, dt);
      self.walk_to(self,dt,self.speed);
      return null;
    }
    if ((self.work < 0)) {
      self.work = ((gi(self.task, 0) === "cook") ? 0.28 : 0.12);
      self.a = ((gi(self.task, 0) !== "serve") ? math.pi : 0.0);
    }
    self.work = (self.work - dt);
    if ((self.work <= 0)) {
      if (!T(self.act())) {
        self.task = null;
      }
    }
  }
  arrive() {
    const self = this;
    let used,free,lv,rnd,kinds,kind,rs,n,wants,pat,g;
    used = (() => { const $r = new S(); for (const $v24 of it(self.guests)) { const g = $v24; $r.add(g.table); } return $r; })();
    free = (() => { const $r = []; for (let $i25 = 0, $e25 = self.tables; $i25 < $e25; $i25++) { const i = $i25; if (!(!has(used, i))) continue; $r.push(i); } return $r; })();
    if (!T(free)) {
      self.next = 0.8;
      return null;
    }
    [lv,rnd] = [gi(self.c, "lv"), self.rnd];
    kinds = (() => { const $r = []; for (const $v26 of it(GUESTS)) { const k = $v26; if (!(k !== "fidibus")) continue; $r.push(k); } return $r; })();
    kind = rnd.choice(kinds);
    if ((!T(self.fid) && (self.t > 25) && (rnd.random() < 0.22))) {
      [kind,self.fid] = ["fidibus", true];
    }
    rs = (() => { const $r = []; for (const $v27 of it(recipes(self.c))) { const r = $v27; $r.push(gi(r, 0)); } return $r; })();
    n = (1 + ((lv >= 4) && (rnd.random() < Math.min(0.5,(0.1 + (lv * 0.025))))));
    wants = (() => { const $r = []; for (let $i28 = 0, $e28 = n; $i28 < $e28; $i28++) { const _ = $i28; $r.push(((rnd.random() < 0.7) ? rnd.choice(sl(rs, (-6), null)) : rnd.choice(rs))); } return $r; })();
    pat = ((Math.max(23.0,(44 - (1.35 * lv))) + (9 * (n - 1))) * (1 + (0.03 * cosy(self.c))));
    g = new Guest(kind,rnd.choice(free),wants,pat);
    self.guests.append(g);
    self.events.append(["bell", g]);
    self.next = ((self.gap * rnd.uniform(0.75,1.25)) * ((self.t < 20) ? 1.25 : 1));
  }
  guest_steps(dt) {
    const self = this;
    let g,tip;
    for (const $v29 of it(list(self.guests))) {
      g = $v29;
      if ((g.state === "in")) {
        if (T(self.walk_to(g,dt,3.0))) {
          [g.state,g.face] = ["wait", (-1)];
        }
      } else if ((g.state === "wait")) {
        g.left = (g.left - dt);
        if ((g.left <= 0)) {
          [g.state,g.path] = ["angry", [[g.x, gi(DOOR, 1)], DOOR]];
          self.lost = (self.lost + 1);
          self.combo = 0;
          self.queue = (() => { const $r = []; for (const $v30 of it(self.queue)) { const q = $v30; if (!(gi(q, 1) !== g)) continue; $r.push(q); } return $r; })();
          self.events.append(["lost", g]);
        }
      } else if ((g.state === "eat")) {
        g.t = (g.t - dt);
        if ((g.t <= 0)) {
          tip = (g.pay * ((0.45 * g.mood) + Math.min(0.3,(0.03 * (T(self.combo) ? (self.combo - 1) : 0)))));
          if ((g.kind === "fidibus")) {
            tip = ((tip * 2) + 5);
          }
          self.earned = iadd(self.earned, g.pay);
          self.tips = iadd(self.tips, tip);
          self.happy = (self.happy + 1);
          self.events.append(["paid", g, int(round(add(g.pay, tip)))]);
          [g.state,g.path,g.got] = ["out", [[g.x, gi(DOOR, 1)], DOOR], []];
        }
      } else if (T(self.walk_to(g,dt,3.4))) {
        self.guests.remove(g);
      }
    }
  }
}
function stars(s) {
  let n,q;
  n = add(s.happy, s.lost);
  if ((!T(n) || !T(s.happy))) {
    return 0;
  }
  q = (s.happy / n);
  return ((s.lost === 0) ? 3 : ((q >= 0.8) ? 2 : ((q >= 0.5) ? 1 : 0)));
}
function finish(c,s) {
  let n,total,old,record,new$,coins;
  [n,total] = [stars(s), int(round(add(s.earned, s.tips)))];
  old = gi(c, "lv");
  si(c, "taler", iadd(gi(c, "taler"), total));
  si(c, "days", (gi(c, "days") + 1));
  si(c, "served", iadd(gi(c, "served"), s.happy));
  record = ((total > gi(c, "best")) && (gi(c, "days") > 1));
  si(c, "best", Math.max(gi(c, "best"),total));
  si(c, "streak", ((n === 3) ? (gi(c, "streak") + 1) : 0));
  si(c, "xp", iadd(gi(c, "xp"), s.happy));
  while (((gi(c, "lv") < LV_MAX) && (gi(c, "xp") >= xp_need(gi(c, "lv"))))) {
    si(c, "xp", (gi(c, "xp") - xp_need(gi(c, "lv"))));
    si(c, "lv", (gi(c, "lv") + 1));
  }
  new$ = (() => { let $32; const $r = []; for (const $v31 of it(RECIPES)) { const r = $v31; if (!(old < ($32 = gi(r, 6)) && $32 <= gi(c, "lv"))) continue; $r.push(r); } return $r; })();
  coins = ((T(n) ? (n + Math.floor(gi(c, "lv") / 5)) : 0) + (5 * (gi(c, "lv") - old)));
  return mkdict(null, [["stars", n], ["total", total], ["earned", int(round(s.earned))], ["tips", int(round(s.tips))], ["happy", s.happy], ["lost", s.lost], ["combo", s.best], ["fresh", s.fresh], ["coins", coins], ["up", (gi(c, "lv") - old)], ["new", new$], ["record", record]]);
}
function snapshot(c,name) {
  return new D([["type", "cafe"], ["v", 1], ["ts", int(time.time())], ["name", sl(name, null, 30)], ["lv", gi(c, "lv")], ["days", gi(c, "days")], ["best", gi(c, "best")], ["served", gi(c, "served")], ["deko", list(gi(c, "deko"))], ["wall", gi(c, "wall")], ["floor", gi(c, "floor")], ["tab", up(c,"tische")]]);
}
function clean(m) {
  let n;
  try {
    n = ((k,lo,hi) => { return Math.max(lo,Math.min(hi,int(m.get(k,lo)))); });
    return new D([["name", sl(str(m.get("name","")), null, 30)], ["ts", n("ts",0,(1 << 40))], ["lv", n("lv",1,LV_MAX)], ["days", n("days",0,Math.pow(10, 7))], ["best", n("best",0,Math.pow(10, 7))], ["served", n("served",0,Math.pow(10, 8))], ["deko", (() => { let $34; const $r = []; for (const $v33 of it(DEKO)) { const k = $v33; if (!(has((T($34 = m.get("deko")) ? $34 : []), k))) continue; $r.push(k); } return $r; })()], ["wall", n("wall",0,(len(WALLS) - 1))], ["floor", n("floor",0,(len(FLOORS) - 1))], ["tab", n("tab",3,8)]]);
  } catch ($e) {
    return null;
  }
}
function today() {
  return time.strftime("%Y-%m-%d");
}
function can_tip(c,pin) {
  return (!eq(gi(c, "visits").get(pin), today()));
}
function tipped(c,pin) {
  si(gi(c, "visits"), pin, today());
  si(c, "taler", iadd(gi(c, "taler"), TIP_ME));
}
function take_tips(c,tips,friends) {
  let names,got,m,pin,hid;
  [names,got] = [[], c.setdefault("tips",new D([]))];
  for (const $v35 of it(tips)) {
    m = $v35;
    [pin,hid] = [luna_chat.norm_pin(str(m.get("from",""))), sl(str(m.get("id","")), null, 24)];
    if (((!has(friends, pin)) || !T(hid) || (has(gi(c, "seen"), hid)) || (eq(got.get(pin), today())))) {
      continue;
    }
    gi(c, "seen").append(hid);
    si(got, pin, today());
    si(c, "taler", iadd(gi(c, "taler"), TIP_FRIEND));
    names.append(sl(str(m.get("name","Ein Freund")), null, 30));
  }
  delslice(gi(c, "seen"), null, (-100));
  return names;
}
export {W,D$ as D,DAY,LV_MAX,QUEUE_MAX,STATIONS,ST_Z,ST_STAND,RECIPES,REC,UPGRADES,DEKO,WALLS,FLOORS,GUESTS,TABLES,AISLES,DOOR,TIP_FRIEND,TIP_ME,TIPS_PER_DAY,state,up,up_cost,station_open,buy_up,buy_deko,pick_style,cosy,xp_need,recipes,slots,price,Guest,seat,stand,route,Shift,stars,finish,snapshot,clean,today,can_tip,tipped,take_tips};
