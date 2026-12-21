/* werft-bau.js – Bauregeln der Werft (Bauteile, Rumpf, 3D-Modell). Geladen von der Werft UND (ab 0.44) von der App.
   Braucht ein globales THREE (r128). Stellt window.WerftBau bereit: api = Schnittstellen-Stand, bau = Stand der Bauregeln. */
(function(){
const $=i=>document.getElementById(i);
const D2R=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sm3=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const r1=v=>Math.round(v*10)/10;
const de=(v,d=1)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const FMT=1;

// ---------------- Bauteile ----------------
const DIM={l:['Länge',.5,60,.1,' m'],w:['Breite',.3,30,.1,' m'],h:['Höhe',.2,40,.1,' m'],nock:['Brückennock',0,30,.1,' m'],rake:['Neigung',0,25,1,'°'],tilt:['Winkel',0,80,1,'°'],dy:['Höhenunterschied',-8,8,.05,' m']};
const CAT={
 back:{n:'Back / Poop',g:'Rumpf',d:{l:14,h:2.6},dims:['l','h'],sup:1,hullPart:1,hint:'Erhöhtes Deck, folgt der Rumpfform'},
 aufbau:{n:'Aufbau',g:'Aufbauten',d:{w:10,h:5,l:12},dims:['l','w','h'],sup:1},
 bruecke:{n:'Brücke',g:'Aufbauten',d:{w:8,h:2.4,l:6,nock:14},dims:['l','w','h','nock'],sup:1},
 schornstein:{n:'Schornstein',g:'Aufbauten',d:{w:3.2,h:6.5,rake:6},dims:['w','h','rake'],dn:{w:'Durchmesser'}},
 luke:{n:'Ladeluke',g:'Deck',d:{w:7,h:1.3,l:7},dims:['l','w','h']},
 mast:{n:'Mast',g:'Takelage',d:{h:16,sal:1},dims:['h']},
 ladebaum:{n:'Ladebaum',g:'Takelage',d:{l:11,tilt:30,x:1.2,sym:1},dims:['l','tilt'],sym:1},
 rettungsboot:{n:'Rettungsboot',g:'Deck',d:{l:6.5,w:1.9,h:1.1,x:6,sym:1},dims:['l'],sym:1},
 luefter:{n:'Lüfter',g:'Deck',d:{h:2.6,w:.9,x:2.5,sym:1},dims:['h','w'],sym:1},
 laufsteg:{n:'Laufsteg',g:'Deck',d:{w:1.2,h:2,l:30},dims:['l','h']},
 geschuetz:{n:'Deckgeschütz',g:'Bewaffnung',d:{l:3.2},dims:['l'],dn:{l:'Größe'}},
 flak:{n:'Flak',g:'Bewaffnung',d:{l:1.6},dims:['l'],dn:{l:'Größe'}},
 wabo:{n:'Wasserbomben',g:'Bewaffnung',d:{l:4,w:1.8,x:2.2,sym:1},dims:['l'],sym:1},
 turm:{n:'Turm',g:'U-Boot',f:'u',d:{w:2,h:3.5,l:4.4},dims:['l','w','h'],sup:1,hint:'Turm mit offener Brücke. Sehrohre und Peilrahmen rasten oben ein.'},
 wintergarten:{n:'Wintergarten',g:'U-Boot',f:'u',d:{w:1.7,h:2.05,l:3.6},dims:['l','w','h'],sup:1,hint:'Plattform hinter dem Turm, z. B. für die Flak.'},
 sehrohr:{n:'Sehrohr',g:'U-Boot',f:'u',d:{h:1.8},dims:['h']},
 peilrahmen:{n:'Peilrahmen',g:'U-Boot',f:'u',d:{h:1.7},dims:['h']},
 netzabweiser:{n:'Netzabweiser',g:'U-Boot',f:'u',d:{l:1.8,h:1.2},dims:['l','h']},
 einstieg:{n:'Luke',g:'U-Boot',f:'u',d:{w:.9},dims:['w'],dn:{w:'Durchmesser'}},
 poller:{n:'Poller',g:'U-Boot',f:'u',d:{x:.55,sym:1},dims:[],sym:1},
 draht:{n:'Abspanndraht',g:'U-Boot',f:'u',d:{l:27,dy:1},dims:['l','dy'],nodrop:1,hint:'Antennendraht vom Bug oder Heck zum Turm. Länge und Höhenunterschied einstellen.'},
 uzo:{n:'UZO-Säule',g:'U-Boot',f:'u',d:{},dims:[],hint:'Säule vorn auf der Brücke, rastet oben auf dem Turm ein.'},
 antenne:{n:'Antennenmast',g:'U-Boot',f:'u',d:{h:3.2},dims:['h']},
 wimpel:{n:'Wimpel',g:'U-Boot',f:'u',d:{h:2.4,l:2.2},dims:['h','l'],dn:{l:'Leinenlänge'},hint:'Stange mit Wimpelleine nach achtern.'},
 rettungsring:{n:'Rettungsring',g:'U-Boot',f:'u',d:{x:1.3,sym:1},dims:[],sym:1,wall:.75,hint:'Hängt außen an der Turmwand.'},
 reling:{n:'Deckreling',g:'U-Boot',f:'u',d:{l:4,h:.9,x:2.2,sym:1},dims:['l','h'],sym:1,hint:'Geländer an Deck mit Schrägstützen.'},
 tiefenruder:{n:'Tiefenruder',g:'Unter Wasser',f:'u',d:{w:1.5,l:1,x:2,sym:1},dims:['w','l'],sym:1,nodrop:1,hint:'Liegt unter Wasser. Höhe über den Regler einstellen.'},
 ruder:{n:'Ruder',g:'Unter Wasser',f:'u',d:{h:2.1,l:1.6},dims:['h','l'],nodrop:1},
 schraube:{n:'Schraube',g:'Unter Wasser',f:'u',d:{w:1.1,l:3.4,x:.95,sym:1},dims:['w','l'],dn:{w:'Durchmesser',l:'Wellenlänge'},sym:1,nodrop:1}
};
for(const t of['geschuetz','flak'])CAT[t].f='b';
const forKind=(t,k)=>{const f=CAT[t].f||'s';return f==='b'||(k==='u'?f==='u':f==='s')};
const ICON={
 back:'<path d="M2 12h40v3H2z" fill="currentColor" opacity=".35"/><path d="M4 8h14v4H4z"/>',
 aufbau:'<path d="M2 18h40" stroke="currentColor" stroke-width="1.5"/><path d="M12 7h20v11H12z"/><path d="M14 11h16" stroke="var(--pan)" stroke-width="1.5"/>',
 bruecke:'<path d="M2 18h40" stroke="currentColor" stroke-width="1.5"/><path d="M15 9h14v9H15z"/><path d="M8 8h28v2H8z"/><path d="M17 12h10" stroke="var(--pan)" stroke-width="1.5"/>',
 schornstein:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M17 21l2-17h8l-1 17z"/><path d="M19 4h8l-.3 3h-7.9z" fill="var(--acc)"/>',
 luke:'<path d="M2 18h40" stroke="currentColor" stroke-width="1.5"/><path d="M11 13h22v5H11z"/>',
 mast:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M21 2h2v20h-2z"/><path d="M15 6h14v1.6H15z"/>',
 ladebaum:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M11 2h2v20h-2z"/><path d="M12 19 36 8" stroke="currentColor" stroke-width="2"/>',
 rettungsboot:'<path d="M8 12h28c-2 6-6 7-14 7s-12-1-14-7z"/><path d="M10 12V5h2v5M32 12V5h2v5" stroke="currentColor" stroke-width="1.4" fill="none"/>',
 luefter:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M20 22V10h4v12z"/><path d="M16 4h8a5 5 0 0 1 0 8h-8z"/>',
 laufsteg:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M3 11h38v2H3z"/><path d="M8 13h1.5v9H8zM22 13h1.5v9H22zM35 13h1.5v9H35z"/>',
 geschuetz:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M18 21v-4h12v4zM20 17l2-6h8v6z"/><path d="M4 12h18v2H4z"/>',
 flak:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M19 21v-6h6v6z"/><path d="M22 15 33 4" stroke="currentColor" stroke-width="2"/><path d="M16 14h12v2H16z"/>',
 turm:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M15 21V9h12c3 0 4 2 4 4v8z"/><path d="M13 7h18v2H13z"/>',
 wintergarten:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M14 21v-7h14l-3 7z"/><path d="M12 12h18v2H12z"/><path d="M13 12V7M20 12V7M27 12V7M13 7h14" stroke="currentColor" stroke-width="1.2" fill="none"/>',
 sehrohr:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M21 3h3v19h-3z"/><path d="M19 3h5v3h-5z"/>',
 peilrahmen:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M21 10h2v12h-2z"/><circle cx="22" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/>',
 netzabweiser:'<path d="M2 20h40" stroke="currentColor" stroke-width="1.5"/><path d="M8 20 34 4l1 2-3 1 1 2-3 1 1 2-3 1 1 2-3 1 1 2-3 1 1 2z"/>',
 einstieg:'<path d="M2 18h40" stroke="currentColor" stroke-width="1.5"/><path d="M14 18c0-4 16-4 16 0z"/>',
 poller:'<path d="M2 20h40" stroke="currentColor" stroke-width="1.5"/><path d="M14 20v-7h4v7zM26 20v-7h4v7z"/><path d="M13 12h6v2h-6zM25 12h6v2h-6z"/>',
 uzo:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M21 9h2v13h-2z"/><rect x="15" y="5" width="14" height="5" rx="2"/>',
 antenne:'<path d="M2 22h40" stroke="currentColor" stroke-width="1.5"/><path d="M21.3 2h1.4v20h-1.4z"/><rect x="20" y="17" width="4" height="5"/>',
 wimpel:'<path d="M8 22V2" stroke="currentColor" stroke-width="1.6"/><path d="M8 3 40 18" stroke="currentColor" stroke-width="1"/><path d="M13 5.5l3 6 2-5zM21 9.5l3 6 2-5zM29 13.5l3 6 2-5z"/>',
 rettungsring:'<path d="M17 19a7 7 0 1 1 10 0l-2-2.2a4 4 0 1 0-6 0z"/>',
 reling:'<path d="M2 22h40M4 8h36M4 15h36M6 8v14M18 8v14M30 8v14M40 8v14M40 8l-8 14" stroke="currentColor" stroke-width="1.5" fill="none"/>',
 draht:'<path d="M4 20 40 5" stroke="currentColor" stroke-width="1.6"/><rect x="14" y="14" width="3" height="5" transform="rotate(-22 15 16)"/><rect x="26" y="9" width="3" height="5" transform="rotate(-22 27 11)"/>',
 tiefenruder:'<path d="M2 6h40" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M8 14h28l-4 4H12z"/>',
 ruder:'<path d="M2 6h40" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M18 9h8v13h-8z"/>',
 schraube:'<path d="M2 6h40" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M4 15h22v2H4z"/><path d="M30 8c3 0 3 7 0 8 3 1 3 8 0 8-2 0-2-7 0-8-2-1-2-8 0-8z"/>',
 wabo:'<path d="M2 21h40" stroke="currentColor" stroke-width="1.5"/><path d="M8 16h28v2H8z"/><circle cx="12" cy="12.5" r="3.2"/><circle cx="19.5" cy="12.5" r="3.2"/><circle cx="27" cy="12.5" r="3.2"/><circle cx="34" cy="12.5" r="3.2" opacity=".5"/>'
};
// Typen nach dem Erkennungsblatt des Brettspiels (18.12.2026). Schlüssel bleiben stabil, Namen sind die Spielnamen.
const TYPES={kfrachter:'Frachter',kfrachter_b:'Frachter (bewaffnet)',frachter:'Frachtschiff',frachter_b:'Frachtschiff (bewaffnet)',schwergut:'Schwergutschiff',schwergut_b:'Schwergutschiff (bewaffnet)',schuett:'Schüttgutfrachter',schuett_b:'Schüttgutfrachter (bewaffnet)',tanker:'Tanker',tanker_b:'Tanker (bewaffnet)',
 korv:'Korvette (Flower-Klasse)',zerst:'Zerstörer (Town-Klasse)',schaluppe:'Schaluppe (Black-Swan-Klasse)',tribal:'Zerstörer (Tribal-Klasse)',traeger:'Flugzeugträger (Illustrious-Klasse)',kutter:'Fischkutter',sboot:'Schnellboot',patrouille:'Patrouillenboot',uboot:'U-Boot Typ VII',eigen:'Eigener Typ'};
const KIND={kfrachter:'m',kfrachter_b:'m',frachter:'m',frachter_b:'m',schwergut:'m',schwergut_b:'m',schuett:'m',schuett_b:'m',tanker:'t',tanker_b:'t',korv:'c',zerst:'d',schaluppe:'c',tribal:'d',traeger:'k',kutter:'f',sboot:'c',patrouille:'c',uboot:'u',eigen:'m'};
const BOWS={gerade:'Gerade',ausfallend:'Ausfallend',klipper:'Klipper'};
const STERNS={kreuzer:'Kreuzerheck',spiegel:'Spiegelheck',rund:'Rundheck'};
const HCOL=['#24272a','#4d5458','#3f2f2a','#2f3a3d','#6b7378','#7a3b2e'];
const SCOL=['#b8b4a8','#8b8f8a','#9a8064','#c4c0b2','#e2dfd6','#7f888d'];

// ---------------- Vorlagen (aus TY in der App abgeleitet) ----------------
function P(t,o){return Object.assign({t},clone(CAT[t].d),o)}
function mk(id,h,parts){const p=Object.assign({v:FMT,id,typ:id,name:TYPES[id],klasse:'',kind:KIND[id],status:'entwurf',fc:null},h);p.parts=parts.map((q,i)=>Object.assign({id:'p'+(i+1),x:0,y:null,ry:0},q));return p}
const TPL={
 frachter:()=>{const L=122,B=16.5;return mk('frachter',{brt:5200,len:L,beam:B,fb:6,dr:7.4,bow:'gerade',stern:'kreuzer',sheer:1.6,hc:'#24272a',sc:'#b8b4a8',fc:'#7a3b2e'},[
  P('back',{z:-L/2+8,l:16,h:2.6}),P('back',{z:L/2-7.5,l:15,h:2.4}),
  P('aufbau',{z:0,w:11.9,h:7,l:16}),P('bruecke',{z:-3,w:8.4,h:2.4,l:9.5,nock:15.6}),
  P('schornstein',{z:4.8,w:3.4,h:6.5,rake:6}),
  P('mast',{z:-34,h:20,sal:1}),P('mast',{z:33,h:17.5,sal:1}),
  P('luke',{z:-24.4,w:7.4,h:1.4,l:7.4}),P('luke',{z:-13.4,w:7.4,h:1.4,l:7.4}),P('luke',{z:18.3,w:7.4,h:1.4,l:7.4}),P('luke',{z:27.5,w:7.4,h:1.4,l:6}),
  P('ladebaum',{z:-33.4,ry:180,l:12,tilt:30}),P('ladebaum',{z:32.4,ry:0,l:12,tilt:30}),
  P('rettungsboot',{z:3,x:6.9,l:6.5,y:12.4}),P('luefter',{z:10.5,x:3.6,h:3}),P('luefter',{z:-9.5,x:4.6,h:2.6})])},
 kfrachter:()=>{const L=88,B=13;return mk('kfrachter',{brt:2400,len:L,beam:B,fb:5,dr:5.8,bow:'gerade',stern:'kreuzer',sheer:1.3,hc:'#3f2f2a',sc:'#c4c0b2',fc:'#24272a'},[
  P('back',{z:-L/2+5.5,l:11,h:2.4}),P('back',{z:L/2-5.5,l:11,h:2.2}),
  P('aufbau',{z:2,w:9.4,h:6,l:12}),P('bruecke',{z:-.5,w:7,h:2.2,l:6.5,nock:12.4}),
  P('schornstein',{z:5,w:2.8,h:5.2,rake:4}),
  P('mast',{z:-23.5,h:15,sal:1}),P('mast',{z:24.5,h:13.5,sal:0}),
  P('luke',{z:-15.5,w:5.8,h:1.2,l:6.2}),P('luke',{z:15,w:5.8,h:1.2,l:6.2}),
  P('ladebaum',{z:-23,ry:180,l:9.5,tilt:30,x:1}),P('ladebaum',{z:24,ry:0,l:9.5,tilt:30,x:1}),
  P('rettungsboot',{z:6,x:5.4,l:5.2,w:1.7,y:10.4})])},
 tanker:()=>{const L=146,B=19.5;return mk('tanker',{brt:14000,len:L,beam:B,fb:4.5,dr:8.6,bow:'ausfallend',stern:'kreuzer',sheer:1.1,hc:'#24272a',sc:'#d6d2c6',fc:'#24272a'},[
  P('back',{z:-L/2+8.5,l:17,h:2.2}),
  P('aufbau',{z:-14.6,w:12.1,h:5.5,l:11.7}),P('bruecke',{z:-15.5,w:9.6,h:2.4,l:6.5,nock:18}),
  P('aufbau',{z:55,w:16.8,h:6.5,l:22}),P('schornstein',{z:59,w:3.4,h:6.5,rake:5}),
  P('mast',{z:-52.5,h:17.5,sal:1}),P('mast',{z:46,h:8.5,sal:0}),
  P('laufsteg',{z:-37,l:30,h:1.9}),P('laufsteg',{z:17,l:56,h:1.9}),
  ...[-46,-38,-30,-2,7,16,25,34].map(z=>P('luke',{z,w:9.6,h:.6,l:1.4})),
  P('rettungsboot',{z:52,x:9.2,l:7,y:10.4}),P('luefter',{z:40,x:5,h:2.6})])},
 zerst:()=>{const L=95,B=9.8;return mk('zerst',{brt:1190,len:L,beam:B,fb:5,dr:3.2,bow:'klipper',stern:'spiegel',sheer:1.8,hc:'#6b7378',sc:'#7f888d',fc:'#6b7378'},[
  P('back',{z:-31,l:31,h:2.4}),
  P('aufbau',{z:-19,w:5.9,h:2.6,l:8.5}),P('bruecke',{z:-20.5,w:5.2,h:2.2,l:5,nock:8.4}),
  P('mast',{z:-13,h:19,sal:1}),
  P('schornstein',{z:-3.8,w:2.6,h:6.2,rake:10}),P('schornstein',{z:9.5,w:2.6,h:6.2,rake:10}),
  P('geschuetz',{z:-40,l:3.2}),P('geschuetz',{z:-28.5,l:3.2}),
  P('aufbau',{z:20.9,w:3.2,h:2,l:6}),P('flak',{z:20.9,l:1.6}),
  P('geschuetz',{z:30,l:3.2,ry:180}),P('geschuetz',{z:38.5,l:3.2,ry:180}),
  P('wabo',{z:44.5,x:2.2,l:4}),P('rettungsboot',{z:3,x:3.7,l:5.5,w:1.6,y:7.2}),P('luefter',{z:1.5,x:2.6,h:2.2})])},
 korv:()=>{const L=62,B=10;return mk('korv',{brt:1000,len:L,beam:B,fb:5.5,dr:4.5,bow:'ausfallend',stern:'kreuzer',sheer:2.4,hc:'#6e767a',sc:'#8a9296',fc:'#6e767a'},[
  P('back',{z:-20.5,l:21,h:2.6}),
  P('aufbau',{z:-12.5,w:6,h:2.6,l:7}),P('bruecke',{z:-13,w:5,h:2.2,l:4.5,nock:8.6}),
  P('mast',{z:-16.5,h:11.5,sal:1}),
  P('schornstein',{z:3.1,w:2.8,h:5,rake:6}),
  P('geschuetz',{z:-26,l:3}),
  P('aufbau',{z:14,w:3.6,h:1.8,l:4}),P('flak',{z:14,l:1.6}),
  P('wabo',{z:28,x:2.4,l:3.6}),P('rettungsboot',{z:5,x:3.9,l:5,w:1.6,y:7.8}),P('luefter',{z:8,x:2.2,h:2.2})])}

 ,uboot:()=>{const L=67.1;return mk('uboot',{brt:0,len:L,beam:6.3,fb:1.55,dr:3.4,bow:'gerade',stern:'kreuzer',sheer:0,hc:'#858d91',sc:'#9ba2a5',fc:'#2c3033'},[
  P('turm',{z:-1.55,w:2,h:3.5,l:4.4,y:1.3}),P('wintergarten',{z:2.2,w:1.7,h:2.05,l:3.8,y:1.3}),
  P('sehrohr',{z:-1.55,h:1.9}),P('sehrohr',{z:-.95,h:1.4}),P('peilrahmen',{z:-.4,h:1.7}),
  P('flak',{z:2.6,l:1.3}),P('geschuetz',{z:-12,l:2.4,sh:0}),P('uzo',{z:-3.25}),P('antenne',{z:.15,h:2.6}),P('rettungsring',{z:-2.6,x:1.3,sym:1}),P('reling',{z:-6.4,x:2.1,l:3.2,sym:1}),P('reling',{z:6.6,x:2.1,l:3.6,sym:1}),
  P('netzabweiser',{z:-32.2,l:1.8,h:1.2}),
  P('einstieg',{z:-21}),P('einstieg',{z:-15.5}),P('einstieg',{z:8}),P('einstieg',{z:17}),
  P('poller',{z:-24.7}),P('poller',{z:20.3}),
  P('draht',{z:-29.5,y:3.95,l:25.4,dy:.97}),P('draht',{z:-.4,y:4.55,l:33.3,dy:-2.7}),
  P('tiefenruder',{z:-26.5,x:2,y:-2.3,w:1.5,l:.95}),P('tiefenruder',{z:30.6,x:1.6,y:-1.25,w:1.7,l:1.3}),
  P('ruder',{z:32.6,y:-2.65,h:2.1,l:1.6}),P('schraube',{z:30.2,x:.95,y:-1.55,w:1.1,l:3.4})])}
};
// grobe Vorlagen für die neuen Typen: aus einer vorhandenen Vorlage gestreckt oder frei aufgebaut
function scaleTpl(base,id,o,extra){const H=TPL[base](),k=o.len/H.len,kb=(o.beam||H.beam)/H.beam;
 for(const p of H.parts){p.z=Math.round(p.z*k*10)/10;if(p.x)p.x=Math.round(p.x*kb*10)/10;if(p.l&&['back','luke','laufsteg','aufbau','bruecke'].includes(p.t))p.l=Math.round(p.l*k*10)/10;if(p.w&&['aufbau','bruecke','luke'].includes(p.t))p.w=Math.round(p.w*kb*10)/10;if(p.y!=null&&p.t==='rettungsboot')p.y=null}
 Object.assign(H,o,{id,typ:id,name:TYPES[id],kind:KIND[id]});if(extra)extra(H);H.parts.forEach((p,i)=>p.id='p'+(i+1));return H}
function armed(base,id){const H=TPL[base](),L=H.len;H.id=id;H.typ=id;H.name=TYPES[id];
 H.parts.push(Object.assign({id:'p'+(H.parts.length+1),x:0,y:null,ry:180},P('geschuetz',{z:Math.round((L/2-5)*10)/10,l:2.8})));
 H.parts.push(Object.assign({id:'p'+(H.parts.length+1),x:0,y:null,ry:0},P('flak',{z:Math.round(-(L/2-6)*10)/10,l:1.5})));return H}
const P2=(t,o)=>Object.assign({x:0,y:null,ry:0},P(t,o));
Object.assign(TPL,{
 kfrachter_b:()=>armed('kfrachter','kfrachter_b'),frachter_b:()=>armed('frachter','frachter_b'),
 schwergut:()=>scaleTpl('frachter','schwergut',{brt:8800,len:140,beam:18.5,fb:6.5,dr:8,sheer:1.4,hc:'#2f3a3d',sc:'#c4c0b2',fc:'#24272a'},H=>{for(const p of H.parts)if(['aufbau','bruecke','schornstein','rettungsboot','luefter'].includes(p.t))p.z+=26;for(const p of H.parts)if(p.t==='ladebaum')p.l=15}),
 schwergut_b:()=>armed('schwergut','schwergut_b'),
 schuett:()=>scaleTpl('frachter','schuett',{brt:11000,len:152,beam:19.5,fb:6.8,dr:8.8,sheer:1.5,bow:'ausfallend',hc:'#24272a',sc:'#e2dfd6',fc:'#24272a'},H=>{const f=H.parts.find(p=>p.t==='schornstein');H.parts.push(Object.assign({},f,{z:f.z+5}));H.parts.push(P2('mast',{z:12,h:22,sal:1}))}),
 schuett_b:()=>armed('schuett','schuett_b'),
 tanker_b:()=>armed('tanker','tanker_b'),
 schaluppe:()=>scaleTpl('korv','schaluppe',{brt:1250,len:91,beam:11.4,fb:5,dr:3.4,bow:'klipper',sheer:1.6,hc:'#6b7378',sc:'#7f888d',fc:'#6b7378'},H=>{H.parts.push(P2('geschuetz',{z:-30,l:3}),P2('geschuetz',{z:28,l:3,ry:180}),P2('mast',{z:14,h:9,sal:0}))}),
 tribal:()=>scaleTpl('zerst','tribal',{brt:2500,len:115,beam:11.1,fb:5.4,dr:3.6,hc:'#5d6569',sc:'#6b7378',fc:'#5d6569'},H=>{H.parts.push(P2('mast',{z:16,h:13,sal:0}))}),
 traeger:()=>{const L=230,B=29;return mk('traeger',{brt:23000,len:L,beam:B,fb:9,dr:8.5,bow:'ausfallend',stern:'rund',sheer:.6,hc:'#5d6569',sc:'#6b7378',fc:'#4a5154'},[
  P('aufbau',{z:4,w:27,h:6.5,l:218}),P('aufbau',{z:8,w:5,h:7,l:42,x:12}),P('bruecke',{z:0,w:5.5,h:2.4,l:12,nock:6,x:12}),P('schornstein',{z:12,w:4.2,h:6,rake:2,x:12}),P('mast',{z:2,h:20,sal:0,x:12}),
  P('flak',{z:-100,x:11,l:1.8}),P('flak',{z:-100,x:-11,l:1.8}),P('flak',{z:100,x:11,l:1.8}),P('flak',{z:100,x:-11,l:1.8}),P('geschuetz',{z:-60,x:-13,l:3,ry:270}),P('geschuetz',{z:60,x:-13,l:3,ry:270})])},
 kutter:()=>{const L=24,B=6;return mk('kutter',{brt:150,len:L,beam:B,fb:2.2,dr:2.6,bow:'gerade',stern:'rund',sheer:1.2,hc:'#3f2f2a',sc:'#e2dfd6',fc:'#24272a'},[
  P('aufbau',{z:5.5,w:3.6,h:2.2,l:5}),P('bruecke',{z:4.5,w:3,h:1.8,l:2.6,nock:3.6}),P('schornstein',{z:7.5,w:.8,h:1.8,rake:4}),
  P('mast',{z:-5,h:10,sal:1}),P('ladebaum',{z:-5,ry:0,l:6,tilt:40,x:.4}),P('mast',{z:10.5,h:6,sal:0}),P('luke',{z:-1,w:2.4,h:.5,l:2.4})])},
 sboot:()=>{const L=33,B=5.3;return mk('sboot',{brt:100,len:L,beam:B,fb:2,dr:1.6,bow:'klipper',stern:'spiegel',sheer:.8,hc:'#6b7378',sc:'#7f888d',fc:'#6b7378'},[
  P('aufbau',{z:-1,w:3.2,h:1.4,l:9}),P('bruecke',{z:-3,w:2.8,h:1.4,l:3,nock:3.2}),P('mast',{z:0,h:7,sal:0}),
  P('flak',{z:-10,l:1.3}),P('flak',{z:9,l:1.3}),P('wabo',{z:14.5,x:1.6,l:1.6})])},
 patrouille:()=>{const L=40,B=7;return mk('patrouille',{brt:300,len:L,beam:B,fb:3,dr:2.4,bow:'ausfallend',stern:'kreuzer',sheer:1.4,hc:'#6b7378',sc:'#8a9296',fc:'#6b7378'},[
  P('back',{z:-13,l:14,h:1.6}),P('aufbau',{z:4,w:4.6,h:2.2,l:9}),P('bruecke',{z:2,w:4,h:1.8,l:3.5,nock:5.4}),P('schornstein',{z:6,w:1.4,h:2.6,rake:6}),
  P('mast',{z:-4,h:10,sal:1}),P('geschuetz',{z:-15,l:2.2}),P('flak',{z:13,l:1.3}),P('wabo',{z:18,x:2,l:2})])}
});
const TYPE_ORDER=['kfrachter','kfrachter_b','frachter','frachter_b','schwergut','schwergut_b','schuett','schuett_b','tanker','tanker_b','korv','zerst','schaluppe','tribal','traeger','kutter','sboot','patrouille','uboot'];

// ---------------- Rumpfform ----------------
function subProf(u){ // aus der App (hullProf), Typ VIIC
 const bowT=sm3(0,.17,u),aft=sm3(.78,1,u),k=clamp(u/.1,0,1),tb=clamp(1-u/.2,0,1);
 return{w:.12+2.25*Math.pow(bowT,.7)*(1-.8*aft),top:1.55+1.15*Math.pow(tb,1.6)+.25*sm3(.86,1,u),bot:2.3-5.7*(1-Math.pow(1-k,1.6))+2.2*aft,sd:.8*sm3(.27,.38,u)*(1-sm3(.63,.74,u))};
}
function HFu(H){
 const L=H.len,B=H.beam,sx=B/6.3,su=H.fb/1.55,sd=H.dr/3.4,u=z=>clamp((z+L/2)/L,0,1);
 const ys=y=>y>0?y*su:y*sd;
 return{L,B,sub:1,sx,ys,top:z=>ys(subProf(u(z)).top),hw:z=>Math.abs(z)>L/2?0:Math.max(.15,subProf(u(z)).w*.5)*sx,keel:z=>ys(subProf(u(z)).bot)};
}
function HF(H){
 if(H.kind==='u'||H.typ==='uboot')return HFu(H);
 const L=H.len,B=H.beam,fb=H.fb,dr=H.dr,D=fb+dr,sh=H.sheer||0;
 const bowL={gerade:.15,ausfallend:.18,klipper:.22}[H.bow]||.16;
 const rake=({gerade:.22,ausfallend:.6,klipper:1.05}[H.bow]||.3)*D;
 const top=z=>{const f=clamp(-z/(L/2),0,1),a=clamp(z/(L/2),0,1);return fb+sh*f*f+sh*.35*a*a};
 const sEnd={spiegel:.8,rund:.28,kreuzer:.42}[H.stern]||.42;
 const hw=z=>{const u=(z+L/2)/L;if(u<0||u>1)return 0;const w=Math.pow(sm3(0,bowL,u),.55);return B/2*w*lerp(1,sEnd,sm3(.8,1,u))};
 const sr=({spiegel:.5,rund:.9,kreuzer:.75}[H.stern]||.75)*D,sy={spiegel:.25*fb,rund:.45*fb,kreuzer:-.3*dr}[H.stern]??0;
 const keel=z=>{let y=-dr;const fz=z+L/2;if(fz<rake)y=Math.max(y,top(z)-(top(z)+dr)*(fz/rake));const az=z-(L/2-sr);if(az>0)y=Math.max(y,-dr+(sy+dr)*Math.pow(sm3(0,1,az/sr),.8));return Math.min(y,top(z)-.05)};
 return{L,B,top,hw,keel};
}
function hexRGB(h){const c=new THREE.Color(h);return[c.r,c.g,c.b]}
function hullGeom(H,F){
 const NZ=140,NP=16,pos=[],col=[],idx=[];
 for(let i=0;i<=NZ;i++){
  const u=i/NZ,z=-F.L/2+u*F.L,w=F.hw(z),yt=F.top(z),yb=F.keel(z),n=2.3+7*Math.pow(w/(F.B/2),3);
  for(let k=-NP;k<=NP;k++){
   const th=(1-Math.abs(k)/NP)*Math.PI/2,c=Math.max(0,Math.cos(th)),s=Math.sin(th);
   const x=Math.sign(k)*w*Math.pow(c,2/n),y=yt-(yt-yb)*Math.pow(s,2/n);
   pos.push(x,y,z);
  }
 }
 const R=2*NP+1;
 for(let i=0;i<NZ;i++)for(let k=0;k<R-1;k++){const a=i*R+k,b=a+1,c=a+R,d=c+1;idx.push(a,c,b,b,c,d)}
 // Heck-Abschluss
 const ci=pos.length/3,zl=F.L/2;pos.push(0,(F.top(zl)+F.keel(zl))/2,zl);
 for(let k=0;k<R-1;k++){const a=NZ*R+k;idx.push(ci,a,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function subHullGeom(H,F){
 const NL=150,NR=48,pos=[],idx=[],L=F.L;
 for(let i=0;i<=NL;i++){const u=i/NL,z=-L/2+u*L,P=subProf(u);
  for(let j=0;j<=NR;j++){const a=j/NR*2*Math.PI-Math.PI/2,c=Math.cos(a),s=Math.sin(a);
   const yc=((P.top+P.bot)/2)*(1-sm3(-1,-2.5,P.bot));
   let x=P.w*Math.sign(c)*Math.pow(Math.abs(c),2/2.2)+Math.sign(c)*P.sd*Math.exp(-Math.pow((s+.3)/.38,2))*Math.abs(c),y=s>0?yc+(P.top-yc)*Math.pow(s,.4):yc-(yc-P.bot)*Math.pow(-s,.87);
   if(s>0)x*=1-.45*Math.pow(s,1.5);pos.push(x*F.sx,F.ys(y),z)}}
 const R=NR+1;for(let i=0;i<NL;i++)for(let j=0;j<NR;j++){const a=i*R+j,b=a+1,c=a+R,d=c+1;idx.push(a,b,d,a,d,c)}
 for(const[i,flip]of[[0,1],[NL,0]]){const ci=pos.length/3,P=subProf(i/NL);pos.push(0,F.ys((P.top+P.bot)/2),-L/2+i/NL*L);for(let j=0;j<NR;j++){const a=i*R+j,b=a+1;flip?idx.push(ci,b,a):idx.push(ci,a,b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function deckGeom(F,z0,z1,lift,inset){
 const N=Math.max(4,Math.ceil((z1-z0)/1.5)),pos=[],idx=[];
 for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N,w=Math.max(.01,F.hw(z)*inset),y=F.top(z)+lift;pos.push(-w,y,z,w,y,z)}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function raisedGeom(F,z0,z1,h){
 z0=Math.max(z0,-F.L/2);z1=Math.min(z1,F.L/2);
 const N=Math.max(3,Math.ceil((z1-z0)/1.2)),pos=[],idx=[];
 for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N,w=Math.max(.02,F.hw(z)*.985),yb=F.top(z)-.05,yt=F.top(z)+h;pos.push(-w,yb,z,w,yb,z,w,yt,z,-w,yt,z)}
 for(let i=0;i<N;i++){const a=i*4,b=a+4;
  idx.push(a+1,b+1,a+2,a+2,b+1,b+2); // Steuerbord
  idx.push(a,a+3,b,b,a+3,b+3);       // Backbord
  idx.push(a+3,a+2,b+3,b+3,a+2,b+2)} // Oberseite
 const e=N*4;idx.push(0,1,2,0,2,3,e,e+2,e+1,e,e+3,e+2);
 const g=new THREE.BufferGeometry().setFromPoints([]);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 return g.toNonIndexed?(()=>{const n=g.toNonIndexed();n.computeVertexNormals();return n})():g;
}

// ---------------- Stützflächen (Einrasten) ----------------
function topOf(q,F,x,z){
 if(q.t==='back'){if(z<q.z-q.l/2||z>q.z+q.l/2||Math.abs(x)>F.hw(z))return null;return F.top(z)+q.h}
 if(!CAT[q.t].sup||q.y==null)return null;
 const a=-(q.ry||0)*D2R,dx=x-q.x,dz=z-q.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);
 if(Math.abs(lx)>q.w/2||Math.abs(lz)>q.l/2)return null;
 return q.y+q.h;
}
function supportTop(H,F,x,z,excl){
 let best=(Math.abs(x)<=F.hw(z)&&Math.abs(z)<=F.L/2)?F.top(z):null;
 for(const q of H.parts){if(q.id===excl)continue;const t=topOf(q,F,x,z);if(t!=null&&(best==null||t>best))best=t}
 return best;
}
function placeY(H,F,p){
 if(p.t==='back'){p.y=r1(F.top(p.z));return}
 if(CAT[p.t].nodrop){if(p.y==null)p.y=r1(F.top(p.z));return}
 if(CAT[p.t].wall){const t=supportTop(H,F,0,p.z,p.id);p.y=Math.round(((t??F.top(p.z)+CAT[p.t].wall+.5)-CAT[p.t].wall)*100)/100;return}
 const x=(p.t==='rettungsboot')?0:p.x;
 const t=supportTop(H,F,x,p.z,p.id);if(t!=null)p.y=Math.round(t*100)/100;else if(p.y==null)p.y=F.top(p.z);
}
function riders(H,F,p){ // Teile, die auf p stehen (auch mehrstufig)
 const out=[],seen=new Set([p.id]),q0=[p];
 while(q0.length){const b=q0.shift();for(const q of H.parts){if(seen.has(q.id)||q.t==='back')continue;const wl=CAT[q.t].wall||0,t=topOf(b,F,(q.t==='rettungsboot'||wl)?0:q.x,q.z);const dd=t==null?9:t-wl-(q.y??0);if(t!=null&&(q.t==='rettungsboot'?dd>-.35&&dd<1.3:Math.abs(dd)<.35)){seen.add(q.id);out.push(q);q0.push(q)}}}
 return out;
}
function autoY(H){const F=HF(H);for(const p of H.parts)if(p.y==null)placeY(H,F,p);return H}
function mastTop(H){let m=0;for(const p of H.parts)if(p.t==='mast')m=Math.max(m,(p.y??H.fb)+p.h);return r1(m||H.fb)}
function normalize(H){
 H.v=FMT;H.parts=(H.parts||[]).filter(p=>CAT[p.t]);
 for(const p of H.parts){const d=CAT[p.t].d;for(const k in d)if(p[k]==null)p[k]=d[k];p.x=+p.x||0;p.z=+p.z||0;p.ry=+p.ry||0}
 for(const k of['len','beam','fb','dr','sheer'])H[k]=+H[k]||0;
 H.len=clamp(H.len||100,20,260);H.beam=clamp(H.beam||12,4,40);H.fb=clamp(H.fb||5,1,15);H.dr=clamp(H.dr||5,1,15);H.sheer=clamp(H.sheer,0,6);
 if(!BOWS[H.bow])H.bow='gerade';if(!STERNS[H.stern])H.stern='kreuzer';
 H.kind=KIND[H.typ]||H.kind||'m';
 return autoY(H);
}
function nextId(H){let m=0;for(const p of H.parts){const n=parseInt(String(p.id).slice(1));if(n>m)m=n}return'p'+(m+1)}

// ---------------- 3D-Bau ----------------
const MATC={};
function mats(H,hi){
 const war=H.kind==='d'||H.kind==='c'||H.kind==='k',L=c=>new THREE.MeshLambertMaterial({color:c});
 const sup=new THREE.Color(H.sc),sup2=sup.clone().multiplyScalar(.82);
 return{sup:L(sup),sup2:L(sup2),hull:L(H.hc),dark:L('#26292b'),win:L('#15191b'),mast:L(war?'#5d6569':'#5a4a3c'),boat:L('#e3e0d8'),gun:L(war?'#5b6367':'#4e5559'),hatch:L(war?'#555d61':'#3e4a40'),brass:L('#8a7048'),red:L('#c4482e'),wood:L('#8b6b47'),flag:new THREE.MeshLambertMaterial({color:'#e0b83a',side:THREE.DoubleSide}),flag2:new THREE.MeshLambertMaterial({color:'#e8e4da',side:THREE.DoubleSide}),fun:L(H.fc||H.hc),deck:new THREE.MeshLambertMaterial({color:war?'#4c5357':'#6f6658',side:THREE.DoubleSide}),raised:new THREE.MeshLambertMaterial({color:H.hc,side:THREE.DoubleSide})};
}
const L2C={};function L2(c){return L2C[c]||(L2C[c]=new THREE.MeshLambertMaterial({color:c}))}
function bx(g,w,h,l,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);o.position.set(x,y,z);g.add(o);return o}
function rod(g,a,b,r,m){const d=b.clone().sub(a),o=cy(g,r,r,d.length(),m,0,0,0,6);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
function V3(x,y,z){return new THREE.Vector3(x,y,z)}
function cy(g,ra,rb,h,m,x,y,z,seg){const o=new THREE.Mesh(new THREE.CylinderGeometry(ra,rb,h,seg||12),m);o.position.set(x,y,z);g.add(o);return o}
const BUILD={
 aufbau(p,C,g){bx(g,p.w,p.h,p.l,C.sup,0,p.h/2,0);bx(g,p.w+.25,.18,p.l+.25,C.sup2,0,p.h+.09,0);
  if(p.h>1.5)bx(g,p.w+.04,Math.min(.5,p.h*.18),p.l*.84,C.win,0,p.h*.7,0);if(p.h>4.2)bx(g,p.w+.04,.45,p.l*.84,C.win,0,p.h*.34,0)},
 bruecke(p,C,g){bx(g,p.w,p.h,p.l,C.sup,0,p.h/2,0);bx(g,p.w*.88,Math.min(.6,p.h*.3),.06,C.win,0,p.h*.66,-p.l/2-.03);bx(g,p.w+.04,Math.min(.5,p.h*.25),p.l*.6,C.win,0,p.h*.66,-p.l*.1);
  bx(g,p.w+.35,.2,p.l+.35,C.sup2,0,p.h+.1,0);if(p.nock>p.w)bx(g,p.nock,.22,1.8,C.sup2,0,p.h-.35,-p.l/2+1)},
 schornstein(p,C,g){const r=p.w/2,i=new THREE.Group();g.add(i);const a=cy(i,r*.94,r,p.h,C.fun,0,p.h/2,0,18);a.scale.z=1.3;const b=cy(i,r*.95,r*.95,p.h*.14,C.win,0,p.h*.93+.01,0,18);b.scale.z=1.31;i.rotation.x=(p.rake||0)*D2R},
 luke(p,C,g){bx(g,p.w,p.h,p.l,C.hatch,0,p.h/2,0);bx(g,p.w*.94,.1,p.l*.94,C.dark,0,p.h+.05,0)},
 mast(p,C,g){cy(g,.13,.32,p.h,C.mast,0,p.h/2,0,8);if(p.sal){bx(g,Math.min(5,p.h*.25),.2,.28,C.mast,0,p.h*.76,0);cy(g,.45,.45,.7,C.mast,0,p.h*.84,0,10)}},
 ladebaum(p,C,g){const t=(p.tilt||0)*D2R,d=new THREE.Vector3(0,Math.sin(t),-Math.cos(t)),o=cy(g,.12,.2,p.l,C.mast,0,0,0,8);o.rotation.x=t-Math.PI/2;o.position.set(0,1.3,0).addScaledVector(d,p.l/2);bx(g,.6,1.3,.6,C.mast,0,.65,0)},
 rettungsboot(p,C,g,s){const l=p.l,w=p.w||1.9,h=p.h||1.1,hb=new THREE.Mesh(new THREE.SphereGeometry(1,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2),C.boat);hb.scale.set(w/2,h,l/2);hb.position.y=h;g.add(hb);
  bx(g,w*.82,.18,l*.86,C.sup2,0,h+.1,0);for(const z of[-l*.32,l*.32]){cy(g,.09,.09,h+1.6,C.dark,-s*(w/2+.35),(h+1.6)/2-.3,z,6);bx(g,w/2+.5,.14,.14,C.dark,-s*(w/4+.15),h+1.25,z)}},
 luefter(p,C,g){const r=(p.w||.9)/2;cy(g,r,r,p.h,C.sup,0,p.h/2,0,10);const k=cy(g,r*1.5,r*1.1,r*2.2,C.sup,0,p.h+r*.5,-r*.6,12);k.rotation.x=-Math.PI/2+.35;const m=cy(g,r*1.2,r*1.2,.05,C.win,0,p.h+r*.62,-r*1.75,12);m.rotation.x=-Math.PI/2+.35},
 laufsteg(p,C,g){bx(g,p.w,.15,p.l,C.dark,0,p.h,0);const n=Math.max(2,Math.round(p.l/7));for(let i=0;i<=n;i++)cy(g,.09,.09,p.h,C.dark,0,p.h/2,-p.l/2+p.l*i/n,6);bx(g,.06,.06,p.l,C.dark,p.w/2,p.h+.9,0);bx(g,.06,.06,p.l,C.dark,-p.w/2,p.h+.9,0)},
 geschuetz(p,C,g){const s=p.l/3.2,G=C.gun,D=C.dark,B=C.brass,shield=p.sh!==0,rx=(o,a)=>{o.rotation.x=a;return o};
  cy(g,.62*s,.72*s,.22*s,G,0,.11*s,0,20);cy(g,.66*s,.66*s,.05*s,D,0,.24*s,0,20);cy(g,.26*s,.36*s,.62*s,G,0,.55*s,0,14);
  const top=new THREE.Group();top.position.y=.86*s;top.userData.k='turn';g.add(top);
  cy(top,.5*s,.5*s,.08*s,G,0,.04*s,0,18);bx(top,.62*s,.22*s,.9*s,G,0,.18*s,.1*s);
  for(const x of[-.3*s,.3*s]){bx(top,.07*s,.62*s,.7*s,G,x,.5*s,-.02*s);cy(top,.11*s,.11*s,.1*s,D,x*1.2,.62*s,0,10).rotation.z=Math.PI/2}
  const el=new THREE.Group();el.position.set(0,.62*s,0);el.rotation.x=.05;el.userData.k='elev';top.add(el);
  const L=3.5*s;rx(cy(el,.065*s,.1*s,L,D,0,0,-L/2+.1*s,14),-Math.PI/2);
  rx(cy(el,.1*s,.1*s,.16*s,D,0,0,-L+.12*s,14),-Math.PI/2);
  rx(cy(el,.17*s,.17*s,1.25*s,G,0,0,-.35*s,14),-Math.PI/2);
  rx(cy(el,.075*s,.075*s,1.1*s,G,0,.21*s,-.45*s,10),-Math.PI/2);rx(cy(el,.075*s,.075*s,1.1*s,G,0,-.2*s,-.45*s,10),-Math.PI/2);
  bx(el,.34*s,.34*s,.5*s,D,0,0,.48*s);bx(el,.08*s,.08*s,.3*s,B,.2*s,0,.5*s);
  for(const x of[-.42*s,.42*s]){const w=new THREE.Mesh(new THREE.TorusGeometry(.16*s,.025*s,6,16),B);w.position.set(x,.42*s,.2*s);w.rotation.y=Math.PI/2;top.add(w);bx(top,.12*s,.03*s,.03*s,D,x*.85,.42*s,.2*s)}
  rx(cy(el,.045*s,.045*s,.55*s,D,-.26*s,.2*s,-.05*s,8),-Math.PI/2);bx(el,.05*s,.16*s,.05*s,D,-.26*s,.1*s,-.05*s);
  if(shield){const sh=new THREE.Group();sh.position.set(0,.1*s,-.2*s);top.add(sh);
   rx(bx(sh,1.7*s,1.15*s,.05*s,G,0,.62*s,-.38*s),.22);for(const x of[-.85*s,.85*s])bx(sh,.05*s,1.05*s,1.15*s,G,x,.55*s,.15*s);
   rx(bx(sh,1.72*s,.05*s,.75*s,G,0,1.18*s,-.02*s),.08);bx(sh,1.72*s,.04*s,.1*s,D,0,.06*s,-.5*s);bx(sh,.5*s,.12*s,.06*s,D,0,.62*s,-.47*s)}
  else{for(const x of[-.5*s,.5*s]){const r=new THREE.Mesh(new THREE.TorusGeometry(.13*s,.03*s,6,12,Math.PI),D);r.position.set(x,.95*s,.55*s);r.rotation.set(Math.PI/2,0,0);top.add(r);bx(top,.04*s,.5*s,.04*s,D,x,.7*s,.55*s)}
   for(const x of[-.48*s,.48*s])bx(top,.22*s,.04*s,.18*s,D,x,.42*s,.6*s)}
 },
 flak(p,C,g){const s=p.l/1.6,G=C.gun,D=C.dark,B=C.brass,rx=(o,a)=>{o.rotation.x=a;return o};
  cy(g,.42*s,.48*s,.1*s,G,0,.05*s,0,16);
  for(let k=0;k<3;k++){const a=k*2.094+.5,l=bx(g,.07*s,.08*s,.42*s,D,Math.sin(a)*.25*s,.13*s,Math.cos(a)*.25*s);l.rotation.y=a}
  cy(g,.1*s,.15*s,.62*s,G,0,.41*s,0,12);
  const t=new THREE.Group();t.position.y=.74*s;t.userData.k='turn';g.add(t);
  cy(t,.24*s,.24*s,.07*s,D,0,0,0,16);bx(t,.38*s,.08*s,.34*s,G,0,.07*s,0);
  for(const x of[-.15*s,.15*s])bx(t,.05*s,.36*s,.22*s,G,x,.26*s,0);
  const shm=G.clone();shm.side=THREE.DoubleSide;
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.62*s,.62*s,.5*s,18,1,true,Math.PI-.85,1.7),shm);sh.position.set(0,.38*s,.3*s);t.add(sh);
  bx(t,.03*s,.12*s,.5*s,D,0,.66*s,-.24*s);
  const e=new THREE.Group();e.position.set(0,.4*s,0);e.rotation.x=.38;e.userData.k='elev';t.add(e);
  cy(e,.04*s,.04*s,.36*s,D,0,0,0,8).rotation.z=Math.PI/2;
  bx(e,.13*s,.15*s,.62*s,G,0,0,-.02*s);
  rx(cy(e,.045*s,.045*s,.42*s,D,0,-.03*s,-.48*s,10),-Math.PI/2);
  rx(cy(e,.026*s,.032*s,1.15*s,D,0,0,-.82*s,10),-Math.PI/2);
  rx(cy(e,.045*s,.04*s,.16*s,D,0,0,-1.45*s,10),-Math.PI/2);
  bx(e,.06*s,.26*s,.09*s,B,-.1*s,.16*s,-.12*s);
  const rs=new THREE.Mesh(new THREE.TorusGeometry(.08*s,.01*s,5,16),D);rs.position.set(0,.2*s,-.5*s);e.add(rs);bx(e,.015*s,.16*s,.015*s,D,0,.1*s,-.5*s);
  for(const x of[-.17*s,.17*s]){const r=new THREE.Mesh(new THREE.TorusGeometry(.09*s,.02*s,5,10,Math.PI),D);r.position.set(x,.08*s,.38*s);r.rotation.set(Math.PI/2,0,0);e.add(r);bx(e,.03*s,.03*s,.3*s,D,x,.08*s,.22*s)}
  bx(t,.14*s,.04*s,.16*s,D,.2*s,.4*s,.35*s);
 },
 turm(p,C,g){const w=p.w,l=p.l,h=p.h,tw=C.sup,low=h*.66,sh=(hw,fr,af)=>{const s=new THREE.Shape();s.moveTo(-hw,af);s.lineTo(hw,af);s.lineTo(hw,fr-hw*1.2);s.quadraticCurveTo(hw,fr,0,fr+.05);s.quadraticCurveTo(-hw,fr,-hw,fr-hw*1.2);s.closePath();return s};
  const ex=(shape,d,m,y)=>{const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:10});geo.rotateX(-Math.PI/2);geo.translate(0,y,0);const o=new THREE.Mesh(geo,m);g.add(o);return o};
  // Brückenverkleidung: ringsum geschlossen, oder (p.op) hinten offen zum Wintergarten wie beim Typ VII – dann U-förmig ohne Rückwand
  const inr=(o,hw,fr,af)=>{o.lineTo(-hw,fr-hw*1.2);o.quadraticCurveTo(-hw,fr,0,fr+.05);o.quadraticCurveTo(hw,fr,hw,fr-hw*1.2);o.lineTo(hw,af)},
   wall=(hw,fr,af,hi,fi)=>{if(!p.op){const t=sh(hw,fr,af),ho=new THREE.Path();ho.moveTo(-hi,-l/2);inr(ho,hi,fi,-l/2);ho.closePath();t.holes.push(ho);return t}
    const t=new THREE.Shape();t.moveTo(-hw,af);t.lineTo(-hi,af);inr(t,hi,fi,af);t.lineTo(hw,af);t.lineTo(hw,fr-hw*1.2);t.quadraticCurveTo(hw,fr,0,fr+.05);t.quadraticCurveTo(-hw,fr,-hw,fr-hw*1.2);t.closePath();return t};
  ex(sh(w/2,l/2,-l/2),low,tw,0);ex(wall(w*.62,l/2+.35,-l/2-.1,w*.56,l/2+.22),h-low,tw,low);
  // Kranz und Leiste innen minimal enger als die Wand (sonst gleiche Innenkante → Flackern)
  const ring=(hw,fr,af,d,m,y)=>ex(wall(hw,fr,af,w*.555,l/2+.21),d,m,y);
  ex(sh(w*.6,l/2+.3,-l/2-.08),.1,tw,low-.1);
  ring(w*.68,l/2+.48,-l/2-.14,.07,tw,h-.42);ring(w*.64,l/2+.4,-l/2-.12,.05,C.dark,h-.02);
  ex(sh(w*.55,l/2+.2,-l/2+.02),.05,C.wood,low);
  for(let z=-l/2+.25;z<l/2;z+=.28){const hw=w*.5*Math.min(1,Math.max(0,(l/2+.1-z)/(w*.5*1.3)));if(hw>.15)bx(g,hw*2,.03,.05,C.dark,0,low+.065,-z)}
  cy(g,.33,.35,.12,C.dark,0,low+.11,l*.18,16);cy(g,.12,.14,.5,C.brass,0,low+.3,-l*.28,12);cy(g,.15,.15,.08,C.win,0,low+.58,-l*.28,12);
  for(const sx of[-1,1]){for(let z=-l/2+.45;z<l/2-.9;z+=.42)bx(g,.03,.14,.24,C.dark,sx*w/2,.28,z);
   const lp=cy(g,.08,.08,.18,sx<0?C.red:L2('#3f8a4a'),sx*(w*.62+.06),low+.35,-l*.08,10);lp.rotation.z=Math.PI/2;
   for(let i=0;i<4;i++)bx(g,.03,.04,.3,C.dark,sx*(w/2+.02),.55+i*.38,l/2-.35)}
  bx(g,w*1.2,.05,.06,C.win,0,h-.25,-l/2-.32)},
 wintergarten(p,C,g){const out=(hw,l)=>{const s=new THREE.Shape();s.moveTo(-hw,-l/2);s.lineTo(hw,-l/2);s.quadraticCurveTo(hw,l/2-.2,0,l/2);s.quadraticCurveTo(-hw,l/2-.2,-hw,-l/2);return s},
   ex=(sh,d,m,y)=>{const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:10});geo.rotateX(-Math.PI/2);geo.rotateY(Math.PI);geo.translate(0,y,0);const o=new THREE.Mesh(geo,m);g.add(o);return o},
   hw=p.w/2,l=p.l,H=p.h,pw=hw*1.38,pl=l*1.06;
  ex(out(hw,l),H*.62,C.sup,0);ex(out(hw*.9,l*.92),H*.38,C.sup,H*.62-.01);
  ex(out(pw,pl),.1,C.sup,H-.1);ex(out(pw*.94,pl*.94),.03,C.dark,H);
  for(let z=-l/2+.3;z<l/2;z+=.3){const k=Math.max(0,1-Math.pow(Math.max(0,z+.2)/(pl/2),2));if(k>.05)bx(g,pw*1.85*Math.sqrt(k),.03,.05,C.wood,0,H+.04,z)}
  const pts=out(pw*.97,pl*.97).getPoints(10).slice(1).map(v=>V3(-v.x,0,v.y)),D=C.dark,dist=[0];for(let i=1;i<pts.length;i++)dist.push(dist[i-1]+pts[i].distanceTo(pts[i-1]));
  for(const y of[.38,.75,1.1])for(let i=1;i<pts.length;i++)rod(g,V3(pts[i-1].x,H+y,pts[i-1].z),V3(pts[i].x,H+y,pts[i].z),y>1?.035:.022,D);
  let last=-9;for(let i=0;i<pts.length;i++)if(dist[i]-last>.8||i===pts.length-1){last=dist[i];cy(g,.03,.03,1.1,D,pts[i].x,H+.55,pts[i].z,6)}
  for(const sx of[-1,1])for(const z of[-l*.2,l*.22])rod(g,V3(sx*pw*.92,H-.1,z),V3(sx*hw*.95,H*.55,z+.15),.035,D);
  rod(g,V3(0,H+1.1,pl/2*.97),V3(0,H+.05,pl/2*.4),.025,D);
  for(let i=0;i<3;i++)bx(g,hw*1.2,.04,.03,D,0,H*.25+i*.22,l/2*.9-.05);
 },
 sehrohr(p,C,g){const dn=p.dn||0;cy(g,.13,.22,.9+dn,C.sup,0,(.9-dn)/2,0,12);if(dn)cy(g,.27,.27,.06,C.dark,0,-dn+.03,0,14);const r=new THREE.Group();r.userData.k='rohr';g.add(r);cy(r,.09,.09,p.h,C.dark,0,.9+p.h/2,0,10);cy(r,.06,.09,.3,C.win,0,.9+p.h+.15,0,10)},
 peilrahmen(p,C,g){const dn=p.dn||0;cy(g,.04,.04,p.h+dn,C.dark,0,(p.h-dn)/2,0,6);if(dn)cy(g,.09,.11,dn,C.sup,0,-dn/2,0,10);const t=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,8,24),C.win);t.position.y=p.h+.42;t.rotation.y=Math.PI/2;g.add(t)},
 netzabweiser(p,C,g){const s=new THREE.Shape();s.moveTo(0,0);const n=7;for(let i=0;i<=n;i++){const t=i/n;s.lineTo(-t*p.l,t*p.h+.2+(i%2?.09:0))}s.lineTo(-p.l,p.h*.88);s.lineTo(0,-.12);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false});geo.rotateY(Math.PI/2);const o=new THREE.Mesh(geo,C.gun);o.position.set(-.025,0,p.l/2);g.add(o)},
 einstieg(p,C,g){cy(g,p.w/2-.03,p.w/2,.12,C.dark,0,.06,0,16)},
 poller(p,C,g){for(const z of[-.3,.3])cy(g,.08,.09,.32,C.dark,0,.16,z,8)},
 draht(p,C,g){const a=new THREE.Vector3(0,0,0),b=new THREE.Vector3(0,p.dy||0,p.l),d=b.clone().sub(a),len=d.length(),o=cy(g,.018,.018,len,C.dark,0,0,0,5);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  for(const t of[.25,.55]){const q=cy(g,.06,.06,.22,C.boat,0,0,0,8);q.position.set(0,(p.dy||0)*t,p.l*t);q.quaternion.copy(o.quaternion)}},
 uzo(p,C,g){cy(g,.16,.2,.08,C.dark,0,-1.12,0,12);cy(g,.07,.09,1.15,C.dark,0,-.55,0,10);cy(g,.1,.1,.12,C.gun,0,.08,0,12);
  const hd=new THREE.Group();hd.position.y=.24;g.add(hd);bx(hd,.38,.13,.16,C.gun,0,0,0);
  for(const x of[-.11,.11]){const t=cy(hd,.055,.05,.34,C.dark,x,.02,-.14,10);t.rotation.x=Math.PI/2;cy(hd,.06,.06,.04,C.win,x,.02,-.31,10).rotation.x=Math.PI/2}
  for(const x of[-.11,.11]){const e=cy(hd,.04,.045,.1,C.dark,x,.02,.12,8);e.rotation.x=Math.PI/2}},
 antenne(p,C,g){const dn=p.dn||0;cy(g,.11,.14,.35+dn,C.sup,0,(.35-dn)/2,0,10);cy(g,.045,.05,p.h,C.dark,0,.35+p.h/2,0,8);for(const y of[.4,.75])cy(g,.07,.07,.05,C.dark,0,.35+p.h*y,0,8);cy(g,.06,.03,.16,C.boat,0,.43+p.h,0,8)},
 wimpel(p,C,g){cy(g,.03,.035,p.h,C.dark,0,p.h/2,0,6);const a=V3(0,p.h,0),b=V3(0,p.h*.25,p.l);rod(g,a,b,.008,C.dark);
  const n=Math.max(3,Math.round(p.l/.42)),tri=new THREE.Shape();tri.moveTo(-.11,0);tri.lineTo(.11,0);tri.lineTo(0,-.42);tri.closePath();const tg=new THREE.ShapeGeometry(tri);
  for(let i=1;i<=n;i++){const t=i/(n+1),m=new THREE.Mesh(tg,i%2?C.flag:C.flag2);m.position.lerpVectors(a,b,t);m.rotation.y=Math.PI/2;m.rotation.order='YXZ';m.rotation.x=.12;g.add(m)}},
 rettungsring(p,C,g,s){const w=new THREE.Group();w.rotation.y=Math.PI/2;w.position.x=s*.06;g.add(w);
  const r=new THREE.Mesh(new THREE.TorusGeometry(.27,.075,8,22,Math.PI*1.72),C.red);r.rotation.z=-Math.PI*.36;w.add(r);bx(g,.05,.08,.12,C.dark,s*.02,.3,0)},
 reling(p,C,g,s){const L=p.l,H=p.h,n=Math.max(2,Math.round(L/1.3)),D=C.dark;
  for(let i=0;i<=n;i++){const z=-L/2+i*L/n;cy(g,.025,.03,H,D,0,H/2,z,6);cy(g,.06,.07,.03,D,0,.015,z,8)}
  for(const y of[H*.5,H])rod(g,V3(0,y,-L/2),V3(0,y,L/2),y===H?.03:.022,D);
  for(const z of[-L/2,L/2]){const d=z<0?1:-1;rod(g,V3(0,H*.92,z),V3(0,0,z+d*Math.min(1.1,L*.3)),.025,D)}
  rod(g,V3(0,H,0),V3(-s*.45,0,0),.022,D)},
 tiefenruder(p,C,g,s){bx(g,p.w,.09,p.l,C.dark,0,0,0).rotation.z=s*.05},
 ruder(p,C,g){bx(g,.1,p.h,p.l,C.dark,0,p.h/2,0)},
 schraube(p,C,g){const r=p.w/2,w=cy(g,.08,.08,p.l,C.gun,0,0,-p.l/2,8);w.rotation.x=Math.PI/2;const pr=new THREE.Group();pr.userData.k='prop';g.add(pr);for(let k=0;k<3;k++){const bl=new THREE.Mesh(new THREE.BoxGeometry(r*.6,r*1.25,.06),C.brass);bl.position.set(Math.sin(k*2.094)*r*.65,Math.cos(k*2.094)*r*.65,0);bl.rotation.set(0,.5,-k*2.094);pr.add(bl)}const hb=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),C.brass);pr.add(hb)},
 wabo(p,C,g){const w=p.w||1.8;bx(g,w,.15,p.l,C.dark,0,.7,0);for(const x of[-w/2,w/2])bx(g,.12,.7,p.l,C.dark,x,.35,0);const n=Math.max(2,Math.floor(p.l/.75));for(let i=0;i<n;i++){const d=cy(g,.32,.32,w*.82,C.gun,0,1.1,-p.l/2+.4+i*(p.l-.8)/Math.max(1,n-1),10);d.rotation.z=Math.PI/2}}
};
// Sehrohr, Antenne und Peilrahmen oben auf dem Turm: Sockel bis hinunter auf den Brückenboden führen
// Turm: schließt hinten ein Wintergarten an, bleibt die Brücke nach achtern offen (p.op)
function turmOpen(p,H){if(p.t!=='turm')return p;const zA=p.z+p.l/2;return H.parts.some(q=>q.t==='wintergarten'&&q.z>p.z&&q.z-q.l*.53<zA+.3)?{...p,op:1}:p}
function floorDrop(p,H){if(!/^(sehrohr|antenne|peilrahmen)$/.test(p.t))return p;const tu=H.parts.find(q=>q.t==='turm'&&Math.abs(p.z-q.z)<=q.l/2+.2&&Math.abs(p.y-(q.y+q.h))<.25);return tu?{...p,dn:+(p.y-(tu.y+tu.h*.66)).toFixed(2)}:p}
function buildPart(p,H,F,C){
 const root=new THREE.Group();root.userData.pid=p.id;
 if(p.t==='back'){const m=new THREE.Mesh(raisedGeom(F,p.z-p.l/2,p.z+p.l/2,p.h),C.raised);root.add(m);const d=new THREE.Mesh(deckGeom({...F,hw:z=>F.hw(z),top:z=>F.top(z)+p.h},Math.max(p.z-p.l/2,-F.L/2),Math.min(p.z+p.l/2,F.L/2),.03,.96),C.deck);root.add(d);return root}
 const pp=turmOpen(floorDrop(p,H),H),one=s=>{const g=new THREE.Group();BUILD[p.t](pp,C,g,s);g.rotation.y=-(p.ry||0)*D2R;return g};
 if(CAT[p.t].sym&&p.sym){const ax=Math.abs(p.x);const a=one(1);a.position.x=ax;const b=one(-1);b.position.x=-ax;root.add(a,b);root.position.set(0,p.y,p.z)}
 else{root.add(one(Math.sign(p.x)||1));root.position.set(p.x,p.y,p.z)}
 return root;
}
function buildShip(H,opt={}){
 const F=HF(H),C=mats(H),g=new THREE.Group(),parts=new THREE.Group();
 const hg=F.sub?subHullGeom(H,F):hullGeom(H,F),war=H.kind==='d'||H.kind==='c'||H.kind==='k'||!!F.sub,V=THREE.Vector3,PL=(n,c)=>new THREE.Plane(new V(0,n,0),c);
 for(const[c,cl]of F.sub?[[H.hc,[PL(1,-.25)]],['#5d6467',[PL(1,.1),PL(-1,.25)]],['#4a5154',[PL(-1,-.1)]]]:[[H.hc,[PL(1,-.45)]],['#1c1e1f',[PL(1,.15),PL(-1,.45)]],[war?'#3b3f41':'#6e2a22',[PL(-1,-.15)]]]){const m=new THREE.Mesh(hg,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide,clippingPlanes:cl}));m.userData.hull=1;g.add(m)}
 const deck=new THREE.Mesh(F.sub?deckGeom(F,-F.L/2+.035*F.L,F.L/2-.035*F.L,.03,1):deckGeom(F,-F.L/2,F.L/2,.02,.995),F.sub?new THREE.MeshLambertMaterial({color:'#5e554b',side:THREE.DoubleSide}):C.deck);deck.userData.hull=1;g.add(deck);
 for(const p of H.parts)parts.add(buildPart(p,H,F,C));
 g.add(parts);g.userData={parts,F,C};return g;
}
function disposeTree(o){o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x.dispose())}})}
// Standpunkte am eigenen Boot (für die App): Augenpunkte [x,y,z] je Position, Geschütze, begehbare Deckfläche.
// Für die VIIC-Vorlage ergeben sich genau die Werte der App 0.42 (BPOS).
function stands(H0){const H=autoY(normalize(clone(H0))),F=HF(H),f=t=>H.parts.find(p=>p.t===t),tu=f('turm'),wg=f('wintergarten'),gun=f('geschuetz'),fl=f('flak'),L=H.len,deck=(x,z)=>[x,r2(F.top(z)+2.75),r2(z)];
 return{bruecke:tu?[0,r2(tu.y+tu.h+.8),r2(tu.z-tu.l*.24)]:deck(0,0),wg:wg?[.78,r2(wg.y+wg.h+1.9),r2(wg.z+wg.l*.4)]:null,bug:deck(.95,-L*.26),heck:deck(.95,L*.27),
  gun:gun?{x:gun.x,y:gun.y,z:gun.z,l:gun.l}:null,flak:fl?{x:fl.x,y:fl.y,z:fl.z,l:fl.l}:null,deckTop:z=>F.top(z),deckHalfWidth:z=>F.hw(z)}}
function r2(v){return Math.round(v*100)/100}
// Spieldaten, die die App aus einem Profil braucht (auch für neue Schiffstypen ohne App-Update)
function info(H0){const H=normalize(clone(H0));return{id:H.id,name:H.name,typ:H.typ,kind:H.kind,brt:H.brt||0,len:H.len,beam:H.beam,fb:H.fb,dr:H.dr,mast:mastTop(autoY(H))||H.mast||0,status:H.status}}
const api=1,bau='0.8.3';
window.WerftBau={api,bau,stands,info,D2R,clamp,sm3,lerp,r1,de,esc,clone,FMT,DIM,CAT,forKind,ICON,TYPES,KIND,BOWS,STERNS,HCOL,SCOL,P,mk,TPL,TYPE_ORDER,subProf,HFu,HF,hexRGB,hullGeom,subHullGeom,deckGeom,raisedGeom,topOf,supportTop,placeY,riders,autoY,mastTop,normalize,nextId,MATC,mats,L2C,bx,rod,V3,cy,BUILD,buildPart,buildShip,disposeTree,L2};
})();
