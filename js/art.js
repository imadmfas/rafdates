// الأيقونات والرسوم (SVG)
const P = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  back: '<path d="M9 5l7 7-7 7"/>',
  next: '<path d="M15 5l-7 7 7 7"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/>',
  date: '<ellipse cx="12" cy="13" rx="5.5" ry="8" transform="rotate(25 12 13)"/><path d="M14 4c1-1.5 3-2 4-1.5"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
  jar: '<path d="M8 3h8v3H8z"/><path d="M7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l1-3z"/><path d="M6 13h12"/>',
  cookie: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="10" cy="15" r="1"/><circle cx="15" cy="15" r="1"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12"/><path d="M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  whatsapp: '<path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19z"/><path d="M9 8.5c0 3 2.5 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.2-.5-2.5-1.8-3-3l1-1-1-2z"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  text: '<path d="M4 7V5h11v2M9.5 5v14M7 19h5"/><path d="M14 12h7M17.5 12v7M16 19h3"/>',
  logout: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  map: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 1.5 4.5 4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  store: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  fire: '<path d="M12 21c-4 0-7-2.7-7-6.5 0-4 3-6 4-9.5 2 1.5 3 3.5 3 5.5 1-1 1.5-2 1.5-3.5 3 2 5.5 5 5.5 8 0 3.5-3 6-7 6z"/>',
  google: '<path fill="#4285F4" stroke="none" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" stroke="none" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" stroke="none" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" stroke="none" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"/>'
};

export const icon = (name, cls = "") =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.date}</svg>`;

// الشعار: نخلة على نهرين مع عذق تمر
export const logo = (size = 44) => `
<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-label="رافديت">
  <defs><linearGradient id="lgS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d58b"/><stop offset="1" stop-color="#e0a54a"/></linearGradient></defs>
  <circle cx="32" cy="32" r="31" fill="url(#lgS)"/>
  <path d="M33 50 C33 40 32 32 31 24" stroke="#6b3e1f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <g fill="#2f6b3a">
    <path d="M31 24 C24 16 14 17 9 22 C17 20 24 21 31 24z"/>
    <path d="M31 24 C26 14 28 8 33 5 C31 12 31 18 31 24z"/>
    <path d="M31 24 C37 15 47 14 54 19 C46 18 38 20 31 24z"/>
    <path d="M31 24 C22 22 16 28 15 34 C20 28 25 25 31 24z"/>
    <path d="M31 24 C40 22 47 27 49 33 C44 28 37 25 31 24z"/>
  </g>
  <g fill="#7a3a14"><circle cx="28" cy="29" r="2.3"/><circle cx="31.5" cy="30.5" r="2.3"/><circle cx="35" cy="29" r="2.3"/><circle cx="30" cy="33" r="2.1"/><circle cx="33.5" cy="33" r="2.1"/></g>
  <path d="M8 50 q6-4 12 0 t12 0 t12 0 t12 0" stroke="#1d6fa3" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M8 56 q6-4 12 0 t12 0 t12 0 t12 0" stroke="#2a9bd6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
</svg>`;

// ألوان الأصناف
const C = {
  barhi: ["#e3ad45", "#b97a22"], khastawi: ["#9a5520", "#5e3010"], zahdi: ["#c58a3a", "#8e5a1e"],
  sayer: ["#8f3f1c", "#5a210c"], halawi: ["#b8682a", "#7b3f12"], khadrawi: ["#6a3415", "#3b1a08"],
  breem: ["#e7c24f", "#b48a22"], ashrasi: ["#d9b25c", "#a37a2c"], deri: ["#4a200d", "#2a0f05"],
  maktoum: ["#8a4a1a", "#55290b"], rutab: ["#d9a23f", "#7a4515"]
};

function dates(c1, c2, n = 7, seed = 1) {
  let s = "";
  const pos = [[100, 118, -20], [132, 112, 15], [70, 124, -35], [116, 138, 5], [84, 140, -10], [148, 134, 30], [100, 98, 0], [60, 104, 20], [142, 92, -15]];
  for (let i = 0; i < n; i++) {
    const [x, y, r] = pos[(i + seed) % pos.length];
    s += `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="15" ry="24" fill="url(#g${seed})"/><ellipse rx="4" ry="12" cx="-6" cy="-6" fill="#fff" opacity=".22"/><path d="M0 -24 q2 -5 6 -6" stroke="#4a2a10" stroke-width="2" fill="none"/></g>`;
  }
  return `<defs><radialGradient id="g${seed}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>${s}`;
}

const bowl = `<ellipse cx="100" cy="150" rx="78" ry="18" fill="#000" opacity=".12"/><path d="M28 120 q72 70 144 0z" fill="#e8d3a6"/><path d="M28 120 q72 70 144 0" fill="none" stroke="#b98a4a" stroke-width="3"/><ellipse cx="100" cy="120" rx="72" ry="10" fill="#f4e6c4" stroke="#b98a4a" stroke-width="3"/>`;

export function productArt(key = "zahdi", bg = true) {
  let k = String(key).charCodeAt(0) % 5 + 1;
  let inner = "";
  if (C[key]) {
    inner = bowl + dates(C[key][0], C[key][1], key === "rutab" ? 6 : 8, k);
    if (key === "rutab" || key === "breem") inner += `<path d="M150 40 q-30 30 -40 70" stroke="#3f7d3a" stroke-width="6" fill="none"/><path d="M150 40 q20 10 30 0 q-15 -15 -30 0z" fill="#4f9a48"/>`;
  } else if (key === "dibs" || key === "dibs2") {
    inner = `<ellipse cx="100" cy="168" rx="60" ry="10" fill="#000" opacity=".12"/><rect x="62" y="40" width="76" height="20" rx="5" fill="#c8862a"/><path d="M58 60h84l6 16v80a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10V76z" fill="#3a1606"/><path d="M60 64h80l4 12H56z" fill="#5b2c12"/><rect x="62" y="92" width="76" height="44" rx="6" fill="#f4e6c4"/><text x="100" y="120" text-anchor="middle" font-size="18" font-family="Reem Kufi, sans-serif" fill="#5b2c12">دبس</text><ellipse cx="74" cy="80" rx="4" ry="18" fill="#fff" opacity=".18"/>`;
    if (key === "dibs2") inner += `<g transform="translate(120 40)"><rect x="20" y="60" width="50" height="70" rx="8" fill="#d8c08a"/><rect x="24" y="52" width="42" height="12" rx="4" fill="#8a6a3a"/><text x="45" y="102" text-anchor="middle" font-size="13" fill="#5b3a1a" font-family="Reem Kufi, sans-serif">راشي</text></g>`;
  } else if (key === "kleicha" || key === "maamoul") {
    let s = "";
    const pts = [[70, 100], [110, 92], [150, 104], [88, 130], [130, 132], [60, 136], [112, 116]];
    pts.forEach(([x, y], i) => {
      s += key === "kleicha"
        ? `<g transform="translate(${x} ${y})"><circle r="20" fill="#d99a4e"/><circle r="20" fill="none" stroke="#a8642a" stroke-width="2" stroke-dasharray="4 4"/><circle r="7" fill="#7a3f14"/></g>`
        : `<g transform="translate(${x} ${y})"><ellipse rx="20" ry="16" fill="#e9c58a"/><path d="M-14 -4h28M-12 4h24M-6 -10v20M6 -10v20" stroke="#c69050" stroke-width="2"/></g>`;
    });
    inner = `<ellipse cx="105" cy="156" rx="82" ry="16" fill="#000" opacity=".1"/><ellipse cx="105" cy="122" rx="86" ry="34" fill="#c7b08a"/><ellipse cx="105" cy="118" rx="80" ry="30" fill="#efe2c6"/>${s}`;
  } else if (key === "paste") {
    inner = `<ellipse cx="100" cy="160" rx="70" ry="12" fill="#000" opacity=".12"/><path d="M40 90h120l-10 64H50z" fill="#e8d3a6" stroke="#b98a4a" stroke-width="3"/><path d="M46 92c20-30 90-34 108 0z" fill="#5e2b0e"/><path d="M60 86c14-12 40-14 56-6" stroke="#8a4a1a" stroke-width="5" fill="none"/>`;
  } else if (key === "gift" || key === "tray") {
    inner = key === "gift"
      ? `<ellipse cx="100" cy="166" rx="74" ry="10" fill="#000" opacity=".12"/><rect x="34" y="80" width="132" height="80" rx="8" fill="#7a1f3d"/><rect x="28" y="64" width="144" height="26" rx="6" fill="#932a4c"/><rect x="92" y="64" width="16" height="96" fill="#e0a54a"/><path d="M100 64c-20-34-50-24-40-8 6 8 26 8 40 8zm0 0c20-34 50-24 40-8-6 8-26 8-40 8z" fill="#e0a54a"/><text x="100" y="136" text-anchor="middle" font-size="16" fill="#f7d58b" font-family="Reem Kufi, sans-serif">رافديت</text>`
      : `<ellipse cx="100" cy="150" rx="88" ry="26" fill="#b88a3a"/><ellipse cx="100" cy="144" rx="84" ry="24" fill="#e6c27a"/>` + dates("#9a5520", "#5e3010", 5, 2) + `<g transform="translate(150 120)"><circle r="14" fill="#d99a4e"/><circle r="5" fill="#7a3f14"/></g><g transform="translate(52 122)"><ellipse rx="14" ry="11" fill="#e9c58a"/></g>`;
  } else if (key === "stuffed" || key === "choco") {
    inner = bowl + dates(key === "choco" ? "#5a3218" : "#9a5520", key === "choco" ? "#2a1408" : "#5e3010", 6, 3);
    const pts = [[70, 124], [116, 138], [84, 140], [148, 134], [100, 98], [60, 104]];
    inner += pts.map(([x, y]) => key === "choco"
      ? `<path d="M${x - 10} ${y - 4} q10 -6 20 0" stroke="#f2e2c2" stroke-width="2.5" fill="none"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="5" ry="10" fill="#f2dcb0" stroke="#c8a06a"/>`).join("");
  } else {
    inner = bowl + dates("#c58a3a", "#8e5a1e", 8, k);
  }
  const back = bg ? `<rect width="200" height="200" fill="url(#bgp)"/><defs><radialGradient id="bgp" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#fff6e3"/><stop offset="1" stop-color="#f1dfb8"/></radialGradient></defs>` : "";
  return `<svg viewBox="0 0 200 200" class="art" role="img">${back}${inner}</svg>`;
}

// مشهد الصحراء والنخيل المتحرك
export const desertScene = () => `
<svg class="scene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf7d"/><stop offset=".6" stop-color="#ffe7b8"/><stop offset="1" stop-color="#fff3d9"/></linearGradient>
  </defs>
  <rect width="400" height="220" fill="url(#sky)"/>
  <circle class="sun" cx="300" cy="70" r="34" fill="#ffb347" opacity=".9"/>
  <path class="dune d3" d="M0 160 Q80 120 170 150 T400 140 V220 H0z" fill="#e9c88a"/>
  <g class="palm p1" transform="translate(70 70)">${palm()}</g>
  <g class="palm p2" transform="translate(330 88) scale(.8)">${palm()}</g>
  <g class="palm p3" transform="translate(205 104) scale(.6)">${palm()}</g>
  <path class="dune d2" d="M0 180 Q120 150 230 176 T400 166 V220 H0z" fill="#ddb06a"/>
  <path class="dune d1" d="M0 200 Q140 178 260 198 T400 192 V220 H0z" fill="#c9954e"/>
</svg>`;

export function palm() {
  return `<path d="M0 110 C2 80 -2 50 4 20" stroke="#6b3e1f" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M0 105 h6 M1 92 h6 M2 79 h6 M2 66 h6 M3 53 h6 M3 40 h6" stroke="#4a2a10" stroke-width="2"/>
  <g class="fronds" fill="#2f6b3a">
    <path d="M4 20 C-20 0 -50 4 -62 22 C-40 10 -20 12 4 20z"/>
    <path d="M4 20 C30 -2 60 2 72 20 C50 8 28 12 4 20z"/>
    <path d="M4 20 C-10 -10 0 -30 12 -36 C6 -16 6 0 4 20z" fill="#3f8a48"/>
    <path d="M4 20 C-24 16 -40 34 -44 50 C-30 34 -16 26 4 20z" fill="#3f8a48"/>
    <path d="M4 20 C30 16 46 32 50 50 C36 34 22 26 4 20z"/>
  </g>
  <g fill="#8a4a1a"><circle cx="-2" cy="28" r="4"/><circle cx="6" cy="30" r="4"/><circle cx="12" cy="27" r="4"/><circle cx="3" cy="35" r="4"/></g>`;
}
