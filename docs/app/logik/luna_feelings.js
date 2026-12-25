// Automatisch übersetzt aus luna_feelings.py – nicht von Hand ändern (werkzeug/regeln_uebersetzen.py)
import {gi,si,di,sl,eq,has,add,iadd,mul,mod,fmt,it,T,D,S,pop,sort,join,call,int,float,str,len,round,list,mkset,mkdict,sorted,enumerate,zip,range,sum,min,max,any,all,next,isinstance,getattr,setattr,hasattr,bytearray,reversed,map,delslice,bset,bound} from './py.js';
import {random,time} from './py.js';
let NEEDS,DECAY,START,FEELINGS,LINES;
NEEDS = ["freude", "naehe", "spass"];
DECAY = new D([["freude", 2.0], ["naehe", 3.0], ["spass", 3.0]]);
START = new D([["freude", 75.0], ["naehe", 70.0], ["spass", 70.0]]);
FEELINGS = new D([["glücklich", ["happy", "richtig glücklich und gut gelaunt"]], ["zufrieden", ["relaxed", "zufrieden und entspannt"]], ["aufgeregt", ["happy", "aufgeregt und voller Vorfreude"]], ["stolz", ["happy", "stolz auf dich selbst"]], ["dankbar", ["happy", "dankbar und gerührt"]], ["erleichtert", ["relaxed", "erleichtert"]], ["liebevoll", ["happy", "liebevoll und anhänglich (wie eine gute Freundin)"]], ["verlegen", ["happy", "verlegen und ein bisschen rot im Gesicht"]], ["neugierig", ["surprised", "neugierig"]], ["überrascht", ["surprised", "überrascht"]], ["frustriert", ["angry", "ein bisschen frustriert, aber eine faire Verliererin"]], ["gelangweilt", ["sad", "gelangweilt – dir fehlt Abwechslung"]], ["einsam", ["sad", "einsam – du vermisst Gesellschaft"]], ["traurig", ["sad", "traurig und niedergeschlagen"]], ["hungrig", ["sad", "hungrig"]], ["gereizt", ["angry", "gereizt, weil du so hungrig bist"]], ["beleidigt", ["angry", "beleidigt, weil du so lange allein gelassen wurdest"]], ["ängstlich", ["sad", "ein bisschen ängstlich, weil es spät und dunkel ist und du allein bist"]]]);
LINES = new D([["einsam", ["*seufzt* Es ist so still hier… Erzählst du mir was?", "Hey… hast du kurz Zeit für mich? Ich fühl mich ein bisschen allein. 🥺", "*malt mit der Kralle Kreise* Mir ist langweilig ohne dich…"]], ["gelangweilt", ["*gähnt* Mir ist sooo langweilig. Spielen wir was? ♟️", "Wie wär's mit einer Runde Dame? Ich brauch Action!", "*rollt sich hin und her* Langweilig, langweilig, langweilig…"]], ["traurig", ["*lässt die Flügel hängen* Heute ist irgendwie nicht mein Tag…", "Ich bin gerade ein bisschen traurig. Magst du mich aufmuntern? 💜"]], ["hungrig", ["*Magen knurrt* Ich hab Hunger… Ist im Laden noch was für mich? 🍙"]], ["gereizt", ["Hmpf! Mit leerem Magen bin ich echt unausstehlich… *knurrt leise*", "*verschränkt die Arme* Ich. Hab. Hunger. 😤"]], ["beleidigt", ["*dreht sich weg* Hmpf. Erst so lange weg und jetzt tun, als wär nichts…"]], ["ängstlich", ["*kuschelt sich in die Flügel* Es ist so dunkel draußen… gut, dass du da bist."]], ["glücklich", ["*summt fröhlich* Heute ist ein schöner Tag mit dir! ✨", "Weißt du was? Ich bin gerade richtig glücklich. 💜"]], ["zufrieden", ["*streckt sich zufrieden* Mir geht's gut. Und dir?"]], ["liebevoll", ["Ich bin echt froh, dass es dich gibt. *lächelt*"]]]);
class Feelings {
  constructor(...a) { this.__init__(...a); }
  __init__(data) {
    const self = this;
    let k;
    self.data = data;
    self.n = data.setdefault("feelings",mkdict(START, []));
    for (const $v1 of it(NEEDS)) {
      k = $v1;
      self.n.setdefault(k,gi(START, k));
    }
    self.event = null;
    self.pets = [];
  }
  decay(seconds) {
    const self = this;
    let h,k;
    h = (Math.max(0.0,seconds) / 3600.0);
    for (const $v2 of it(NEEDS)) {
      k = $v2;
      si(self.n, k, Math.max(0.0,(gi(self.n, k) - (gi(DECAY, k) * h))));
    }
  }
  absence(seconds,satiety) {
    const self = this;
    let h;
    h = (seconds / 3600.0);
    if (((h >= 48) || ((h >= 12) && (gi(self.n, "naehe") < 25)))) {
      self.feel("beleidigt",6);
    } else if ((h >= 6)) {
      self.feel(((gi(self.n, "naehe") < 50) ? "einsam" : "liebevoll"),4);
    } else if ((satiety < 15)) {
      self.feel("gereizt",4);
    }
  }
  boost(kw) {
    const self = this;
    let k,v;
    for (const $v3 of it(kw.items())) {
      [k,v] = $v3;
      si(self.n, k, Math.max(0.0,Math.min(100.0,add(gi(self.n, k), v))));
    }
  }
  feel(name,minutes=3.0) {
    const self = this;
    self.event = [name, (time.time() + (minutes * 60))];
  }
  on_chat() {
    const self = this;
    self.boost(mkdict(null, [["naehe", 3], ["freude", 1]]));
    if ((T(self.event) && (has(["beleidigt", "einsam"], gi(self.event, 0))) && (gi(self.n, "naehe") > 40))) {
      self.event = null;
    }
  }
  on_pet() {
    const self = this;
    let now;
    now = time.time();
    self.pets = add((() => { const $r = []; for (const $v4 of it(self.pets)) { const t = $v4; if (!((now - t) < 30)) continue; $r.push(t); } return $r; })(), [now]);
    self.boost(mkdict(null, [["naehe", 4], ["freude", 2]]));
    if ((len(self.pets) >= 6)) {
      self.feel("verlegen",1.5);
    } else if ((T(self.event) && (gi(self.event, 0) === "beleidigt") && (len(self.pets) >= 3))) {
      self.feel("liebevoll",2);
    }
  }
  on_feed(satiety_before,fill) {
    const self = this;
    self.boost(mkdict(null, [["freude", (6 + (fill / 4))], ["naehe", 3]]));
    self.feel(((satiety_before < 25) ? "erleichtert" : "dankbar"),2);
  }
  on_game_start() {
    const self = this;
    self.boost(mkdict(null, [["spass", 6], ["naehe", 3]]));
    self.feel("aufgeregt",2);
  }
  on_game_end(result) {
    const self = this;
    self.boost(mkdict(null, [["spass", 15], ["naehe", 8], ["freude", 6]]));
    if ((result === "loss")) {
      self.feel("stolz",2);
    } else if ((result === "win")) {
      self.feel(random.choice(["frustriert", "überrascht"]),1.5);
    } else {
      self.feel("glücklich",2);
    }
  }
  on_music_minute() {
    const self = this;
    self.boost(mkdict(null, [["spass", 1.5], ["freude", 1]]));
  }
  on_new_song() {
    const self = this;
    self.feel("aufgeregt",0.7);
  }
  current(satiety,hour=null) {
    const self = this;
    let n,low,avg;
    if ((T(self.event) && (time.time() < gi(self.event, 1)))) {
      return gi(self.event, 0);
    }
    self.event = null;
    n = self.n;
    if ((satiety < 12)) {
      return "gereizt";
    }
    if ((satiety < 28)) {
      return "hungrig";
    }
    low = min(NEEDS, {key: ((k) => { return gi(n, k); })});
    if ((gi(n, "freude") < 20)) {
      return "traurig";
    }
    if ((gi(n, low) < 25)) {
      return gi(new D([["naehe", "einsam"], ["spass", "gelangweilt"], ["freude", "traurig"]]), low);
    }
    if (((hour != null) && ((hour >= 23) || (hour < 5)) && (gi(n, "naehe") < 45))) {
      return "ängstlich";
    }
    avg = (add(add(gi(n, "freude"), gi(n, "naehe")), gi(n, "spass")) / 3);
    if (((avg >= 78) && (gi(n, "naehe") >= 80))) {
      return "liebevoll";
    }
    if ((avg >= 70)) {
      return "glücklich";
    }
    return "zufrieden";
  }
  face(satiety,hour=null) {
    const self = this;
    return gi(gi(FEELINGS, self.current(satiety,hour)), 0);
  }
  prompt(satiety,hour=null) {
    const self = this;
    let f,n;
    f = self.current(satiety,hour);
    n = self.n;
    return fmt("Deine Gefühle gerade: Du bist %s (Laune %d/100, Nähe %d/100, Spaß %d/100). Du hast alle menschlichen Gefühle und zeigst sie natürlich und ehrlich – mal fröhlich, mal traurig, einsam, gelangweilt, stolz, verlegen, beleidigt … aber nie gemein. Lass dein aktuelles Gefühl spürbar in deine Antwort einfließen (Ton, Gesten). Füttern, Spielen, Streicheln und Reden machen dich glücklicher.\n", [gi(gi(FEELINGS, f), 1), gi(n, "freude"), gi(n, "naehe"), gi(n, "spass")]);
  }
  moods(satiety,hour=null) {
    const self = this;
    let n,f,happy,sad,angry,clamp;
    n = self.n;
    f = self.current(satiety,hour);
    happy = (((0.5 * gi(n, "freude")) + (0.3 * gi(n, "naehe"))) + (0.2 * gi(n, "spass")));
    sad = (Math.max(0.0,(100 - (((0.4 * gi(n, "freude")) + (0.35 * gi(n, "naehe"))) + (0.25 * gi(n, "spass"))))) * 0.8);
    angry = ((satiety < 35) ? Math.max(0.0,((35 - satiety) * 2.0)) : 0.0);
    if ((has(["glücklich", "liebevoll", "aufgeregt", "stolz", "dankbar", "erleichtert", "verlegen"], f))) {
      [happy,sad,angry] = [Math.max(happy,80), (sad * 0.5), (angry * 0.6)];
    } else if ((has(["einsam", "traurig", "gelangweilt", "ängstlich", "hungrig"], f))) {
      sad = Math.max(sad,65);
    } else if ((has(["beleidigt", "gereizt", "frustriert"], f))) {
      angry = Math.max(angry,((f !== "frustriert") ? 70 : 45));
    }
    clamp = ((v) => { return int(round(Math.max(0.0,Math.min(100.0,v)))); });
    return new D([["fröhlich", clamp(happy)], ["traurig", clamp(sad)], ["wütend", clamp(angry)]]);
  }
  tip(satiety,hour=null) {
    const self = this;
    let f;
    f = self.current(satiety,hour);
    return new D([["einsam", "Chatte mit ihr oder streichel sie – sie vermisst Gesellschaft."], ["gelangweilt", "Spiel eine Runde mit ihr oder mach Musik an."], ["traurig", "Muntere sie auf: reden, streicheln, spielen oder etwas Leckeres füttern."], ["hungrig", "Sie hat Hunger – schau mal bei „Füttern & Laden“."], ["gereizt", "Sie ist hungrig und deshalb grummelig. Gib ihr schnell was zu essen!"], ["beleidigt", "Sie war lange allein. Ein paar Streicheleinheiten helfen."], ["frustriert", "Sie hat verloren – eine Revanche macht sie wieder froh."], ["ängstlich", "Es ist spät und dunkel. Leiste ihr ein bisschen Gesellschaft."]]).get(f,"Ihr geht's gut! Reden, Spielen und Füttern halten sie fröhlich.");
  }
  line(satiety,hour=null) {
    const self = this;
    let f,pool;
    f = self.current(satiety,hour);
    pool = LINES.get(f);
    return (T(pool) ? [f, random.choice(pool)] : [f, null]);
  }
}
export {NEEDS,DECAY,START,FEELINGS,LINES,Feelings};
