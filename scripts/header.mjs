// 프로필 머리 그림(assets/header.svg) 생성: 밤하늘 위의 프로젝트 노선도
// - 실행: node scripts/header.mjs
// - 역(프로젝트)을 바꾸려면 아래 STATIONS만 고치고 다시 실행
import { writeFileSync, mkdirSync } from "node:fs";

const W = 840;
const H = 280;

// 노선: 분야별 한 줄. d는 노선이 지나는 길
const LINES = [
  { name: "Desktop", color: "#5B8DEF", d: "M118 160H840" },
  { name: "Web", color: "#2CC4B5", d: "M118 200H470L510 240H840" },
  // 모바일 노선은 오른쪽에서 데스크톱 노선 바로 아래(8px)로 올라와 환승역을 지남
  { name: "Mobile", color: "#E86AA6", d: "M118 240H488L560 168H840" },
];
const LINE_Y = [160, 200, 240];

// 역: 프로젝트. transfer는 두 노선에 걸친 환승역 (y부터 아래로 8px)
const STATIONS = [
  { name: "CodeMetro", x: 210, y: 160, color: "#5B8DEF", label: "above" },
  { name: "BlogAutoMate", x: 370, y: 160, color: "#5B8DEF", label: "above" },
  { name: "Booffice", x: 510, y: 160, color: "#5B8DEF", label: "above" },
  { name: "Saegim", x: 290, y: 200, color: "#2CC4B5", label: "below" },
  { name: "career", x: 420, y: 200, color: "#2CC4B5", label: "below" },
  { name: "Rodem POS", x: 650, y: 160, transfer: true, label: "above" },
];

// 별: 씨앗을 정해 둔 난수라 다시 만들어도 같은 그림
let seed = 20261202;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const stars = Array.from({ length: 110 }, (_, i) => {
  const x = (rnd() * W).toFixed(1);
  const y = (rnd() * H).toFixed(1);
  const r = (0.4 + rnd() * rnd() * 1.3).toFixed(2);
  const o = (0.25 + rnd() * 0.6).toFixed(2);
  // 열 개 중 하나만 반짝임
  const tw = i % 10 === 0 ? ` class="tw" style="animation-delay:${(rnd() * 4).toFixed(1)}s"` : "";
  return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"${tw}/>`;
}).join("");

const badge = (l, i) =>
  `<rect x="40" y="${LINE_Y[i] - 11}" width="70" height="22" rx="11" fill="${l.color}"/>` +
  `<text x="75" y="${LINE_Y[i] + 4}" class="badge">${l.name}</text>`;

const station = (s) => {
  const ty = s.label === "above" ? s.y - 16 : s.y + 26;
  const mark = s.transfer
    ? `<rect x="${s.x - 8}" y="${s.y - 8}" width="16" height="24" rx="8" fill="#0E1330" stroke="#fff" stroke-width="3"/>`
    : `<circle cx="${s.x}" cy="${s.y}" r="6.5" fill="#0E1330" stroke="${s.color}" stroke-width="3.5"/>` +
      `<circle cx="${s.x}" cy="${s.y}" r="6.5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>`;
  return `${mark}<text x="${s.x}" y="${ty}" class="st">${s.name}</text>`;
};

// 열차: 원점이 차체 아래 가운데. 노선 위에 얹혀 달림
const train = (color, pathId, dur, begin) => `
  <g>
    <animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto"><mpath href="#${pathId}"/></animateMotion>
    <path d="M-17 -19h24c7 0 12 6 12 13v2h-36v-11c0-2 0-4 0-4z" fill="${color}" stroke="#0E1330" stroke-opacity=".5"/>
    <rect x="-13" y="-15" width="7" height="6" rx="1.5" fill="#fff" opacity=".8"/>
    <rect x="-3" y="-15" width="7" height="6" rx="1.5" fill="#fff" opacity=".8"/>
    <path d="M8 -15h1c3 0 5 3 6 6h-7z" fill="#fff" opacity=".8"/>
    <circle cx="17" cy="-7" r="1.6" fill="#FFF3B0"/>
  </g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">Gyeomii: Desktop · Web · Mobile</title>
<desc id="d">밤하늘 위의 프로젝트 노선도. Desktop 노선에 CodeMetro, BlogAutoMate, Booffice, Rodem POS. Web 노선에 Saegim, career. Mobile 노선에 Rodem POS.</desc>
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0A0F28"/><stop offset=".55" stop-color="#1A1442"/><stop offset="1" stop-color="#2B1A4F"/>
  </linearGradient>
  <radialGradient id="glow" cx=".78" cy=".1" r=".7">
    <stop offset="0" stop-color="#7C6BFF" stop-opacity=".35"/><stop offset="1" stop-color="#7C6BFF" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  ${LINES.map((l, i) => `<path id="l${i}" d="${l.d}"/>`).join("")}
  <style>
    text { font-family: Pretendard, -apple-system, "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; }
    .name { font-size: 46px; font-weight: 800; fill: #fff; letter-spacing: -.5px; }
    .sub { font-size: 16px; font-weight: 500; fill: #C9CCF2; letter-spacing: .5px; }
    .badge { font-size: 12px; font-weight: 700; fill: #0E1330; text-anchor: middle; }
    .st { font-size: 13px; font-weight: 600; fill: #F1F2FF; text-anchor: middle; }
    .tw { animation: tw 3.6s ease-in-out infinite; }
    @keyframes tw { 50% { opacity: .1; } }
    @media (prefers-reduced-motion: reduce) { .tw { animation: none; } }
  </style>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g fill="#fff">${stars}</g>
  <text x="40" y="78" class="name">Gyeomii</text>
  <text x="42" y="106" class="sub">Desktop · Web · Mobile</text>
  <g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    ${LINES.map((l, i) => `<use href="#l${i}" stroke="${l.color}"/>`).join("")}
  </g>
  ${LINES.map(badge).join("")}
  ${STATIONS.map(station).join("")}
  ${train("#3DDC97", "l0", 16, 0)}
  ${train("#FFC857", "l2", 22, 5)}
</g>
</svg>
`.replace(/(\.\d)00\b/g, "$1");

mkdirSync("assets", { recursive: true });
writeFileSync("assets/header.svg", svg);
console.log("assets/header.svg", svg.length, "bytes");
