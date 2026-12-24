// ---------------------------------------------------------------------------
// The furniture of the room types, kept quiet behind the subject
// ---------------------------------------------------------------------------
import { fadedIn, muted, nextId } from "./scene-kit.js";

// The furniture of each place, 230 × 80 (x 200 to 430): `{day|night}` where the two differ. Drawn in full colour here,
// muted towards the wall by decorSvg().
export const DECOR_PARTS = {
  none: `<rect x="236" y="16" width="34" height="26" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M238 40l9 -12l7 7l5 -5l9 10Z" fill="#8fcb9f"/>
    <circle cx="261" cy="24" r="3" fill="#ffc933"/>
    <rect x="240" y="58" width="60" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <path d="M246 62v18M294 62v18" stroke="{#a57a4e|#5b4130}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M264 58q-5 -8 0 -12h6q5 4 0 12Z" fill="#e8705a"/>
    <g transform="translate(314 80)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="{#4aa564|#2f7a4e}"/>
    <path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="{#2f8048|#235e3b}" stroke-width=".8" fill="none"/>
    <path d="M-7 -11H7L5 0H-5Z" fill="{#d0744a|#8a4a2c}"/>
    <rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="{#e08a5e|#9b5635}"/>
    </g>`,
  living: `<g transform="translate(226 81) scale(0.94)"><ellipse cx="35" cy="0" rx="38" ry="2" fill="#000" opacity=".16"/>
    <path d="M8 -4v4M62 -4v4" stroke="{#7a5438|#3c2b20}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8 -28Q8 -33 13 -33H57Q62 -33 62 -28V-10H8Z" fill="{#6da0cb|#4d7094}"/>
    <path d="M35 -32V-15" stroke="{#3f709c|#2a4058}" stroke-width="1"/>
    <rect x="8" y="-17" width="54" height="10" rx="2.5" fill="{#7fb0d8|#5a7fa8}"/>
    <path d="M35 -17v10M10 -7.5H60" stroke="{#3f709c|#2a4058}" stroke-width="1"/>
    <path d="M0 -18Q0 -23 5 -23Q10 -23 10 -18V-4H2Q0 -4 0 -6ZM60 -18Q60 -23 65 -23Q70 -23 70 -18V-6Q70 -4 68 -4H60Z" fill="{#6da0cb|#4d7094}" stroke="{#3f709c|#2a4058}" stroke-width=".7"/>
    <rect x="13" y="-28" width="13" height="12" rx="2.5" fill="#ffd166" transform="rotate(-8 19 -22)" opacity="{1|0.75}"/>
    </g><rect x="234" y="12" width="26" height="20" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M236 30l8 -9l5 5l4 -4l6 8Z" fill="#8fcb9f"/>
    <g transform="translate(306 80)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="{#4aa564|#2f7a4e}"/>
    <path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="{#2f8048|#235e3b}" stroke-width=".8" fill="none"/>
    <path d="M-7 -11H7L5 0H-5Z" fill="{#d0744a|#8a4a2c}"/>
    <rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="{#e08a5e|#9b5635}"/>
    </g><rect x="264" y="18" width="18" height="14" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <circle cx="273" cy="25" r="4" fill="#ff8a5c"/>`,
  bedroom: `<rect x="222" y="38" width="8" height="42" fill="{#a87447|#5b4130}" rx="2"/>
    <rect x="226" y="60" width="92" height="14" fill="{#8fa8e8|#4a5a94}" rx="3"/>
    <rect x="228" y="54" width="28" height="10" fill="#fff" rx="4"/>
    <path d="M254 56h60q5 0 5 6v8h-65Z" fill="{#5f7fd8|#38488a}"/>
    <path d="M254 63q30 5 65 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>
    <rect x="226" y="73" width="92" height="3" fill="{#a87447|#5b4130}" rx="1"/>
    <path d="M230 76v4M315 76v4" stroke="{#8a5a34|#3d2b1f}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="236" y="12" width="34" height="22" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <circle cx="253" cy="23" r="6" fill="#c9b8ff"/>`,
  kids: `<path d="M218 6Q262 18 330 6" stroke="{#c9a27a|#7a6a58}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M226 10h9l-4.5 8Z" fill="#ff7a90"/>
    <path d="M241 12h9l-4.5 8Z" fill="#ffc531"/>
    <path d="M256 13h9l-4.5 8Z" fill="#3fb8e8"/>
    <path d="M271 13h9l-4.5 8Z" fill="#6bb04f"/>
    <path d="M286 12h9l-4.5 8Z" fill="#ff7a90"/>
    <path d="M301 11h9l-4.5 8Z" fill="#ffc531"/>
    <path d="M316 9h9l-4.5 8Z" fill="#3fb8e8"/>
    <rect x="224" y="30" width="4" height="50" fill="{#e8705a|#8f4538}" rx="1"/>
    <rect x="286" y="30" width="4" height="50" fill="{#e8705a|#8f4538}" rx="1"/>
    <rect x="226" y="42" width="62" height="6" fill="{#e8705a|#8f4538}" rx="1"/>
    <rect x="228" y="37" width="58" height="6" fill="#ffd98a" rx="2"/>
    <rect x="230" y="34" width="14" height="6" fill="#fff" rx="2.5"/>
    <rect x="226" y="68" width="62" height="6" fill="{#e8705a|#8f4538}" rx="1"/>
    <rect x="228" y="63" width="58" height="6" fill="#9fdcf5" rx="2"/>
    <rect x="230" y="60" width="14" height="6" fill="#fff" rx="2.5"/>
    <path d="M280 32V80M272 32V80M272 42h8M272 52h8M272 62h8M272 72h8" stroke="{#b9503d|#6b3027}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="298" y="68" width="12" height="12" fill="#3fb8e8" rx="1.5"/>
    <text x="304" y="77.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">A</text><rect x="310" y="68" width="12" height="12" fill="#ffc531" rx="1.5"/>
    <text x="316" y="77.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">B</text><circle cx="304" cy="62" r="6" fill="#ff7a5c"/>`,
  kitchen: `<rect x="226" y="6" width="20" height="22" fill="{#a6cad4|#4b6a7d}" rx="1"/>
    <rect x="228" y="8" width="16" height="18" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <circle cx="242" cy="23" r=".9" fill="#fff"/>
    <rect x="248" y="6" width="20" height="22" fill="{#a6cad4|#4b6a7d}" rx="1"/>
    <rect x="250" y="8" width="16" height="18" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <circle cx="264" cy="23" r=".9" fill="#fff"/>
    <rect x="270" y="6" width="20" height="22" fill="{#a6cad4|#4b6a7d}" rx="1"/>
    <rect x="272" y="8" width="16" height="18" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <circle cx="286" cy="23" r=".9" fill="#fff"/>
    <rect x="222" y="55" width="104" height="25" fill="{#a6cad4|#4b6a7d}"/>
    <rect x="219" y="52" width="110" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <rect x="226" y="59" width="22" height="20" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <path d="M233 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="251" y="59" width="22" height="20" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <path d="M258 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="276" y="59" width="22" height="20" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <path d="M283 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="301" y="59" width="22" height="20" fill="{#8fb8c4|#3f5a6b}" rx="1"/>
    <path d="M308 62.5h8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="277" y="59" width="22" height="20" fill="#2c3642" rx="1.5"/>
    <rect x="280" y="65" width="16" height="10" fill="#ff9d4a" rx="1"/>
    <rect x="279" y="49.5" width="18" height="2.5" fill="#20262e" rx="1"/>
    <rect x="282" y="42" width="12" height="8" fill="#e2503c" rx="1.5"/>
    <rect x="281" y="40.5" width="14" height="2.2" fill="#c23d2b" rx="1"/>
    <path d="M286 38q-2 -3 0 -5M291 38q-2 -3 0 -5" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M236 52V44q0 -4 5 -4t5 4" stroke="#8b98a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  dining: `<rect x="230" y="12" width="30" height="22" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M232 32l9 -10l6 6l4 -4l7 8Z" fill="#e8a07a"/>
    <ellipse cx="276" cy="58" rx="42" ry="3" fill="{#c99a68|#7a5a40}"/>
    <rect x="234" y="58" width="84" height="2.6" fill="{#a57a4e|#5b4130}" rx="1"/>
    <path d="M276 60v18M262 79h28" stroke="{#a57a4e|#5b4130}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M224 42V79M224 60h13V79" stroke="{#8a6038|#6b4d35}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M328 42V79M328 60h-13V79" stroke="{#8a6038|#6b4d35}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M268 56h16q-1 -6 -8 -6t-8 6Z" fill="#fff"/>
    <circle cx="273" cy="50" r="3" fill="#e2574c"/>
    <circle cx="279" cy="49.5" r="3" fill="#f2b03d"/>
    <path d="M296 49h9v5q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#4f86c6"/>
    <path d="M305 50.5q3.5 0 0 4" stroke="#4f86c6" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bathroom: `<path d="M224 54h76v10q0 13 -12 13h-52q-12 0 -12 -13Z" fill="{#fff|#aeb8c6}" stroke="#c3ccd6"/>
    <rect x="220" y="51" width="84" height="5" fill="{#fff|#c4cdd8}" rx="2.5" stroke="#c3ccd6" stroke-width=".8"/>
    <path d="M232 77v3M292 77v3" stroke="#8b98a8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M232 51V26q0 -5 6 -5h6" stroke="#8b98a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M240 21h10l2 5h-14Z" fill="#8b98a8"/>
    <path d="M241 29v14M245 30v15M249 29v14" stroke="#7cc4ee" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.5 3"/>
    <circle cx="258" cy="49" r="6" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/>
    <circle cx="268" cy="47" r="7" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/>
    <circle cx="279" cy="49" r="6" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/>
    <circle cx="288" cy="50" r="4" fill="#fff" opacity=".92" stroke="#cfe6f2" stroke-width=".6"/>
    <rect x="268" y="12" width="28" height="22" fill="{#cfeafb|#3c5678}" rx="10" stroke="#fff" stroke-width="1.6"/>`,
  toilets: `<rect x="240" y="28" width="28" height="24" fill="{#fff|#c4cdd8}" rx="3" stroke="#b9c5d1"/>
    <rect x="250" y="25" width="8" height="3" fill="#8b98a8" rx="1"/>
    <path d="M234 54h40q1 14 -12 18l2 8h-20l2 -8q-13 -4 -12 -18Z" fill="{#fff|#c4cdd8}" stroke="#b9c5d1"/>
    <rect x="232" y="51" width="44" height="4.5" fill="{#eef2f5|#aeb8c6}" rx="2.2" stroke="#b9c5d1" stroke-width=".8"/>
    <rect x="290" y="48" width="5" height="5" fill="#8b98a8" rx="1"/>
    <circle cx="298" cy="54" r="7" fill="#fff" stroke="#c3ccd6"/>
    <circle cx="298" cy="54" r="2.2" fill="#c99a68"/>
    <rect x="296" y="58" width="9" height="12" fill="#fff" stroke="#c3ccd6" stroke-width=".7"/>
    <rect x="222" y="10" width="46" height="3" fill="{#c99a68|#7a5a40}" rx="1"/>
    <rect x="228" y="3" width="8" height="7" fill="#6bb04f" rx="1"/>
    <rect x="240" y="2" width="7" height="8" fill="#ff8a5c" rx="1"/>
    <rect x="310" y="60" width="10" height="20" fill="{#dfe5ea|#8b98a8}" rx="3"/>
    <path d="M315 60V44" stroke="#a57a4e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  hallway: `<rect x="228" y="14" width="20" height="24" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M230 36l6 -9l4 4l3 -3l4 8Z" fill="#e2574c"/>
    <circle cx="242" cy="21" r="2.2" fill="#ffd166"/>
    <rect x="254" y="10" width="20" height="24" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M256 32l6 -9l4 4l3 -3l4 8Z" fill="#4f86c6"/>
    <circle cx="268" cy="17" r="2.2" fill="#ffd166"/>
    <rect x="280" y="16" width="20" height="24" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.6"/>
    <path d="M282 38l6 -9l4 4l3 -3l4 8Z" fill="#6bb04f"/>
    <circle cx="294" cy="23" r="2.2" fill="#ffd166"/>
    <rect x="236" y="56" width="66" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <path d="M242 60v20M296 60v20" stroke="{#a57a4e|#5b4130}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M262 56q-5 -8 0 -13h6q5 5 0 13Z" fill="#4fb3a4"/>
    <path d="M265 43q-4 -8 -8 -9M265 43v-12M265 43q4 -8 8 -9" stroke="#4aa564" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="278" y="51" width="14" height="5" fill="#8f6bd0" rx="1"/>
    <ellipse cx="270" cy="79.5" rx="44" ry="1.5" fill="#e8705a"/>`,
  entry: `<rect x="224" y="10" width="42" height="70" fill="{#fff|#a5b0bd}" rx="1"/>
    <rect x="228" y="14" width="34" height="66" fill="{#357d75|#224d45}"/>
    <rect x="236" y="19" width="18" height="14" fill="{#bfe2f7|#ffd86b}" rx="0.6" stroke="{#fff|#a5b0bd}" stroke-width="1.6"/>
    <path d="M245 19V33M236 26H254" stroke="{#fff|#a5b0bd}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="233" y="40" width="10" height="30" fill="#000" rx="1" opacity=".14"/>
    <rect x="247" y="40" width="10" height="30" fill="#000" rx="1" opacity=".14"/>
    <circle cx="257" cy="50" r="1.9" fill="#ffd257"/>
    <rect x="274" y="18" width="42" height="4" fill="{#a87447|#6b4d35}" rx="1"/>
    <path d="M278 23q4 -3 8 0l3 24h-14Z" fill="#d9574a"/>
    <path d="M292 23q4 -3 8 0l3 24h-14Z" fill="#f2b03d"/>
    <path d="M304 23q4 -3 8 0l3 24h-14Z" fill="#4f86c6"/>
    <rect x="276" y="66" width="40" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <path d="M280 70v10M312 70v10" stroke="{#a57a4e|#5b4130}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M284 80v-4h5l5 2.5q1 1 1 1.5Z" fill="#fff" stroke="#b9c5d1" stroke-width=".6"/>
    <path d="M298 80v-4h5l5 2.5q1 1 1 1.5Z" fill="#fff" stroke="#b9c5d1" stroke-width=".6"/>
    <rect x="228" y="79" width="34" height="2" fill="{#7a6a55|#4a4034}" rx="1"/>`,
  office: `<rect x="224" y="56" width="100" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <path d="M230 60v20M318 60v20" stroke="{#a57a4e|#5b4130}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="292" y="60" width="24" height="18" fill="{#f3f5f7|#59667a}" rx="1"/>
    <path d="M300 66h8M300 72h8" stroke="#8b98a8" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="246" y="28" width="46" height="25" fill="#1c2330" rx="2"/>
    <rect x="248" y="30" width="42" height="20.5" fill="#4365b4" rx="1"/>
    <path d="M252 36h14M252 40h24M252 44h10" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
    <rect x="265" y="53" width="8" height="3" fill="#59636f"/>
    <rect x="224" y="12" width="42" height="3" fill="{#a87447|#6b4d35}" rx="1"/>
    <rect x="228" y="2" width="5" height="10" fill="#e2574c" rx="0.6"/>
    <rect x="234" y="4" width="5" height="8" fill="#4f86c6" rx="0.6"/>
    <rect x="240" y="1" width="5" height="11" fill="#f2b03d" rx="0.6"/>
    <rect x="246" y="3" width="5" height="9" fill="#6bb04f" rx="0.6"/>
    <path d="M232 48h9v5q0 3 -3 3h-3q-3 0 -3 -3Z" fill="#ef7a5a"/>
    <path d="M241 49.5q3.5 0 0 4" stroke="#ef7a5a" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="236" y="64" width="20" height="3" fill="#24303d" rx="1.5"/>
    <path d="M246 67v10M238 79h16" stroke="#24303d" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  laundry: `<rect x="224" y="40" width="31" height="40" fill="{#edf1f5|#95a0af}" rx="2.5" stroke="#b3bfca"/>
    <rect x="227" y="43" width="11" height="4" fill="#24303d" rx="1"/>
    <circle cx="249" cy="45" r="1.7" fill="#8b98a8"/>
    <circle cx="239.5" cy="63" r="10.5" fill="{#eef2f6|#c4cdd8}" stroke="#9fabb7" stroke-width="1.4"/>
    <circle cx="239.5" cy="63" r="7.5" fill="#24405f"/>
    <path d="M232 64q4 -3 7.5 0t7.5 0a7.5 7.5 0 0 1 -15 0Z" fill="#58c1ff"/>
    <rect x="258" y="40" width="31" height="40" fill="{#edf1f5|#95a0af}" rx="2.5" stroke="#b3bfca"/>
    <rect x="261" y="43" width="11" height="4" fill="#24303d" rx="1"/>
    <circle cx="283" cy="45" r="1.7" fill="#8b98a8"/>
    <circle cx="273.5" cy="63" r="10.5" fill="{#eef2f6|#c4cdd8}" stroke="#9fabb7" stroke-width="1.4"/>
    <circle cx="273.5" cy="63" r="7.5" fill="#24405f"/>
    <path d="M266 64q4 -3 7.5 0t7.5 0a7.5 7.5 0 0 1 -15 0Z" fill="#ffb36b"/>
    <rect x="222" y="22" width="70" height="3" fill="{#c99a68|#7a5a40}" rx="1"/>
    <rect x="228" y="10" width="9" height="12" fill="#3fb8e8" rx="2"/>
    <rect x="230.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/>
    <rect x="240" y="10" width="9" height="12" fill="#ff7a90" rx="2"/>
    <rect x="242.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/>
    <rect x="252" y="10" width="9" height="12" fill="#ffc531" rx="2"/>
    <rect x="254.5" y="7" width="4" height="3" fill="#fff" rx="0.8"/>
    <rect x="268" y="14" width="20" height="8" fill="#8fd0b0" rx="2"/>
    <path d="M296 62h28l-3 18h-22Z" fill="{#c99a68|#7a5a40}"/>
    <path d="M298 68h24M299 74h22" stroke="{#a57a4e|#5b4130}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M298 62q2 -8 9 -5q4 -5 9 0q6 -1 6 5Z" fill="#fff"/>`,
  loggia: `{|<g fill="#fff" opacity=".8"><circle cx="262" cy="30" r=".7"/>
    <circle cx="292" cy="36" r=".8"/>
    <circle cx="238" cy="33" r=".6"/>
    <circle cx="306" cy="31" r=".7"/>
    </g>}<g transform="translate(270 35) scale(.55)" fill="{#fff|#485c7e}"><circle cx="-14" cy="0" r="7"/>
    <circle cx="-4" cy="-6" r="9.5"/>
    <circle cx="9" cy="-3" r="8"/>
    <rect x="-21" y="-1" width="39" height="8" rx="4"/>
    </g><path d="M200 74Q222 60 262 64T330 60V80H200Z" fill="{#b9dba9|#24485a}"/>
    <path d="M200 78Q240 69 280 71T330 68V80H200Z" fill="{#98cc7c|#23503f}"/>
    <path d="M220 52H316M220 76H316" stroke="{#425974|#7b8fa8}" stroke-width="2.6"/>
    <path d="M230 52V76M241 52V76M252 52V76M263 52V76M274 52V76M285 52V76M296 52V76M307 52V76" stroke="{#425974|#7b8fa8}" stroke-width="1.3"/>
    <path d="M220 8L227 17V80H220Z" fill="{#d3d1cd|#363d4b}"/>
    <rect x="220" y="7" width="98" height="10" fill="{#a67e55|#654c37}"/>
    <path d="M220 12H318" stroke="{#7d5a39|#443224}" stroke-width=".8"/>
    <rect x="315" y="0" width="160" height="80" fill="{#f3f0ea|#434b5b}"/>
    <path d="M315 8V80" stroke="{#d3d1cd|#363d4b}" stroke-width="1.6"/>
    <rect x="208" y="0" width="270" height="8" fill="{#fbfaf7|#525b6c}"/>
    <path d="M208 8H480" stroke="{#d3d1cd|#363d4b}"/>
    <rect x="209" y="6" width="12" height="74" fill="{#fbfaf7|#525b6c}"/>
    <rect x="207" y="75" width="16" height="5" rx=".8" fill="{#c9c9cb|#6d7689}"/>
    <path d="M223 15Q252 36 270 19Q296 32 314 16" stroke="{#644937|#8a6a50}" fill="none"/>
    <circle cx="227" cy="18" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="227" cy="18" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="227" cy="18" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="240" cy="24" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="240" cy="24" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="240" cy="24" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="254" cy="26" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="254" cy="26" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="254" cy="26" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="268" cy="22" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="268" cy="22" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="268" cy="22" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="282" cy="23" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="282" cy="23" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="282" cy="23" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="296" cy="25" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="296" cy="25" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="296" cy="25" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <circle cx="309" cy="20" r="{|7" fill="#ffd257" opacity=".2"/>
    <circle cx="309" cy="20" r="4.2" fill="#ffd257" opacity=".3"/>
    <circle cx="309" cy="20" r="}2.2" fill="{#ffe9a8|#fff6d0}" stroke="{#c99a4a|none}" stroke-width=".5"/>
    <rect x="240" y="77" width="84" height="3" rx="1.5" fill="{#e0762f|#a5562a}"/>
    <path d="M243 78.5H321" stroke="#ffddb7" stroke-width=".8" stroke-dasharray="3 3"/>
    <g transform="translate(232 80) scale(.95)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="{#4aa564|#2f7a4e}"/>
    <path d="M-7 -11H7L5 0H-5Z" fill="{#e0762f|#a5562a}"/>
    <rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="{#ef8f4c|#b9683a}"/>
    </g><g transform="translate(244 0)"><path d="M8 72L5 79M42 72L45 79" stroke="{#a87a4c|#6b5039}" stroke-width="3.4" stroke-linecap="round"/>
    <rect y="43" width="48" height="31" rx="9" fill="{#9d49bf|#69408a}"/>
    <rect x="6" y="60" width="41" height="11" rx="5" fill="{#b562d6|#7e4fa0}" stroke="{#d9a0ee|#b98ad0}"/>
    <rect y="54" width="10" height="20" rx="4" fill="{#9d49bf|#69408a}" stroke="{#8a3aad|#55327a}" stroke-width=".6"/>
    <g transform="rotate(-10 23 54)"><rect x="15" y="47" width="17" height="14" rx="3.5" fill="{#12a594|#0f8577}"/>
    <path d="M19 54l4.5 -4l4.5 4l-4.5 4Z" fill="none" stroke="#fff" opacity=".7"/>
    </g></g><path d="M309 65V77M302 77.5H316" stroke="{#425974|#7b8fa8}" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="296" y="62" width="26" height="4" rx="1.8" fill="{#a87a4c|#6b5039}"/>
    <rect x="304" y="56" width="7" height="6" rx="1" fill="#fff"/>
    <path d="M311 57.5q3 0 0 3" fill="none" stroke="#fff" stroke-width="1.1"/>`,
  garage: `<rect x="222" y="14" width="78" height="3" fill="{#8b98a8|#59667a}" rx="1"/>
    <rect x="226" y="4" width="11" height="10" fill="#e2574c" rx="1"/>
    <rect x="240" y="4" width="11" height="10" fill="#f2b03d" rx="1"/>
    <rect x="254" y="4" width="11" height="10" fill="#4f86c6" rx="1"/>
    <path d="M272 14V6M280 14V4M288 14V7" stroke="#59636f" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="270" y="2" width="5" height="5" fill="#59636f" rx="1"/>
    <g transform="translate(218 80) scale(0.92)"><ellipse cx="52" cy="0" rx="54" ry="2.4" fill="#000" opacity=".28"/>
    <path d="{|M101 -17L142 -14V-1L103 -12Z" fill="#ffe9a8"/>
    <path d="}M14 -37.5H53" fill="none" stroke="{#5a6673|#8b98a8}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M18 -37.5v2M49 -37.5v2" stroke="{#5a6673|#8b98a8}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M2 -8Q0 -9 .6 -13L2 -21Q2.5 -24 5 -26L10.5 -33.5Q12 -35.8 15.5 -36H50Q55 -36 59 -33L72.5 -23.5Q90 -22 97.5 -18.5Q102.5 -16 103 -11.5L103.2 -8Q103.2 -5.5 100.5 -5.5H4.5Q2 -5.5 2 -8Z" fill="{#3079b7|#2b6299}"/>
    <path d="M8.5 -24L13.5 -31.8Q14.3 -33 16 -33H28.5V-23.5H9.5Q8 -23.5 8.5 -24ZM30.8 -33H46.5V-23.5H30.8ZM48.8 -33H50.5Q54 -33 56.5 -31.2L66.5 -24Q66.8 -23.5 66 -23.5H48.8Z" fill="{#bad8ee|#ecc985}"/>
    <path d="M15 -33h5l-4 9.5h-5.5ZM37 -33h4.5l-4 9.5H33ZM53 -32.7l3.5 1.6l-3 7.6h-4Z" fill="#fff" opacity=".35"/>
    <path d="M4 -20.5Q50 -22.5 97 -17" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>
    <path d="M29.6 -23.5V-8M47.7 -23.5V-7.5M66 -23Q68 -16 66 -7.5" stroke="#08233f" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>
    <rect x="33" y="-19.3" width="5" height="1.5" fill="{#dfe9f2|#b9c7d6}" rx="0.7"/>
    <rect x="51" y="-19.3" width="5" height="1.5" fill="{#dfe9f2|#b9c7d6}" rx="0.7"/>
    <path d="M63 -25.5q4.5 -1.5 5 1.5q0 1.5 -1.5 1.5h-3.5Z" fill="{#164f86|#173e69}"/>
    <path d="M3 -10H101.5Q103.2 -9 103.2 -7.5Q103 -4.5 100 -4.5H5Q2 -4.5 2 -7.5Z" fill="#2a323c"/>
    <path d="M9 -5a11 11 0 0 1 22 0ZM73 -5a11 11 0 0 1 22 0Z" fill="#12171d"/>
    <path d="M94.5 -19.5q5.5 1.8 7.3 5.2l-7.8 -1.3q-2 -2.5 .5 -3.9Z" fill="{#fffbe6|#fff2b8}"/>
    <path d="M2 -21l4.5 .3q.8 2.7 -1.3 4l-4 .2Z" fill="#e5383b"/>
    <circle cx="20" cy="-8.5" r="8.5" fill="#1b2027"/>
    <circle cx="20" cy="-8.5" r="5.7" fill="{#d3dae1|#a3aebb}"/>
    <circle cx="20" cy="-8.5" r="4.6" fill="#4b5560"/>
    <rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(0 20 -8.5)"/>
    <rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(72 20 -8.5)"/>
    <rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(144 20 -8.5)"/>
    <rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(216 20 -8.5)"/>
    <rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(288 20 -8.5)"/>
    <circle cx="20" cy="-8.5" r="1.5" fill="#59636f"/>
    <circle cx="84" cy="-8.5" r="8.5" fill="#1b2027"/>
    <circle cx="84" cy="-8.5" r="5.7" fill="{#d3dae1|#a3aebb}"/>
    <circle cx="84" cy="-8.5" r="4.6" fill="#4b5560"/>
    <rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(0 84 -8.5)"/>
    <rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(72 84 -8.5)"/>
    <rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(144 84 -8.5)"/>
    <rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(216 84 -8.5)"/>
    <rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="{#e8edf1|#b9c3ce}" transform="rotate(288 84 -8.5)"/>
    <circle cx="84" cy="-8.5" r="1.5" fill="#59636f"/>
    </g><path d="M322 80V52M328 80V56" stroke="#8b98a8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M316 52h12l-2 -8h-8Z" fill="#8b98a8"/>`,
  d_room: `<rect x="230" y="14" width="34" height="26" fill="{#fff|#8b95a6}" rx="1" stroke="#c99a68" stroke-width="1.8"/>
    <path d="M232 38l10.2 -12.48l6.8 5.72l6.12 -5.2l8.5 11.96Z" fill="#8fcb9f"/>
    <circle cx="254.48" cy="21.8" r="2.86" fill="#ffc933"/>
    <rect x="228" y="56" width="40" height="24" fill="{#b98250|#5b4130}" rx="1"/>
    <rect x="226" y="53" width="44" height="4" fill="{#c99a68|#7a5a40}" rx="1"/>
    <path d="M248 58v22M238 66h4M254 66h4" stroke="{#8a5a34|#3d2b1f}" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="233" y="44" width="5" height="9" fill="#4f86c6" rx="1"/>
    <path d="M252 53q-4 -7 0 -11h5q4 4 0 11Z" fill="#e8705a"/>
    <g transform="translate(290 80)"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="{#4aa564|#2f7a4e}"/>
    <path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="{#2f8048|#235e3b}" stroke-width=".8" fill="none"/>
    <path d="M-7 -11H7L5 0H-5Z" fill="{#d0744a|#8a4a2c}"/>
    <rect x="-8" y="-13" width="16" height="3.2" rx="1" fill="{#e08a5e|#9b5635}"/>
    </g>`,
};

// The furniture of a place, muted, fading in after the text (`fade`), with a clearing behind the subject (`clear`:
// x, y and the two radii).
export const decorSvg = (k, name, dx = 0, m = undefined, clear = [344, 36, 82, 38], fade = true) => {
  const parts = DECOR_PARTS[name].replace(/\{([^{}|]*)\|([^{}|]*)\}/g, k("$1", "$2"));
  let g = `<g transform="translate(${dx} 0)">${muted(k, parts, m ?? undefined)}</g>`;
  if (fade) g = fadedIn(g);
  if (!clear) return g;
  const id = nextId();
  const [x, y, rx, ry] = clear;
  return `${g}<radialGradient id="${id}"><stop offset="0" stop-color="${k.wall}" stop-opacity=".95"/><stop offset=".62" stop-color="${k.wall}" stop-opacity=".8"/><stop offset="1" stop-color="${k.wall}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
};
