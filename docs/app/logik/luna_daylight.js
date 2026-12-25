// Automatisch übersetzt aus luna_daylight.py – nicht von Hand ändern (werkzeug/regeln_uebersetzen.py)
import {gi,si,di,sl,eq,has,add,iadd,mul,mod,fmt,it,T,D,S,pop,sort,join,call,int,float,str,len,round,list,mkset,mkdict,sorted,enumerate,zip,range,sum,min,max,any,all,next,isinstance,getattr,setattr,hasattr,bytearray,reversed,map,delslice,bset,bound} from './py.js';
import {math,time} from './py.js';
let RAD,TILT,clock,_rs,KEYS,NAMES;
RAD = (math.pi / 180);
TILT = (RAD * 23.4397);
clock = time.time;
function place(data) {
  let c,off,$1,$2;
  c = (T($1 = (T($2 = data) ? $2 : new D([])).get("weather")) ? $1 : new D([])).get("city");
  try {
    return [float(gi(c, "lat")), float(gi(c, "lon"))];
  } catch ($e) {
  }
  off = ((-time.timezone) / 3600.0);
  return ((off === 1) ? [51.0, 10.0] : [45.0, (off * 15.0)]);
}
function _days(ts) {
  return ((ts / 86400.0) - 10957.5);
}
function _altaz(ra,dec,d,lat,lon) {
  let h,phi,alt,az;
  h = (((RAD * (280.16 + (360.9856235 * d))) + (RAD * lon)) - ra);
  phi = (RAD * lat);
  alt = math.asin(((math.sin(phi) * math.sin(dec)) + ((math.cos(phi) * math.cos(dec)) * math.cos(h))));
  az = math.atan2(math.sin(h),((math.cos(h) * math.sin(phi)) - (math.tan(dec) * math.cos(phi))));
  return [alt, az];
}
function _equ(lng,b) {
  return [math.atan2(((math.sin(lng) * math.cos(TILT)) - (math.tan(b) * math.sin(TILT))),math.cos(lng)), math.asin(((math.sin(b) * math.cos(TILT)) + ((math.cos(b) * math.sin(TILT)) * math.sin(lng))))];
}
function _sun_lng(d) {
  let m,c;
  m = (RAD * (357.5291 + (0.98560028 * d)));
  c = (RAD * (((1.9148 * math.sin(m)) + (0.02 * math.sin((2 * m)))) + (0.0003 * math.sin((3 * m)))));
  return ((add(m, c) + (RAD * 102.9372)) + math.pi);
}
function sun(ts,lat,lon) {
  let d;
  d = _days(ts);
  return _altaz(...it(_equ(_sun_lng(d),0.0)),d,lat,lon);
}
function moon(ts,lat,lon) {
  let d,m,lng,b,alt,az,cos_e;
  d = _days(ts);
  m = (RAD * (134.963 + (13.064993 * d)));
  lng = ((RAD * (218.316 + (13.176396 * d))) + ((RAD * 6.289) * math.sin(m)));
  b = ((RAD * 5.128) * math.sin((RAD * (93.272 + (13.22935 * d)))));
  [alt,az] = _altaz(...it(_equ(lng,b)),d,lat,lon);
  cos_e = (math.cos(b) * math.cos((lng - _sun_lng(d))));
  return [alt, az, ((1 - cos_e) / 2)];
}
function direction(alt,az) {
  return [((-math.cos(alt)) * math.sin(az)), math.sin(alt), (math.cos(alt) * math.cos(az))];
}
_rs = new D([]);
function rise_set(ts,lat,lon) {
  let lt,key,t0,up,found,i,a,b,ua,_,mid;
  lt = time.localtime(ts);
  key = [lt.tm_year, lt.tm_yday, round(lat,2), round(lon,2)];
  if ((!has(_rs, key))) {
    t0 = time.mktime([lt.tm_year, lt.tm_mon, lt.tm_mday, 0, 0, 0, 0, 0, (-1)]);
    up = function(t) {
      return (gi(sun(t,lat,lon), 0) > (-0.0145));
    };
    found = [null, null];
    for (let $i3 = 0, $e3 = 96; $i3 < $e3; $i3++) {
      i = $i3;
      [a,b] = [(t0 + (i * 900)), (t0 + ((i + 1) * 900))];
      ua = up(a);
      if ((!eq(ua, up(b)))) {
        for (let $i4 = 0, $e4 = 10; $i4 < $e4; $i4++) {
          _ = $i4;
          mid = (add(a, b) / 2);
          if ((eq(up(mid), ua))) {
            a = mid;
          } else {
            b = mid;
          }
        }
        si(found, (T(ua) ? 1 : 0), b);
      }
    }
    if ((len(_rs) > 20)) {
      _rs.clear();
    }
    si(_rs, key, list(found));
  }
  return gi(_rs, key);
}
KEYS = [[(-14), [0.27, 0.33, 0.6], [0, 0, 0], [0.012, 0.02, 0.07], [0.045, 0.07, 0.165], [6, 11, 46, 176]], [(-7), [0.52, 0.54, 0.82], [0.04, 0.04, 0.08], [0.055, 0.085, 0.23], [0.24, 0.2, 0.36], [20, 24, 80, 128]], [(-3), [0.8, 0.72, 0.88], [0.24, 0.15, 0.14], [0.14, 0.2, 0.44], [0.74, 0.43, 0.4], [66, 40, 92, 84]], [0, [0.9, 0.8, 0.86], [0.6, 0.36, 0.24], [0.24, 0.36, 0.66], [0.98, 0.62, 0.4], [120, 62, 70, 66]], [5, [0.95, 0.9, 0.92], [0.92, 0.68, 0.46], [0.32, 0.5, 0.84], [0.96, 0.8, 0.66], [190, 110, 50, 34]], [14, [1, 1, 1], [1.0, 0.95, 0.86], [0.36, 0.58, 0.92], [0.82, 0.87, 0.95], [255, 200, 120, 0]]];
NAMES = new D([["nacht", ["🌙", "Nacht"]], ["morgen", ["🌅", "Morgendämmerung"]], ["tag", ["☀️", "Tag"]], ["abend", ["🌇", "Abenddämmerung"]]]);
function _mix(alt) {
  let a,b,k;
  if ((alt <= gi(gi(KEYS, 0), 0))) {
    return sl(gi(KEYS, 0), 1, null);
  }
  for (const $v5 of it(zip(KEYS,sl(KEYS, 1, null)))) {
    [a,b] = $v5;
    if ((alt <= gi(b, 0))) {
      k = ((alt - gi(a, 0)) / (gi(b, 0) - gi(a, 0)));
      return list((() => { const $r = []; for (const $v6 of it(zip(sl(a, 1, null),sl(b, 1, null)))) { const [p,q] = $v6; $r.push(list((() => { const $r = []; for (const $v7 of it(zip(p,q))) { const [x,y] = $v7; $r.push((x + ((y - x) * k))); } return $r; })())); } return $r; })());
    }
  }
  return sl(gi(KEYS, (-1)), 1, null);
}
function smooth(a,b,x) {
  let k;
  k = Math.min(1.0,Math.max(0.0,((x - a) / (b - a))));
  return ((k * k) * (3 - (2 * k)));
}
function state(ts,lat,lon) {
  let alt,az,deg,malt,maz,illum,amb,light,top,hor,veil,night,sd,md,glow,key,x,y,z,n,rising,phase,r,g,b,a;
  [alt,az] = sun(ts,lat,lon);
  deg = (alt / RAD);
  [malt,maz,illum] = moon(ts,lat,lon);
  [amb,light,top,hor,veil] = _mix(deg);
  night = (1 - smooth((-10),(-3),deg));
  [sd,md] = [direction(alt,az), direction(malt,maz)];
  glow = ((night * illum) * smooth((-2),15,(malt / RAD)));
  if (((gi(light, 0) > 0.02) || (glow < 0.02))) {
    key = ((deg > (-5)) ? sd : [0.45, 0.8, 0.35]);
  } else {
    key = md;
  }
  [x,y,z] = [gi(key, 0), Math.max(gi(key, 1),0.38), gi(key, 2)];
  n = math.sqrt(add(add((x * x), (y * y)), (z * z)));
  light = list((() => { const $r = []; for (const $v8 of it(zip(light,[0.24, 0.31, 0.48]))) { const [c,m] = $v8; $r.push(add(c, (m * glow))); } return $r; })());
  amb = list((() => { const $r = []; for (const $v9 of it(zip(amb,[0.05, 0.06, 0.08]))) { const [c,m] = $v9; $r.push(add(c, (m * glow))); } return $r; })());
  rising = (gi(sun((ts + 300),lat,lon), 0) > alt);
  phase = ((deg < (-6)) ? "nacht" : ((deg > 4) ? "tag" : (T(rising) ? "morgen" : "abend")));
  [r,g,b,a] = veil;
  return new D([["deg", deg], ["phase", phase], ["amb", amb], ["light", light], ["top", top], ["hor", hor], ["key", [(x / n), (y / n), (z / n)]], ["sun", sd], ["moon", md], ["illum", illum], ["moon_up", (malt > 0)], ["stars", (1 - smooth((-13),(-5),deg))], ["lamp", (1 - smooth((-4),3,deg))], ["night", night], ["veil", [r, g, b, (a * (1 - (0.22 * glow)))]]]);
}
function label(ts,lat,lon,st=null) {
  let emo,name,s,up,down,nxt,$10,$11;
  st = (T($10 = st) ? $10 : state(ts,lat,lon));
  [emo,name] = gi(NAMES, gi(st, "phase"));
  s = fmt("%s %s Uhr · %s", [emo, time.strftime("%H:%M",time.localtime(ts)), name]);
  [up,down] = rise_set(ts,lat,lon);
  if ((T(up) && T(down))) {
    if (((ts < up) || (ts >= down))) {
      nxt = ((ts < up) ? up : (T($11 = gi(rise_set((ts + 86400),lat,lon), 0)) ? $11 : up));
      s = iadd(s, fmt(" · Sonnenaufgang %s", [time.strftime("%H:%M",time.localtime(nxt))]));
    } else {
      s = iadd(s, fmt(" · Sonnenuntergang %s", [time.strftime("%H:%M",time.localtime(down))]));
    }
  }
  return s;
}
export {RAD,TILT,clock,place,_days,_altaz,_equ,_sun_lng,sun,moon,direction,_rs,rise_set,KEYS,NAMES,_mix,smooth,state,label};
