// Device artwork: one two-tints drawing per device on a 48 grid.
// Shared by the contact sheet (build.py inlines it into dist/index.html) and proposals/device-cards.html.
// A page that loads this defines glyph(name, x, y, size, cls, variant): a pictogram placed inside a drawing.
// Each device: name, primary entity's domain (its colour), main trait, how it is detected, its primary entity [pictogram, name] and other entities.
const DEVICE_CSS = `
/* ---------- artwork: two tints ----------
   Drawn on a 48 grid, always on a --panel background. Every shape is a body part unless it has a class:
   acc    the main trait: solid, empties when off
   mark   drawn on the accent, in the background colour (ln = open line, thin = no outline)
   light  status lights and pictogram traits: solid, no outline
   ln     open line (cord, bumper)
   detail only at 72px and up (da = sits on the accent, ln = open line) */
.art{--state:var(--ink);--l-line:var(--state);--l-fill:color-mix(in srgb,var(--state) 22%,var(--panel));--l-acc:var(--state);--l-mark:var(--panel);--l-light:var(--state);flex:none;display:block;overflow:visible}
.art :where(rect,circle,path,polygon){fill:var(--l-fill);stroke:var(--l-line);stroke-width:2px;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.art .ln{fill:none}
.art .acc{fill:var(--l-acc)}
.art .acc.flush{stroke:none}
.art .light{fill:var(--l-light);stroke:none}
.art .slat{fill:var(--l-line);stroke:none}
.art .mark{fill:var(--l-mark);stroke:var(--l-mark);stroke-width:1.5px;vector-effect:none}
.art .mark.thin{stroke:none}
.art .mark.ln{fill:none;stroke-width:2px;vector-effect:non-scaling-stroke}
.art text{fill:var(--l-mark);font:600 9px system-ui;text-anchor:middle}
.art .detail{display:none}
.art.big .detail{display:inline;fill:var(--l-line);stroke:none}
.art.big .detail.ln{fill:none;stroke:var(--l-line);stroke-width:1px}
.art.big .detail.da{fill:var(--l-mark)}
.art.big .detail.da.ln{fill:none;stroke:var(--l-mark)}
/* Off: art() passes the lighter grey as --state; the accent empties. Unavailable: the off drawing at 40%. */
.art.off{--l-acc:var(--panel);--l-mark:var(--l-line);--l-light:var(--l-line)}
.art.unavail{opacity:.4}
@keyframes spin{to{transform:rotate(360deg)}}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${DEVICE_CSS}</style>`);

const spin = (cx, cy, g) => `<g class="spin" style="transform-origin:${cx}px ${cy}px">${g}</g>`;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// A device takes the colour of its primary entity's domain, so every light is amber and every media player blue:
// the colour says what the device's main entity is, not which device it is. Domains (with a device class where
// it changes the colour) without a colour in Home Assistant yet are placeholders.
const DOMAIN = { light:'#ffb020', switch:'#f0a020', fan:'#12a5bd', climate:'#ff7a1a', cover:'#926bc7', lock:'#43a047',
  media_player:'#3d7be0', vacuum:'#1e9e8e', camera:'#546fd6', 'binary_sensor.motion':'#7e57c2', 'binary_sensor.smoke':'#e53935',
  'event.doorbell':'#7e57c2', 'sensor.co2':'#43a047', 'sensor.energy':'#f0a020', 'sensor.program':'#0b97d6', hub:'#2e9f6b' };
const tone = k => DOMAIN[DEVICES[k].domain];
// Off is a light grey: the text colour mixed into the panel, so it follows the theme.
const OFF = 'color-mix(in srgb,var(--ink) 40%,var(--panel))';
// Each drawing lists its shapes back to front on a 48 grid. Classes are explained in the stylesheet.
const DEVICES = {
  fan: { name:'Fan', domain:'fan', trait:'Blades', rule:'one fan entity', main:['fan','Fan'], ents:[['fan-speed-2','Speed'],['arrow-oscillating','Oscillation'],['thermometer','Temperature'],['air-filter','Filter']], draw: st =>
      `<rect x="22" y="33" width="4" height="9" rx="1"/><rect x="13" y="40" width="22" height="4" rx="2"/>`
    + `<circle cx="24" cy="19" r="16"/>`
    // The blades are the fan pictogram: filled when on, stroked when off.
    + spin(24, 19, glyph('fan', 10, 5, 28, 'light', st.off ? 1 : 0)) },
  air: { name:'Air quality monitor', domain:'sensor.co2', trait:'Display', rule:'CO₂ + temperature + humidity sensors', main:['molecule-co2','CO₂'], ents:[['thermometer','Temperature'],['water-percent','Humidity'],['blur','PM2.5'],['battery-80','Battery']], draw: () =>
      `<rect x="11" y="3" width="26" height="41" rx="7"/>`
    + `<rect class="acc" x="15" y="21" width="18" height="17" rx="3"/>` + glyph('molecule-co2', 18, 22.5, 12)
    + `<rect class="detail da" x="18" y="34.5" width="12" height="1.5" rx=".75" opacity=".3"/><rect class="detail da" x="18" y="34.5" width="4" height="1.5" rx=".75"/>`
    + `<rect class="light" x="19" y="40" width="10" height="1.5" rx=".75"/>` },
  thermostat: { name:'Thermostat', domain:'climate', trait:'Dial', rule:'one climate entity, wall mounted', main:['thermostat','Climate'], ents:[['thermometer','Temperature'],['water-percent','Humidity'],['fire','Heating']], draw: st =>
      `<circle cx="24" cy="24" r="20"/><circle class="acc flush" cx="24" cy="24" r="16"/>`
    + `<path class="detail da ln" d="M14.81 33.19A13 13 0 1 1 33.19 33.19" stroke-opacity=".3"/>`
    + `<path class="mark ln" d="M14.81 33.19A13 13 0 1 1 33.19 33.19" pathLength="100" stroke-dasharray="${st.f ?? 62} 100"/>`
    + glyph('fire', 20, 13, 8) + `<text class="detail da" x="24" y="31">${st.t ?? 21}°</text>` },  // st.t: the target, st.f: how far round the arc it is, 0 to 100
  plug: { name:'Smart plug', domain:'switch', trait:'Socket', rule:'switch + power + energy sensors', main:['power-plug','Switch'], ents:[['flash','Power'],['lightning-bolt','Energy'],['current-ac','Current']], draw: () =>
      `<rect x="6" y="6" width="36" height="36" rx="10"/><circle class="acc" cx="24" cy="24" r="11.5"/>`
    + `<circle class="mark" cx="19.5" cy="24" r="2"/><circle class="mark" cx="28.5" cy="24" r="2"/>`
    + `<rect class="detail da" x="22" y="13.2" width="4" height="1.8" rx=".9"/><rect class="detail da" x="22" y="33" width="4" height="1.8" rx=".9"/>`
    + `<circle class="light" cx="36" cy="12" r="1.5"/>` },
  blind: { name:'Window blind', domain:'cover', trait:'Slats', rule:'one cover entity, device class blind', main:['blinds-horizontal','Cover'], ents:[['battery-80','Battery']], draw: st => {
      // st.pos: how far it is open, 0 to 100, as the more info dialog drags it; otherwise open when on
      const p = (st.pos ?? (st.off ? 0 : 100)) / 100, n = Math.round(11 - 6 * p), step = 2.85 - .65 * p, yb = 10 + n * step + .4;
      return `<rect x="5" y="5" width="38" height="39" rx="3"/>`
        + each(n, i => `<rect class="slat" x="9" y="${10 + i * step}" width="30" height="${2.2 - p}" rx=".6"/>`)
        + `<path class="detail ln" d="M15 9V${yb}M33 9V${yb}"/><rect class="light" x="8" y="${yb}" width="32" height="2.4" rx="1.2"/>`
        + `<rect x="6" y="6" width="36" height="4" rx="2"/>`;
    } },
  lock: { name:'Smart lock', domain:'lock', trait:'Thumb turn', rule:'one lock entity + battery', main:['lock','Lock'], ents:[['door-closed','Door'],['battery-80','Battery'],['alert-circle','Jammed']], draw: () =>
      `<rect x="14" y="3" width="20" height="42" rx="5"/><rect class="light" x="21" y="6" width="6" height="1.2" rx=".6"/>`
    + `<rect x="23" y="33.2" width="18" height="3.6" rx="1.8"/><circle class="acc" cx="24" cy="35" r="5"/>` },
  bulb: { name:'Smart bulb', domain:'light', trait:'Glass', rule:'one light entity', main:['lightbulb','Light'], ents:[['palette','Colour'],['wifi-strength-3','Signal']], draw: () =>
      `<path class="acc" d="M24 5A13 13 0 0 1 31 29L30 33H18L17 29A13 13 0 0 1 24 5Z"/><rect x="17" y="32" width="14" height="4" rx="1.5"/>`
    + `<rect class="detail" x="19" y="37" width="10" height="2.5" rx="1.25"/><rect class="detail" x="21" y="41" width="6" height="2.5" rx="1.25"/>` },
  lamp: { name:'Floor lamp', domain:'light', trait:'Shade', rule:'one light entity, floor lamp', main:['lightbulb','Light'], ents:[['flash','Power']], draw: () =>
      `<rect x="15" y="40" width="18" height="4" rx="2"/><rect x="22.75" y="19" width="2.5" height="22" rx="1"/>`
    + `<path class="detail ln" d="M31 19.5V26"/><circle class="detail" cx="31" cy="27" r="1"/>`
    + `<polygon class="acc" points="16,5 32,5 37.5,19.5 10.5,19.5"/>` },
  pendant: { name:'Pendant light', domain:'light', trait:'Bulb', rule:'one light entity, ceiling', main:['lightbulb','Light'], ents:[], draw: () =>
      `<path class="ln" d="M24 4V11"/><rect x="19" y="2" width="10" height="3" rx="1.5"/>`
    + `<circle class="acc" cx="24" cy="33" r="6"/><rect x="21" y="10" width="6" height="4" rx="1"/>`
    + `<polygon points="20,14 28,14 40,31 8,31"/>` },
  motion: { name:'Motion sensor', domain:'binary_sensor.motion', trait:'Lens', rule:'binary sensor, device class motion', main:['motion-sensor','Motion'], ents:[['brightness-6','Illuminance'],['battery-80','Battery']], draw: () =>
      `<rect x="11" y="24" width="26" height="16" rx="5"/><rect x="18" y="39" width="12" height="5" rx="1.5"/>`
    + `<circle class="light" cx="24" cy="34" r="1.3"/><path class="acc" d="M12 26A12 12 0 0 1 36 26Z"/>`
    + `<path class="detail da ln" d="M16 26A8 8 0 0 1 32 26M20 26A4 4 0 0 1 28 26M24 14V26"/>` },
  speaker: { name:'Smart speaker', domain:'media_player', trait:'Driver', rule:'media player, device class speaker', main:['speaker','Media player'], ents:[['volume-high','Volume']], draw: () =>
      `<rect x="12" y="5" width="24" height="39" rx="8"/><rect class="light" x="18" y="10" width="12" height="1.5" rx=".75"/>`
    + `<circle class="detail" cx="24" cy="17" r="1.8"/><circle class="acc" cx="24" cy="30" r="7"/><circle class="detail da" cx="24" cy="30" r="2.2"/>` },
  vacuum: { name:'Robot vacuum', domain:'vacuum', trait:'Turret', rule:'one vacuum entity', main:['robot-vacuum','Vacuum'], ents:[['battery-80','Battery'],['water','Mop intensity']], draw: () =>
      // The side brush sits under the body at the front left: only its bristle tips show past the edge, and it spins while it cleans.
      spin(11, 14, `<path class="ln" d="M11 14V4M11 14L19.66 19M11 14L2.34 19"/>`)
    + `<circle cx="24" cy="24" r="20"/><path class="ln" d="M6.62 17.67A18.5 18.5 0 0 1 41.38 17.67"/>`
    + `<path class="detail ln" d="M11 32H37"/><circle class="acc" cx="24" cy="15" r="4.5"/>` },
  camera: { name:'Security camera', domain:'camera', trait:'Lens', rule:'camera entity', main:['cctv','Camera'], ents:[['motion-sensor','Motion'],['account','Person'],['record-rec','Recording']], draw: () =>
      `<path class="ln" d="M30 27V36H40"/><rect x="38" y="30" width="5" height="12" rx="1.5"/>`
    + `<rect x="9" y="11" width="31" height="16" rx="6"/><path class="detail ln" d="M14 15H36"/>`
    + `<circle class="light" cx="34" cy="22" r="1.3"/><rect class="acc" x="5" y="10" width="9" height="18" rx="3"/>` },
  doorbell: { name:'Video doorbell', domain:'event.doorbell', trait:'Button', rule:'event entity, device class doorbell', main:['doorbell','Doorbell'], ents:[['doorbell-video','Camera'],['motion-sensor','Motion'],['battery-80','Battery']], draw: () =>
      `<rect x="15" y="3" width="18" height="42" rx="9"/><circle cx="24" cy="14" r="5.5"/><circle class="light" cx="24" cy="14" r="2"/>`
    + `<circle class="acc" cx="24" cy="32" r="6.5"/>` + glyph('bell', 19.5, 27.5, 9) },
  smoke: { name:'Smoke alarm', domain:'binary_sensor.smoke', trait:'Vents', rule:'binary sensor, device class smoke', main:['smoke-detector','Smoke'], ents:[['thermometer','Temperature'],['battery-80','Battery'],['alert-circle','Fault']], draw: () =>
      `<rect x="7" y="5" width="34" height="5" rx="2"/><path d="M9 10H39V28A8 8 0 0 1 31 36H17A8 8 0 0 1 9 28Z"/>`
    + `<rect class="acc flush" x="10.25" y="15" width="27.5" height="8" rx="1"/>`
    + each(6, i => `<rect class="mark thin" x="${13.6 + i * 4}" y="17" width="1.6" height="4" rx=".8"/>`)
    + `<circle class="light" cx="24" cy="29.5" r="1.4"/>` },
  tv: { name:'TV', domain:'media_player', trait:'Screen', rule:'media player, device class tv', main:['television','Media player'], ents:[['volume-high','Volume'],['remote-tv','Remote']], draw: st =>
      `<rect x="21" y="34" width="6" height="5" rx="1"/><rect x="14" y="38" width="20" height="4" rx="2"/>`
    + `<rect x="3" y="7" width="42" height="28" rx="4"/><rect class="acc flush" x="6.25" y="10.25" width="35.5" height="21.5" rx="1.5"/>`
    + (st.off ? '' : glyph('play', 18, 15, 12)) + `<circle class="detail" cx="24" cy="33.2" r=".7"/>` },
  washer: { name:'Washing machine', domain:'sensor.program', trait:'Door', rule:'program + time left sensors', main:['washing-machine','Program'], ents:[['timer-sand','Time left'],['lock','Door lock'],['flash','Power']], draw: () =>
      `<rect x="8" y="3" width="32" height="42" rx="5"/><path class="ln" d="M8 12H40"/>`
    + `<rect class="light" x="12" y="6.5" width="10" height="2.5" rx="1.25"/>`
    + `<circle class="acc" cx="24" cy="28" r="11"/><circle class="mark ln" cx="24" cy="28" r="6.5"/>` },
  purifier: { name:'Air purifier', domain:'fan', trait:'Fan', rule:'fan entity + PM2.5 sensor', main:['air-purifier','Fan'], ents:[['blur','PM2.5'],['air-filter','Filter'],['fan-speed-2','Speed']], draw: st =>
      `<rect x="11" y="3" width="26" height="42" rx="7"/>`
    + `<rect class="light" x="19" y="9" width="10" height="1.5" rx=".75"/>`
    + `<circle class="acc" cx="24" cy="29" r="10"/>` + spin(24, 29, glyph('fan', 15, 20, 18, 'mark thin', st.off ? 1 : 0)) },
  meter: { name:'Energy meter', domain:'sensor.energy', trait:'Bolt', rule:'energy + power sensors, no switch', main:['lightning-bolt','Energy'], ents:[['flash','Power'],['current-ac','Current'],['sine-wave','Voltage']], noOff:true, draw: () =>
      `<rect x="13" y="36" width="5" height="8" rx="1.5"/><rect x="30" y="36" width="5" height="8" rx="1.5"/>`
    + `<circle cx="24" cy="21" r="18"/><rect class="detail ln" x="18" y="30.5" width="12" height="3.5" rx="1"/>`
    + glyph('lightning-bolt', 14, 8, 20, 'acc') },
  hub: { name:'Hub', domain:'hub', trait:'Radio', rule:'parent of other devices (via_device)', main:['hub','Hub'], ents:[['zigbee','Zigbee'],['wifi','Network'],['update','Firmware']], noOff:true, draw: () =>
      `<path class="ln" d="M36 22V9"/><circle class="light" cx="36" cy="8" r="2"/>`
    + `<rect x="4" y="22" width="40" height="18" rx="6"/><rect x="9" y="39" width="6" height="3" rx="1"/><rect x="33" y="39" width="6" height="3" rx="1"/>`
    + `<circle class="acc" cx="15" cy="31" r="6"/>` + glyph('hub', 10.5, 26.5, 9) },
};

const art = (k, size = 48, st = {}) => `<svg class="art${st.off ? ' off' : ''}${size >= 72 ? ' big' : ''}${st.unavail ? ' unavail' : ''}" width="${size}" height="${size}" viewBox="0 0 48 48" style="--state:${st.off ? OFF : tone(k)}" aria-hidden="true">${DEVICES[k].draw(st)}</svg>`;
