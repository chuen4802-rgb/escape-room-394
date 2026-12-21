// The vault, drawn as one hand-built SVG frame. State changes (locks, drawer,
// clock compartment, open door) re-render the relevant details in place.
const BOOK_COLORS = ['#7a2e2e', '#2e4a7a', '#2e6b4f', '#6b4a8a', '#8a5f1d', '#54423a', '#31556b', '#7a4a2e'];

function shelfBooks(x, y, n, seed) {
  let s = '', cx = x;
  for (let i = 0; i < n; i++) {
    const w = 15 + ((seed * (i + 3)) % 9);
    const h = 52 + ((seed * (i + 5)) % 16);
    const c = BOOK_COLORS[(seed + i * 3) % BOOK_COLORS.length];
    const gilt = (seed + i) % 6 === 0;
    s += `<rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="#00000066"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="${gilt ? '#ffdf8e' : '#ffffff33'}"/>` +
      `<rect x="${cx + 2}" y="${y - 11}" width="${w - 4}" height="3" fill="${gilt ? '#ffdf8e' : '#ffffff33'}"/>`;
    cx += w + 3;
  }
  return s;
}

function stars(n, x0, y0, w, h, seed) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((seed * (i + 7) * 37) % w);
    const y = y0 + ((seed * (i + 3) * 53) % h);
    const r = 1 + ((i * seed) % 3) * 0.7;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7d6" opacity="${0.45 + (i % 5) * 0.12}"/>`;
  }
  return s;
}

function lockBadge(cx, cy, open, glyph, label) {
  const ring = open ? '#7ac74f' : '#c9a961';
  const face = open ? '#274d1a' : '#2a1c0c';
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="27" fill="${face}" stroke="${ring}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="20" fill="none" stroke="${ring}66" stroke-width="1.5"/>
    <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="23" fill="${open ? '#b6f09a' : '#ffdf8e'}">${open ? '✓' : glyph}</text>
    <text x="${cx}" y="${cy + 46}" text-anchor="middle" font-size="12.5" letter-spacing="1.5" fill="#e8d9b0">${label}</text>
  </g>`;
}

export function renderRoom(st) {
  const doorLight = st.doorOpen
    ? `<rect x="972" y="66" width="216" height="492" fill="url(#dawn)"/>
       ${stars(14, 985, 80, 190, 200, 7)}
       <circle cx="1080" cy="470" r="120" fill="#fff3c455"/>
       <g transform="translate(1188 66) skewY(4)"><rect x="0" y="0" width="34" height="492" fill="#3a2410" stroke="#170f06" stroke-width="3"/></g>`
    : `<rect x="972" y="66" width="216" height="492" fill="url(#doorwood)" stroke="#170f06" stroke-width="4"/>
       ${[1006, 1052, 1098, 1144].map(x => `<line x1="${x}" y1="76" x2="${x}" y2="548" stroke="#00000055" stroke-width="3"/>`).join('')}
       <rect x="972" y="150" width="216" height="16" fill="#1c1c22"/><rect x="972" y="330" width="216" height="16" fill="#1c1c22"/><rect x="972" y="492" width="216" height="16" fill="#1c1c22"/>
       ${[992, 1030, 1068, 1106, 1144, 1172].map(x => [158, 338, 500].map(y => `<circle cx="${x}" cy="${y}" r="4.5" fill="#8a8a96"/>`).join('')).join('')}
       <rect x="972" y="550" width="216" height="8" fill="#ffd97a" opacity="0.75">
         <animate attributeName="opacity" values="0.45;0.85;0.45" dur="3.2s" repeatCount="indefinite"/></rect>`;
  const gearSlot = st.gearIn
    ? `<g transform="translate(1080 262)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>
       ${Array.from({ length: 8 }, (_, i) => `<rect x="-7" y="-34" width="14" height="16" rx="3" fill="#c9a961" transform="rotate(${i * 45})"/>`).join('')}
       <circle r="25" fill="#a8823c" stroke="#5f4514" stroke-width="3"/><circle r="9" fill="#2a1c0c"/></g></g>`
    : `<circle cx="1080" cy="262" r="27" fill="#241708" stroke="#e8b64c" stroke-width="3.5" stroke-dasharray="7 5"/>
       <text x="1080" y="273" text-anchor="middle" font-size="26" fill="#e8b64c">⚙</text>`;
  const symDials = st.symbols.map((g, i) =>
    `<g><rect x="${1018 + i * 34}" y="392" width="30" height="38" rx="6" fill="#1d140d" stroke="${st.locks[2] ? '#7ac74f' : '#c9a961'}" stroke-width="2"/>
     <text x="${1033 + i * 34}" y="419" text-anchor="middle" font-size="20" fill="#ffdf8e">${g}</text></g>`).join('');

  return `<svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Moonlit clockmaker vault">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f4d"/><stop offset=".62" stop-color="#2b2138"/><stop offset="1" stop-color="#1d1628"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3319"/><stop offset="1" stop-color="#241708"/></linearGradient>
    <linearGradient id="doorwood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a1a"/><stop offset=".5" stop-color="#6f4720"/><stop offset="1" stop-color="#472c12"/></linearGradient>
    <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#ffb86b"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1638"/><stop offset="1" stop-color="#27406e"/></linearGradient>
    <radialGradient id="lampglow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".85"/><stop offset=".45" stop-color="#ffb84c" stop-opacity=".32"/><stop offset="1" stop-color="#ffb84c" stop-opacity="0"/></radialGradient>
    <radialGradient id="vig" cx=".5" cy=".45" r=".85"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".52"/></radialGradient>
    <pattern id="damask" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M28 8 L38 28 L28 48 L18 28 Z" fill="none" stroke="#ffffff10" stroke-width="2"/><circle cx="28" cy="28" r="3" fill="#ffffff0d"/>
    </pattern>
  </defs>

  <rect width="1280" height="472" fill="url(#wall)"/><rect width="1280" height="472" fill="url(#damask)"/>
  <rect y="404" width="1280" height="68" fill="#241a30"/><rect y="400" width="1280" height="7" fill="#57401f"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${18 + i * 106}" y="416" width="82" height="44" fill="none" stroke="#ffffff14" stroke-width="2"/>`).join('')}
  <polygon points="0,472 1280,472 1280,620 0,620" fill="url(#floor)"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="${-160 + i * 190}" y1="620" x2="${90 + i * 140}" y2="472" stroke="#00000066" stroke-width="3"/>`).join('')}
  ${[492, 522, 556, 592].map(y => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="#00000044" stroke-width="2.5"/>`).join('')}

  <!-- moonlit window -->
  <g>
    <path d="M74 356 L74 128 Q74 52 168 52 Q262 52 262 128 L262 356 Z" fill="url(#night)" stroke="#57401f" stroke-width="10"/>
    ${stars(46, 88, 66, 160, 250, 11)}
    <circle cx="205" cy="118" r="34" fill="#fdf3d8"/><circle cx="192" cy="108" r="30" fill="#16224a" opacity=".28"/>
    <circle cx="205" cy="118" r="52" fill="#fdf3d822"/>
    <path d="M84 356 L120 268 L158 356 Z M150 356 L196 244 L242 356 Z" fill="#0a1026"/>
    <line x1="168" y1="56" x2="168" y2="356" stroke="#57401f" stroke-width="7"/>
    <line x1="76" y1="196" x2="260" y2="196" stroke="#57401f" stroke-width="7"/>
    <path d="M62 44 Q96 180 74 368 L44 368 Q36 180 44 44 Z" fill="#5a2436"/>
    <path d="M274 44 Q240 180 262 368 L292 368 Q300 180 292 44 Z" fill="#5a2436"/>
    <rect x="38" y="34" width="260" height="12" rx="6" fill="#8a6a35"/>
    <polygon points="96,356 252,356 520,560 300,592" fill="#bcd3ff" opacity="0.10"/>
    <rect x="58" y="356" width="220" height="14" rx="4" fill="#4a3319"/>
    <g><rect x="112" y="322" width="34" height="34" rx="4" fill="#7a3b2e"/><path d="M129 324 Q104 292 96 306 Q118 300 126 318 Q130 288 146 296 Q140 316 133 320 Q152 300 162 312 Q142 322 132 324" fill="#2e6b4f"/></g>
  </g>

  <!-- bookshelf -->
  <g>
    <rect x="312" y="84" width="212" height="356" rx="6" fill="#33200f" stroke="#170f06" stroke-width="4"/>
    <rect x="324" y="96" width="188" height="332" fill="#1d1208"/>
    ${[176, 262, 348, 428].map(y => `<rect x="324" y="${y}" width="188" height="10" fill="#4a3319"/>`).join('')}
    ${shelfBooks(330, 176, 9, 3)}${shelfBooks(330, 262, 9, 5)}${shelfBooks(330, 348, 8, 8)}
    <g><circle cx="472" cy="398" r="24" fill="#31556b" stroke="#c9a961" stroke-width="3"/>
       <path d="M454 388 Q472 376 490 388 Q484 408 464 410 Q450 400 454 388" fill="#2e6b4f"/>
       <path d="M448 424 L496 424 L486 428 L458 428Z" fill="#8a6a35"/></g>
    ${shelfBooks(330, 428, 5, 13)}
    <rect x="312" y="74" width="212" height="16" rx="5" fill="#4a3319"/>
    <circle cx="418" cy="66" r="13" fill="#c9a961"/><text x="418" y="72" text-anchor="middle" font-size="15" fill="#33200f">☾</text>
  </g>

  <!-- painting: the bell tower at dusk -->
  <g>
    <rect x="556" y="76" width="206" height="172" fill="#8a6a35" stroke="#4a3319" stroke-width="5"/>
    <rect x="568" y="88" width="182" height="148" fill="url(#night)"/>
    ${stars(26, 576, 94, 164, 80, 17)}
    <circle cx="706" cy="116" r="17" fill="#fdf3d8"/>
    <polygon points="568,236 640,176 700,236" fill="#14204a"/><polygon points="640,236 712,188 750,236" fill="#0d1638"/>
    <g><rect x="640" y="128" width="34" height="86" fill="#241a30"/><polygon points="634,130 657,98 680,130" fill="#5a2436"/>
       <circle cx="657" cy="150" r="12" fill="#fdf3d8" stroke="#c9a961" stroke-width="2.5"/>
       <line x1="657" y1="150" x2="650" y2="143" stroke="#33200f" stroke-width="2.5"/><line x1="657" y1="150" x2="665" y2="156" stroke="#33200f" stroke-width="2.5"/>
       <rect x="650" y="182" width="14" height="24" rx="7" fill="#ffd97a"/></g>
    <rect x="584" y="252" width="150" height="20" rx="4" fill="#c9a961"/>
    <text x="659" y="267" text-anchor="middle" font-size="13" letter-spacing="2" fill="#33200f">THE NINTH BELL</text>
  </g>

  <!-- grandfather clock -->
  <g>
    <rect x="792" y="64" width="118" height="452" rx="10" fill="#3d2712" stroke="#170f06" stroke-width="4"/>
    <rect x="792" y="64" width="118" height="452" rx="10" fill="none" stroke="#8a6a3555" stroke-width="2"/>
    <path d="M786 70 Q851 22 916 70 L916 84 L786 84Z" fill="#4a3319"/>
    <circle cx="851" cy="140" r="47" fill="#fdf3d8" stroke="#c9a961" stroke-width="6"/>
    ${['XII', 'III', 'VI', 'IX'].map((n, i) => {
      const a = i * Math.PI / 2;
      return `<text x="${851 + Math.sin(a) * 34}" y="${145 - Math.cos(a) * 34}" text-anchor="middle" font-size="13" font-weight="bold" fill="#3a2810">${n}</text>`;
    }).join('')}
    <g transform="rotate(${st.clockHourAngle} 851 140)"><line x1="851" y1="140" x2="851" y2="112" stroke="#2a1c0c" stroke-width="6" stroke-linecap="round"/></g>
    <g transform="rotate(${st.clockMinAngle} 851 140)"><line x1="851" y1="140" x2="851" y2="100" stroke="#5a3c14" stroke-width="4" stroke-linecap="round"/></g>
    <circle cx="851" cy="140" r="6" fill="#8a5f1d"/>
    <rect x="812" y="204" width="78" height="238" rx="8" fill="#120d08" stroke="#8a6a35" stroke-width="3"/>
    <rect x="812" y="204" width="78" height="238" rx="8" fill="#bcd3ff14"/>
    <g><animateTransform attributeName="transform" type="rotate" values="-13 851 216;13 851 216;-13 851 216" dur="2s" repeatCount="indefinite"/>
       <line x1="851" y1="216" x2="851" y2="392" stroke="#c9a961" stroke-width="4"/>
       <circle cx="851" cy="404" r="21" fill="#e8b64c" stroke="#8a5f1d" stroke-width="3"/></g>
    ${st.clockOpen
      ? `<rect x="818" y="452" width="66" height="44" rx="6" fill="#0c0805" stroke="#7ac74f" stroke-width="2.5"/>
         <text x="851" y="481" text-anchor="middle" font-size="15" fill="#9fe8a8">${st.hasGear || st.gearIn ? 'empty' : '⚙ gear!'}</text>`
      : `<rect x="818" y="452" width="66" height="44" rx="6" fill="#2a1a0c" stroke="#8a6a35" stroke-width="2.5"/>
         <circle cx="851" cy="474" r="8" fill="none" stroke="#c9a961" stroke-width="3"/><rect x="848" y="474" width="6" height="11" fill="#c9a961"/>`}
    <rect x="782" y="508" width="138" height="16" rx="5" fill="#4a3319"/>
  </g>

  <!-- desk -->
  <g>
    <ellipse cx="516" cy="574" rx="240" ry="20" fill="#00000055"/>
    <rect x="330" y="446" width="372" height="26" rx="6" fill="#5a3a1a" stroke="#2a1a0c" stroke-width="3"/>
    <rect x="348" y="472" width="26" height="96" fill="#3d2712"/><rect x="658" y="472" width="26" height="96" fill="#3d2712"/>
    <rect x="392" y="472" width="248" height="62" rx="6" fill="#472c12" stroke="#2a1a0c" stroke-width="3"/>
    ${st.drawerOpen
      ? `<rect x="402" y="480" width="228" height="46" rx="5" fill="#120d08" stroke="#7ac74f" stroke-width="2.5"/>
         <text x="516" y="509" text-anchor="middle" font-size="16" fill="#9fe8a8">${st.hasKey ? 'drawer open — empty' : '🔑 brass key + note'}</text>`
      : `<rect x="402" y="480" width="228" height="46" rx="5" fill="#33200f" stroke="#8a6a35" stroke-width="2"/>
         <rect x="486" y="488" width="60" height="30" rx="5" fill="#0c1410" stroke="#3d5a44" stroke-width="2"/>
         <text x="516" y="511" text-anchor="middle" font-size="17" fill="#8dffb0" font-family="monospace">····</text>`}
    <g transform="rotate(-5 452 432)"><rect x="408" y="412" width="92" height="42" fill="#f3e2b8"/>
      ${[422, 432, 442].map(y => `<line x1="418" y1="${y}" x2="490" y2="${y}" stroke="#8a6a35" stroke-width="2"/>`).join('')}</g>
    <g><rect x="560" y="420" width="66" height="26" rx="4" fill="#7a2e2e"/><rect x="566" y="412" width="54" height="12" rx="3" fill="#2e4a7a"/></g>
    <!-- lamp -->
    <circle cx="648" cy="392" r="118" fill="url(#lampglow)">
      <animate attributeName="opacity" values="0.82;1;0.9;1;0.85" dur="2.6s" repeatCount="indefinite"/></circle>
    <path d="M624 446 L640 398 L656 446Z" fill="#2a1c0c"/>
    <path d="M612 402 L668 402 L654 362 L626 362Z" fill="#e8b64c" stroke="#8a5f1d" stroke-width="3"/>
    <ellipse cx="640" cy="402" rx="28" ry="6" fill="#ffe9a8"/>
    <!-- candle + ink -->
    <rect x="356" y="414" width="14" height="32" rx="3" fill="#f3e9d2"/>
    <path d="M363 398 Q371 410 363 416 Q355 410 363 398" fill="#ffb84c">
      <animate attributeName="opacity" values="1;.65;1" dur="1.1s" repeatCount="indefinite"/></path>
    <circle cx="363" cy="408" r="30" fill="url(#lampglow)"/>
    <rect x="386" y="430" width="20" height="16" rx="3" fill="#14101e" stroke="#c9a961"/>
  </g>

  <!-- rug with woven symbols -->
  <g>
    <polygon points="398,620 884,620 806,540 476,540" fill="#5a2436" stroke="#c9a961" stroke-width="3"/>
    <polygon points="438,612 844,612 782,550 500,550" fill="none" stroke="#e8b64c88" stroke-width="2.5"/>
    ${['☾', '♪', '⚙', '★'].map((g, i) =>
      `<text x="${548 + i * 64}" y="598" text-anchor="middle" font-size="34" fill="#ffdf8e">${g}</text>`).join('')}
    <text x="606" y="566" text-anchor="middle" font-size="11.5" letter-spacing="2" fill="#e8d9b0">IN ORDER, LEFT TO RIGHT</text>
  </g>

  <!-- cat statue on a plinth -->
  <g><rect x="724" y="492" width="52" height="76" fill="#2b2138" stroke="#57401f" stroke-width="2.5"/>
     <ellipse cx="750" cy="468" rx="24" ry="27" fill="#191225"/>
     <circle cx="750" cy="434" r="17" fill="#191225"/>
     <polygon points="738,424 734,404 748,418" fill="#191225"/><polygon points="762,424 766,404 752,418" fill="#191225"/>
     <circle cx="744" cy="434" r="3" fill="#e8b64c"/><circle cx="756" cy="434" r="3" fill="#e8b64c"/>
     <path d="M772 486 Q796 470 788 442" fill="none" stroke="#191225" stroke-width="8" stroke-linecap="round"/></g>

  <!-- chandelier -->
  <g><line x1="640" y1="0" x2="640" y2="44" stroke="#8a6a35" stroke-width="4"/>
     <path d="M566 78 Q640 34 714 78" fill="none" stroke="#8a6a35" stroke-width="5"/>
     ${[572, 606, 640, 674, 708].map(x => `<rect x="${x - 4}" y="52" width="8" height="24" fill="#f3e9d2"/>
       <path d="M${x} 38 Q${x + 6} 48 ${x} 53 Q${x - 6} 48 ${x} 38" fill="#ffb84c"/>`).join('')}
     <circle cx="640" cy="62" r="86" fill="url(#lampglow)" opacity=".55"/></g>

  <!-- the vault door and its three locks -->
  <g>
    <rect x="956" y="50" width="248" height="516" rx="14" fill="#241708" stroke="#57401f" stroke-width="5"/>
    ${doorLight}
    ${st.doorOpen ? '' : `
    ${lockBadge(1080, 128, st.locks[0], '🗝', 'I · KEY')}
    ${gearSlot}
    ${st.locks[1] ? '<circle cx="1118" cy="230" r="14" fill="#274d1a" stroke="#7ac74f" stroke-width="3"/><text x="1118" y="237" text-anchor="middle" font-size="16" fill="#b6f09a">✓</text>' : ''}
    <text x="1080" y="322" text-anchor="middle" font-size="12.5" letter-spacing="1.5" fill="#e8d9b0">II · GEAR</text>
    ${symDials}
    <text x="1080" y="452" text-anchor="middle" font-size="12.5" letter-spacing="1.5" fill="#e8d9b0">III · SYMBOLS</text>
    <circle cx="1002" cy="300" r="15" fill="none" stroke="#c9a961" stroke-width="6"/>`}
  </g>

  ${Array.from({ length: 26 }, (_, i) => {
    const x = 90 + ((i * 173) % 1100), y = 90 + ((i * 97) % 420);
    return `<circle cx="${x}" cy="${y}" r="${1.3 + (i % 3) * 0.7}" fill="#ffeec2" opacity="${0.14 + (i % 4) * 0.07}">
      <animate attributeName="cy" values="${y};${y - 26};${y}" dur="${5 + (i % 5)}s" repeatCount="indefinite"/></circle>`;
  }).join('')}
  <rect width="1280" height="620" fill="url(#vig)" pointer-events="none"/>

  <!-- hotspots -->
  <rect class="hotspot" data-hot="window" x="58" y="44" width="216" height="326" rx="14" tabindex="0"><title>Moonlit window</title></rect>
  <rect class="hotspot" data-hot="books" x="306" y="70" width="224" height="376" rx="12" tabindex="0"><title>Bookshelf</title></rect>
  <rect class="hotspot" data-hot="painting" x="550" y="70" width="218" height="206" rx="10" tabindex="0"><title>Painting</title></rect>
  <rect class="hotspot" data-hot="clock" x="782" y="40" width="138" height="492" rx="12" tabindex="0"><title>Grandfather clock</title></rect>
  <rect class="hotspot" data-hot="desk" x="324" y="348" width="384" height="222" rx="12" tabindex="0"><title>Desk and drawer</title></rect>
  <rect class="hotspot" data-hot="rug" x="452" y="536" width="386" height="82" rx="12" tabindex="0"><title>Woven rug</title></rect>
  <rect class="hotspot" data-hot="cat" x="712" y="398" width="92" height="172" rx="12" tabindex="0"><title>Cat statue</title></rect>
  <rect class="hotspot" data-hot="door" x="950" y="44" width="260" height="528" rx="16" tabindex="0"><title>Vault door — three locks</title></rect>
</svg>`;
}
