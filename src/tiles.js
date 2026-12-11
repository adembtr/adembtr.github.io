// Decorative SVG tiles for projects that have no screenshots. They are illustrations, not screenshots,
// and the UI labels them as such.
const esc = (s) => String(s);

function frame(accent, inner) {
  return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g${accent.slice(1)}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#141a2b"/><stop offset="1" stop-color="#0b0e18"/>
    </linearGradient>
    <radialGradient id="r${accent.slice(1)}" cx="0.8" cy="0.1" r="0.9">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.28"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="p${accent.slice(1)}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.10)"/>
    </pattern>
  </defs>
  <rect width="640" height="360" fill="url(#g${accent.slice(1)})"/>
  <rect width="640" height="360" fill="url(#p${accent.slice(1)})"/>
  <rect width="640" height="360" fill="url(#r${accent.slice(1)})"/>
  ${inner}
</svg>`;
}

export function tileSVG(kind, accent) {
  const a = esc(accent);
  const stroke = `stroke="${a}" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`;
  const faint = `stroke="rgba(255,255,255,0.35)" fill="none" stroke-width="2" stroke-linecap="round"`;
  switch (kind) {
    case 'voice':
      return frame(a, `
        <circle cx="120" cy="180" r="10" fill="${a}"/>
        <path d="M150 150 a40 40 0 0 1 0 60 M175 125 a75 75 0 0 1 0 110 M200 100 a110 110 0 0 1 0 160" ${stroke} opacity="0.9"/>
        <path d="M330 180 h40" ${faint}/><path d="M362 172 l8 8 -8 8" ${faint}/>
        <rect x="400" y="80" width="150" height="86" rx="8" ${faint}/>
        <rect x="400" y="190" width="150" height="86" rx="8" ${faint}/>
        <rect x="440" y="120" width="70" height="8" rx="4" fill="${a}" opacity="0.7"/>
        <rect x="440" y="230" width="90" height="8" rx="4" fill="${a}" opacity="0.5"/>
        <path d="M250 136 h50 v88 h-50 z" ${faint}/><path d="M262 160 h26 M262 180 h26 M262 200 h16" ${faint}/>
        <text x="60" y="320" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">voice → plan → act</text>`);
    case 'math':
      return frame(a, `
        <g font-family="Fraunces, Georgia, serif" font-size="64" fill="rgba(255,255,255,0.92)">
          <text x="70" y="200">7 + 5</text><text x="330" y="200" fill="${a}">= 12</text>
        </g>
        ${[0, 1, 2, 3, 4].map((i) => `<path d="M${90 + i * 48} 230 C ${120 + i * 40} 290, ${300 + i * 20} 250, ${370 + i * 36} 230" ${faint} opacity="${0.25 + i * 0.1}"/>`).join('')}
        <text x="60" y="320" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">0.84M params · scratchpad · curriculum</text>`);
    case 'docs':
      return frame(a, `
        <rect x="90" y="70" width="170" height="220" rx="8" ${faint}/>
        <rect x="120" y="100" width="170" height="220" rx="8" ${faint} fill="#0e1220"/>
        <rect x="150" y="130" width="170" height="220" rx="8" fill="#141a2b" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="170" y="${155 + i * 24}" width="${i === 3 ? 130 : 110 - (i % 3) * 14}" height="7" rx="3.5" fill="${i === 3 ? a : 'rgba(255,255,255,0.3)'}"/>`).join('')}
        <path d="M340 230 h60" ${faint}/><path d="M392 222 l8 8 -8 8" ${faint}/>
        <rect x="420" y="190" width="150" height="80" rx="10" ${stroke}/>
        <text x="440" y="226" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.8)">answer</text>
        <text x="440" y="252" font-family="JetBrains Mono, monospace" font-size="12" fill="${a}">source · p. 12</text>`);
    case 'mic':
      return frame(a, `
        <rect x="80" y="90" width="90" height="180" rx="16" ${faint}/>
        <circle cx="125" cy="245" r="8" fill="${a}"/>
        ${Array.from({ length: 22 }, (_, i) => {
          const h = 10 + 60 * Math.abs(Math.sin(i * 0.9)) * (i % 5 === 0 ? 1 : 0.65);
          return `<rect x="${210 + i * 12}" y="${180 - h / 2}" width="5" height="${h}" rx="2.5" fill="${a}" opacity="${0.5 + 0.5 * Math.abs(Math.sin(i))}"/>`;
        }).join('')}
        <rect x="490" y="110" width="110" height="80" rx="6" ${faint}/>
        <path d="M520 215 h50 M545 190 v25" ${faint}/>
        <text x="505" y="155" font-family="JetBrains Mono, monospace" font-size="12" fill="rgba(255,255,255,0.8)">yazıyor_</text>`);
    case 'hand':
      return frame(a, `
        ${[0, 1, 2, 3].map((i) => {
          const h = [150, 190, 180, 140][i];
          const x = 150 + i * 90;
          return `<rect x="${x}" y="${300 - h}" width="48" height="${h}" rx="24" ${faint} fill="rgba(255,255,255,0.03)"/>
                  <circle cx="${x + 24}" cy="300" r="14" fill="${a}" opacity="0.9"/>
                  <path d="M${x + 24} ${300 - h + 28} v${h * 0.35}" ${stroke} opacity="0.7"/>`;
        }).join('')}
        <path d="M130 330 h380" ${faint}/>
        <text x="60" y="60" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">4 × servo · interpolated poses</text>`);
    case 'board':
      return frame(a, `
        <rect x="60" y="56" width="400" height="236" rx="10" ${faint}/>
        <path d="M110 236 h170" ${faint}/>
        <rect x="140" y="172" width="74" height="64" rx="4" ${stroke}/>
        <path d="M218 204 h86" ${stroke}/><path d="M294 196 l10 8 -10 8" ${stroke}/>
        <text x="316" y="212" font-family="Fraunces, Georgia, serif" font-size="26" fill="rgba(255,255,255,0.9)">F = m·a</text>
        <path d="M150 120 q40 -40 80 0 t80 0" ${stroke} opacity="0.55" stroke-dasharray="6 8"/>
        <path d="M352 150 l48 -48" stroke="rgba(255,255,255,0.7)" stroke-width="7" stroke-linecap="round"/>
        <circle cx="352" cy="150" r="4" fill="${a}"/>
        ${Array.from({ length: 9 }, (_, i) => {
          const h = 12 + 46 * Math.abs(Math.sin(i * 1.1 + 0.4));
          return `<rect x="${492 + i * 12}" y="${174 - h / 2}" width="5" height="${h}" rx="2.5" fill="${a}" opacity="${0.45 + 0.5 * Math.abs(Math.sin(i * 0.7))}"/>`;
        }).join('')}
        <text x="60" y="330" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">speaks · draws · in time</text>`);
    case 'sky':
      return frame(a, `
        ${Array.from({ length: 46 }, (_, i) => `<circle cx="${30 + ((i * 131) % 580)}" cy="${24 + ((i * 71) % 270)}" r="${0.8 + (i % 3) * 0.6}" fill="rgba(255,255,255,${0.22 + (i % 4) * 0.13})"/>`).join('')}
        <circle cx="236" cy="206" r="6" fill="${a}" opacity="0.3"/>
        <circle cx="300" cy="182" r="6" fill="${a}" opacity="0.55"/>
        <circle cx="364" cy="158" r="7" fill="${a}"/>
        <path d="M248 202 L350 164" ${stroke} stroke-dasharray="5 7"/>
        <circle cx="364" cy="158" r="24" ${faint}/>
        <path d="M364 122 v14 M364 180 v14 M328 158 h14 M386 158 h14" ${faint}/>
        <text x="60" y="330" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">blink · season 1 → season 2 · 10.36″/yr</text>`);
    case 'plate':
      return frame(a, `
        <rect x="80" y="96" width="270" height="170" rx="10" ${faint}/>
        <text x="92" y="88" font-family="JetBrains Mono, monospace" font-size="12" fill="rgba(255,255,255,0.55)">vehicle</text>
        <rect x="150" y="200" width="130" height="36" rx="4" ${stroke}/>
        <text x="160" y="225" font-family="JetBrains Mono, monospace" font-size="17" fill="rgba(255,255,255,0.88)">34 ABC 123</text>
        <path d="M372 218 h46" ${faint}/><path d="M410 210 l8 8 -8 8" ${faint}/>
        <rect x="438" y="184" width="150" height="70" rx="8" ${stroke}/>
        <text x="456" y="214" font-family="JetBrains Mono, monospace" font-size="16" fill="rgba(255,255,255,0.88)">34ABC123</text>
        <text x="456" y="238" font-family="JetBrains Mono, monospace" font-size="12" fill="${a}">valid TR format</text>
        <text x="60" y="330" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">detect → crop → read</text>`);
    case 'db':
    default:
      return frame(a, `
        <g ${faint}>
          <rect x="70" y="80" width="170" height="90" rx="8"/><rect x="400" y="80" width="170" height="90" rx="8"/><rect x="235" y="220" width="170" height="90" rx="8"/>
          <path d="M240 125 h160 M155 170 v50 h80 M485 170 v50 h-80"/>
        </g>
        ${[[80, 100], [80, 124], [80, 148], [410, 100], [410, 124], [410, 148], [245, 240], [245, 264], [245, 288]].map(([x, y], i) => `<rect x="${x + 10}" y="${y}" width="${90 - (i % 3) * 20}" height="7" rx="3.5" fill="${i % 3 === 0 ? a : 'rgba(255,255,255,0.3)'}"/>`).join('')}
        <text x="70" y="340" font-family="JetBrains Mono, monospace" font-size="14" fill="rgba(255,255,255,0.55)">books · members · loans · triggers</text>`);
  }
}
