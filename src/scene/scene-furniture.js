// ---------------------------------------------------------------------------
// The furniture of the room types, kept quiet behind the subject
// ---------------------------------------------------------------------------
import { fadedIn, muted, nextId } from "./scene-kit.js";

// The city car, seen from the side, its nose to the right: a paint and a path each, from back to front, in a frame of its
// own (x 53 to 490, wheels on y = 288). No gradient, no clip and no id: several pictures share a page safely.
const RC_CITY_CAR = [
  ["#0c1726", "M138 84L139 84 156 114Q217 111 269 113C304 114 313 126 369 158L374 159 376 161Q413 165 447 173Q468 177 476 190L485 202 488 213 487 218Q491 228 485 244L487 251 490 256 490 258 467 263 454 261C449 277 434 288 415 288Q392 288 382 273L369 269 366 265 338 265 333 266 185 265 162 265 159 270 146 274Q134 288 115 288C95 288 81 276 76 255L69 254Q56 246 54 239L52.5 213 62 206 63 187 61 186 63 181 72 170 82 156 94 147 99 147 114 132 127 123 108 125Q102 121 132 117L154 114Z"],
  ["#34ab4b", "M295 117 288.6 115.2 282.6 114.1 276.1 113.4 261.5 112.7 246.3 112.4 222.8 112.2 198.4 112.5 181.7 112.9 156 114 153.7 110 151.9 110 154 114 132 117Z"],
  ["#2aa349", "M305.4 121.1 299.9 118.7 294.3 116.8 291.5 116 139.3 116 124.2 118.1 115.2 119.9 109.5 121.6 108.3 122.1 107.3 123 309.4 123Z"],
  ["#209a47", "M320.3 129 307.3 122 108.6 122 107.5 122.7 107.1 123.3 107 123.9 107.3 124.4 108 125 127 123 118.3 129Z"],
  ["#169245", "M330.4 135 318.6 128 119.8 128 114 132 111 135Z"],
  ["#159444", "M340.3 141 328.7 134 112 134 105 141Z"],
  ["#199a43", "M350.2 147 338.6 140 106 140 99 147Z"],
  ["#1c9f43", "M360.4 153 348.5 146 100 146 99 147 94 147 86 153Z"],
  ["#1fa542", "M369 158 358.6 152 87.3 152 82 156 79.9 159 374 159Z"],
  ["#2baf45", "M406.1 165 386.5 162.2 376 161 374 159 369 158 80.6 158 75.6 165Z"],
  ["#41be4b", "M438.1 171 417.3 166.9 399.5 164 76.3 164 71.2 171Z"],
  ["#55cd51", "M457.9 176 452.7 174.3 449.9 173.6 433.5 170 72 170 66.3 177 460.3 177Z"],
  ["#3fc24b", "M470 183 466.8 180.5 462.6 178.1 457.9 176 67.1 176 63 181 62.2 183Z"],
  ["#28b745", "M475.3 189 472 184.8 468.8 182 62.6 182 61 186 63 187 62.9 189Z"],
  ["#18ad41", "M479.8 195 474.6 188 62.9 188 62.6 195Z"],
  ["#16a841", "M479 194 62.6 194 62.3 201 484.2 201Z"],
  ["#14a340", "M485 202 483.5 200 62.3 200 62 206 60.6 207 486.4 207Z"],
  ["#139e40", "M486.1 206 62 206 52.9 212.7 52.9 213 488 213Z"],
  ["#119940", "M487 218 488 213 487.7 212 53.9 212 52.9 212.7 53.1 219 487.4 219Z"],
  ["#0f9440", "M53.2 225 488.5 225 487.9 221 487 218 53 218Z"],
  ["#0e8f3f", "M53.5 231 488.3 231 488.6 225.9 488.4 224 53.2 224Z"],
  ["#0c8a3f", "M53.9 237 487.2 237 488 233.3 488.4 230 53.5 230Z"],
  ["#0a853f", "M54 239 54.8 241 56 243 485.4 243 487.5 236 53.8 236Z"],
  ["#09803f", "M55.4 242 57.7 245.2 61.8 249 486.4 249 485 244 485.7 242Z"],
  ["#077b3e", "M60.6 248 65.5 251.7 69 254 76 255 162.1 255 193 253 304.3 255 489.4 255 487 251 486.1 248Z"],
  ["#05763e", "M76 255 77.6 260.5 177.6 254 69 254ZM360 256 485.9 258.9 490 258 490 256 488.8 254 248.7 254Z"],
  ["None", "M77.6 260.5 84.9 260 77.4 260Z"],
  ["#112334", "M155 117 159 117 157.2 113.9 156 114 139 84 138 84 154 114 153.4 114.1Z"],
  ["#112134", "M117.5 124 127 123 125.6 124 126 124 102 144 99 147 98.4 147 90 154 116 156 151 126 292 130 297 131.2 303.3 133.5 315.5 139.2 330.8 147.7 342.7 154.7 356 163 369 162 318 130 314.9 128.2 308.5 125 302.2 122.4 299 121.2 292.5 119.4 286.1 118.1 282.8 117.6 276.3 117.1 241.6 116.2 212.6 115.9 185.9 116.3 161.7 117.3 139.7 118.9 120.2 121.2 107.1 123.3 107 123.9 107.1 124Z"],
  ["#a2e779", "M124.7 119.4 135 118.3 145.7 117.3 168.1 115.8 191.9 114.8 204.3 114.5 230.3 114.3 257.7 114.6 275.9 115.1 279.7 115.3 287.1 116.1 290.7 116.8 297.5 118.5 300.7 119.5 303.9 120.7 307 122.1 310 123.5 312.9 125.1 315.7 126.9 318.5 128.9 370.5 160.9 371.5 159.1 370 158.2 369 158 357.7 151.4 323.7 131 317.2 127.2 311.1 123.9 305.4 121.1 299.9 118.7 294.3 116.8 288.6 115.2 282.6 114.1 276.1 113.4 269 113 257.8 112.6 243.9 112.4 217.1 112.3 204.3 112.5 179.7 113.3 156.5 114.5 141.4 115.7 127.9 117.6 120.8 118.7 115.2 119.9 110.3 121.3Z"],
  ["#24434c", "M98 148L124 126 146 124 117 149Z"],
  ["#1c3149", "M124 159L126 153 148 128Q152 123 161 123L266 122Q289 122 306 132L355 164 331 166Z"],
  ["#0c1828", "M331 167 355.1 165 355.5 164.8 355.9 164.5 356 164 355.9 163.5 355.5 163.2 306.5 131.2 301.5 128.5 296.1 126.2 290.6 124.3 287.7 123.5 281.9 122.3 278.8 121.8 275.7 121.5 269.3 121.1 266 121 161 122 157.3 122.2 154.9 122.7 152.9 123.3 151 124.2 149.4 125.3 147.9 126.6 125.2 152.3 123.1 158.7 123 159.1 123.2 159.6 123.5 159.9 124 160ZM126.9 153.5 149.3 128 151.2 126.4 152.8 125.5 154.5 124.9 156.5 124.4 158.6 124.1 161 124 269.2 123.1 275.5 123.5 278.5 123.8 284.4 124.8 287.3 125.5 292.8 127.1 295.4 128 300.6 130.2 305.5 132.9 352 163.2 331 165 125.4 158Z"],
  ["#172238", "M126 157L148 130 150 158ZM212 123H240L247 162H218Z"],
  ["#668291", "M159 157L178 134H193L177 158ZM264 160L284 132 296 135 276 161Z", 0.43],
  ["#91d587", "M333 165.5 120 158.5 120 159.5 333 166.5Z"],
  ["#a3e672", "M79 171Q147 168 160 178L182 194Q186 186 203 188L365 195Q421 174 468 203Q452 183 422 181L327 176 115 170Z", 0.5],
  ["#cdf5ac", "M93.9 171.8 105.1 172.1 119.8 172.8 124.2 173.2 132 174.1 138.8 175.3 141.8 176 142.2 174 135.9 172.7 132.3 172.1 124.4 171.2 115.3 170.5 99.7 169.9 87.9 169.8 75 170 75 172ZM397.3 180.3 414.1 181.7 421.4 182.5 428.1 183.5 434.1 184.5 439.4 185.7 444 186.9 447.8 188.2 451 189.7 453.5 191.1 455.3 192.8 456.7 191.2 454.6 189.5 452 187.9 448.5 186.4 444.5 185 439.8 183.7 434.4 182.6 428.4 181.5 421.7 180.6 414.3 179.7 406.2 179 388 177.8 367 177 367 179 377.8 179.3Z"],
  ["#108643", "M160 253 161 221 148 202 140.8 198.5 133.8 195.7 127 193.6 120.3 192.2 113.9 191.5 107.6 191.5 101.5 192.2 95.6 193.7 89.9 195.8 84.3 198.6 79 202.2 73.8 206.4 68.8 211.4 64 217 64 250.7 67.4 253ZM468 255 468 226 450 203 442.9 199.2 436 196.2 429.2 194 422.6 192.5 416.1 191.7 409.7 191.7 403.5 192.5 397.4 194 391.5 196.3 385.7 199.3 380.1 203.1 374.6 207.7 369.2 212.9 364 219 364 255Z"],
  ["#115335", "M120.7 159 119.6 162.2 118.7 165.2 118 168.3 117.4 171.4 117.1 174.4 117 177.5 117.1 180.5 117.4 183.5 117.8 186.4 118.5 189.4 119.4 192.3 120.4 195.2 121.6 194.8 120.5 191.9 119.7 189.1 119.1 186.2 118.6 183.3 118.3 180.4 118.3 177.5 118.4 174.5 118.7 171.6 119.2 168.6 119.9 165.6 120.8 162.5 121.8 159.5 123.1 156.4 124.6 153.3 123.4 152.7 122 155.9ZM235.9 179.7 237.1 190 237.5 195.5 238.1 207.3 238.2 213.6 238.2 227 238 234.1 237.4 249 238.6 249 239.3 234.1 239.5 227 239.5 213.6 239.1 201.2 238.3 189.9 237.8 184.5 236.4 174.7 235.6 170.1 224.6 120.9 223.4 121.1 234.3 170.4ZM362.2 177.4 363.4 182.3 364.2 187.8 364.6 194 364.6 200.9 364.3 208.4 363.5 216.6 362.3 225.4 360.7 234.9 358.8 245.1 356.4 255.9 357.6 256.1 360 245.3 362 235.1 363.5 225.6 364.7 216.7 365.5 208.5 365.9 200.9 365.9 194 365.5 187.7 364.6 182.1 363.4 177.1 361.8 172.7 359.7 168.9 357.3 165.9 354.4 163.5 353.6 164.5 356.4 166.8 358.7 169.7 360.6 173.2Z"],
  ["#1c2a39", "M164 255L197 245 335 248 360 254 367 264H161Z"],
  ["#455166", "M174 255L196 249 336 252 352 256Z"],
  ["#1d2735", "M469 245 467.6 233 463.7 221.6 457.2 211.3 448.7 202.8 438.4 196.3 427 192.4 415 191 403 192.4 391.6 196.3 381.3 202.8 372.8 211.3 366.3 221.6 362.4 233 361 245 361 264 452.9 264 454 261 467 263 469 262.6ZM160.8 267 162 265 169 265 169 245 168.2 232.9 164.7 221.3 158.8 210.8 150.6 201.8 140.7 194.9 129.5 190.4 117.5 188.5 105.4 189.3 93.8 192.8 83.3 198.7 74.3 206.9 67.4 216.8 62.9 228 61 240 61 248.3 63.9 250.6 69 254 76 255 77.2 259.4 78.7 263.4 80.3 267Z"],
  ["#0d1523", "M464 248 462.8 237.1 459.1 226.7 453.3 217.4 445.6 209.7 436.3 203.9 425.9 200.2 415 199 404.1 200.2 393.7 203.9 384.4 209.7 376.7 217.4 370.9 226.7 367.2 237.1 366 248 366 264 452.9 264 454 261 464 262.5ZM159 270 162 265 164 265 164 248 162.8 237.1 159.1 226.7 153.3 217.4 145.6 209.7 136.3 203.9 125.9 200.2 115 199 104.1 200.2 93.7 203.9 84.4 209.7 76.7 217.4 70.9 226.7 67.2 237.1 66 248 66 252.1 69 254 76 255 77.2 259.4 78.7 263.4 80.4 267.2 82 270Z"],
  ["#75ce6d", "M376.5 207.8 381 203.7 385.9 200.2 391.2 197.4 397 195.2 403.2 193.7 409.8 192.9 416.9 192.7 424.5 193.2 432.5 194.4 440.9 196.2 449.8 198.7 450.2 197.3 441.3 194.8 432.8 192.9 424.7 191.7 417 191.2 409.8 191.4 402.9 192.2 396.5 193.8 390.6 196 385.1 198.9 380 202.6 375.4 206.8 371.3 211.8 367.6 217.4 364.3 223.7 365.7 224.3 368.9 218.1 372.5 212.7ZM165.2 224.6 163.4 219.6 161.1 215 158.5 210.8 155.4 207 152 203.7 148.2 200.8 143.9 198.3 139.3 196.2 134.3 194.6 128.9 193.4 123.1 192.6 117 192.3 117 193.7 123 194.1 128.7 194.9 133.9 196 138.8 197.6 143.2 199.6 147.3 202 151 204.8 154.3 208 157.3 211.7 159.8 215.7 162 220.2 163.8 225.1 165.2 230.4 166.3 236.1 167.7 235.9 166.7 230.1Z"],
  ["#151d2b", "M73 187 86 165 104 147 94 147 90 150 77 163 72 170 63 181 61 186 63 187 63 187.8Z"],
  ["#152234", "M458 181Q476 187 482 201L467 198Z"],
  ["#122230", "M475 243 485.2 244.8 485 244 487.1 237.4 488 233.3 488.5 229.5 488.5 224.2 487.9 221 487 218 487.2 217 475 217Z"],
  ["#f3faff", "M483 225 483 233 485 233 485 224 484.9 223.5 484.5 223.1 484 223 478 223 477.5 223.1 477.1 223.5 477 224 477 241 479 241 479 225Z"],
  ["#364451", "M478.3 260.5 490 258 490 256 487 251 472 251 464 260Z"],
  ["#0b6335", "M241 182Q255 175 271 183L267 187H246Z"],
  ["#71cd6e", "M265.8 183.3 266.3 182.8 266.5 182 266.3 181.2 265.8 180.7 265 180.5 247 180.5 246.2 180.7 245.7 181.2 245.5 182 245.7 182.8 246.2 183.3 247 183.5 265 183.5Z"],
  ["#102130", "M316 167L326 158Q317 145 330 147Q344 149 345 160L361 164 359 169 334 166Z"],
  ["#bcc8ce", "M323 154Q326 143 341 155Z"],
  ["#ef3a32", "M63 183L69 175 76 175 71 183ZM75 169L93 150H99L81 169Z"],
  ["#fff5cf", "M462 184L476 191 481 198 470 195Z"],
  ["#121c2c", "M75 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0ZM375 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z"],
  ["#354153", "M84 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0ZM384 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z"],
  ["#bcc8ce", "M85 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0ZM385 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z"],
  ["#101825", "M87 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0ZM387 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z"],
  ["#bcc8ce", "M114 219 116 219 117 230 113 230ZM125.2 220.8 127 221.6 123.7 232.1 120 230.6ZM134.8 226.8 136.2 228.2 129.1 236.7 126.3 233.9ZM141.4 236 142.2 237.8 132.4 243 130.9 239.3ZM144 247 144 249 133 250 133 246ZM142.2 258.2 141.4 260 130.9 256.7 132.4 253ZM136.2 267.8 134.8 269.2 126.3 262.1 129.1 259.3ZM127 274.4 125.2 275.2 120 265.4 123.7 263.9ZM116 277 114 277 113 266 117 266ZM104.8 275.2 103 274.4 106.3 263.9 110 265.4ZM95.2 269.2 93.8 267.8 100.9 259.3 103.7 262.1ZM88.6 260 87.8 258.2 97.6 253 99.1 256.7ZM86 249 86 247 97 246 97 250ZM87.8 237.8 88.6 236 99.1 239.3 97.6 243ZM93.8 228.2 95.2 226.8 103.7 233.9 100.9 236.7ZM103 221.6 104.8 220.8 110 230.6 106.3 232.1ZM414 219 416 219 417 230 413 230ZM425.2 220.8 427 221.6 423.7 232.1 420 230.6ZM434.8 226.8 436.2 228.2 429.1 236.7 426.3 233.9ZM441.4 236 442.2 237.8 432.4 243 430.9 239.3ZM444 247 444 249 433 250 433 246ZM442.2 258.2 441.4 260 430.9 256.7 432.4 253ZM436.2 267.8 434.8 269.2 426.3 262.1 429.1 259.3ZM427 274.4 425.2 275.2 420 265.4 423.7 263.9ZM416 277 414 277 413 266 417 266ZM404.8 275.2 403 274.4 406.3 263.9 410 265.4ZM395.2 269.2 393.8 267.8 400.9 259.3 403.7 262.1ZM388.6 260 387.8 258.2 397.6 253 399.1 256.7ZM386 249 386 247 397 246 397 250ZM387.8 237.8 388.6 236 399.1 239.3 397.6 243ZM393.8 228.2 395.2 226.8 403.7 233.9 400.9 236.7ZM403 221.6 404.8 220.8 410 230.6 406.3 232.1Z"],
  ["#404e5b", "M95.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0ZM395.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0Z"],
  ["#bcc8ce", "M96.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0ZM396.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z"],
  ["#172333", "M104 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM404 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z"],
  ["#a2afb7", "M107 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM407 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z"],
  ["#132030", "M110 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM410 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"],
  ["#ffffff", "M115 244l2 4-2 4-2-4ZM115 245.8l-1.1 2.2 1.1 2.2 1.1-2.2ZM415 244l2 4-2 4-2-4ZM415 245.8l-1.1 2.2 1.1 2.2 1.1-2.2Z"],
];
// The car, its rear bumper at `x`, `w` wide, its wheels on `y`.
export const rcCityCar = (x, y, w) => {
  const k = w / 437;
  const parts = RC_CITY_CAR.map(([fill, d, opacity]) => `<path d="${d}" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ""}/>`);
  return `<g transform="translate(${(x - 53 * k).toFixed(2)} ${(y - 288 * k).toFixed(2)}) scale(${k.toFixed(4)} ${k.toFixed(4)})">${parts.join("")}</g>`;
};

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
  living: `<g transform="translate(-818 0)">
    <path d="M1026 30 V76 M1018 78 H1034" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <path d="M1016 30 L1020 18 H1032 L1036 30Z" fill="{#bfc5cf|#5d6479}"/>
    <path d="M1024 19l-2 10 M1028 19l2 10" stroke="{#ece7df|#262a33}" opacity=".65"/>
    <rect x="1060" y="76" width="130" height="4" rx="2" fill="{#bf2b2b|#f06a6a}" opacity="0.35"/>
    <rect x="1074" y="14" width="50" height="26" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1076" y="16" width="46" height="22" fill="{#cfe0d0|#33405c}"/>
    <path d="M1078 36 L1090 26 L1098 32 L1108 22 L1120 36Z" fill="{#82ad29|#4f9028}"/>
    <circle cx="1086" cy="22" r="3" fill="{#9a5a00|#f0a43a}"/>
    <path d="M1048 48 Q1048 42 1054 42 H1144 Q1150 42 1150 48 V60 H1048Z" fill="{#9e4cbe|#683c84}"/>
    <rect x="1042" y="54" width="12" height="20" rx="4" fill="{#9e4cbe|#683c84}"/>
    <rect x="1144" y="54" width="12" height="20" rx="4" fill="{#9e4cbe|#683c84}"/>
    <rect x="1052" y="58" width="94" height="12" rx="3" fill="{#9e4cbe|#683c84}"/>
    <path d="M1099 58 V70" stroke="{#ece7df|#262a33}" stroke-width="1" opacity="0.6"/>
    <rect x="1060" y="48" width="14" height="10" rx="3" fill="{#e2bf55|#957e34}"/>
    <rect x="1124" y="48" width="14" height="10" rx="3" fill="{#6298c9|#385e81}"/>
    <path d="M1099 43V58 M1054 59H1144 M1054 66H1144 M1054 55V69 M1144 55V69" stroke="{#ece7df|#262a33}" opacity=".48"/>
    <path d="M1063 51l8 4m-8 0 8-4 M1127 51l8 4m-8 0 8-4" stroke="{#ece7df|#262a33}" opacity=".65"/>
    <g fill="none" stroke="{#e6e8eb|#d9dce1}" opacity=".65">
    <path d="M1051 52V48Q1051 45 1055 45H1143Q1147 45 1147 48V52 M1045 68V57H1051V68 M1147 68V57H1153V68 M1057 61H1096 M1102 61H1141" stroke-dasharray="2 2"/>
    <path d="M1062 53l5 -4 5 4 -5 4Z M1126 53l5 -4 5 4 -5 4Z"/>
    </g>
    <path d="M1082 50h3m-1.5 -1.5v3 M1113 50h3m-1.5 -1.5v3 M1091 54h3m-1.5 -1.5v3 M1104 54h3m-1.5 -1.5v3" stroke="{#ece7df|#262a33}" opacity=".7"/>
    <path d="M1048 70 v6 M1150 70 v6" stroke="{#a9875e|#5a4632}" stroke-width="2.4"/>
    <rect x="1164" y="64" width="34" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1168 68 V76 M1194 68 V76" stroke="{#a9875e|#5a4632}" stroke-width="2"/>
    <rect x="1176" y="60" width="8" height="4" rx="1" fill="{#ec802b|#b56122}"/>
    <g transform="translate(1210 0)">
    <rect x="4" y="22" width="64" height="36" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="7" y="25" width="58" height="30" fill="{#566079|#2a2f3a}"/>
    <rect x="0" y="62" width="72" height="14" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M36 62 V76" stroke="{#ece7df|#262a33}" stroke-width="1"/>
    <circle cx="28" cy="69" r="1" fill="{#8b93a1|#798295}"/>
    <circle cx="44" cy="69" r="1" fill="{#8b93a1|#798295}"/>
    <path d="M5 65h21m-16 8h19m16 -8h21m-20 8h16 M11 37l9 -9m-6 13 13 -13" stroke="{#fff|#c9d0db}" fill="none" opacity=".44"/>
    <circle cx="62" cy="56.5" r=".8" fill="{#bf2b2b|#f06a6a}"/>
    </g>
    <path d="M1166 65h9m8 1h12 M1294 73l2 -2 2 2 2 -2 2 2" stroke="{#fff|#c9d0db}" fill="none" opacity=".44"/>
    <path d="M1064 78h120" stroke="{#ece7df|#262a33}" stroke-width="2" stroke-dasharray="3 3"/>
    <path d="M1168 67h12" stroke="{#a9875e|#5a4632}" opacity=".35"/>
    </g>`,
  bedroom: `<g transform="translate(-834 0)">
    <rect x="1022" y="58" width="26" height="18" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1022 66 H1048" stroke="{#ece7df|#262a33}" stroke-width="1"/>
    <path d="M1035 56 V50" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1030" y="56" width="10" height="2" rx="1" fill="{#8b93a1|#798295}"/>
    <path d="M1029 50 L1031 42 H1039 L1041 50Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1112" y="18" width="46" height="26" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1114" y="20" width="42" height="22" fill="{#cfe0d0|#33405c}"/>
    <path d="M1116 40 L1128 30 L1136 36 L1146 26 L1154 40Z" fill="{#82ad29|#4f9028}"/>
    <rect x="1058" y="40" width="8" height="36" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1228" y="56" width="6" height="20" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1064" y="60" width="166" height="10" rx="2" fill="{#ededed|#bec4ce}"/>
    <rect x="1064" y="70" width="166" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1116.8 60 Q1116.8 54 1124.8 54 H1226 Q1230 54 1230 60 V68 H1116.8Z" fill="{#b9c4ec|#3b4470}"/>
    <path d="M1122.8 57H1225 M1120.8 65H1227" stroke="#fff" stroke-dasharray="3 2" opacity=".55"/>
    <rect x="1068" y="52" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1074" y="49" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1064" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <rect x="1227" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <rect x="1244" y="58" width="26" height="18" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1244 66 H1270" stroke="{#ece7df|#262a33}" stroke-width="1"/>
    <path d="M1257 56 V50" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1252" y="56" width="10" height="2" rx="1" fill="{#8b93a1|#798295}"/>
    <path d="M1251 50 L1253 42 H1261 L1263 50Z" fill="{#bfc5cf|#5d6479}"/>
    </g>`,
  kids: `<g transform="translate(-846 0)">
    <rect x="1022" y="16" width="30" height="38" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1024" y="18" width="26" height="34" fill="{#dfeefc|#16223a}"/>
    <path d="M1031 40 l-3 6 h4 Z M1043 40 l3 6 h-4 Z" fill="{#6298c9|#385e81}"/>
    <rect x="1068" y="68" width="10" height="10" fill="{#da7363|#874a3f}"/>
    <rect x="1080" y="68" width="10" height="10" fill="{#6298c9|#385e81}"/>
    <rect x="1074" y="58" width="10" height="10" fill="{#e2bf55|#957e34}"/>
    <rect x="1100" y="58" width="34" height="20" rx="3" fill="{#6298c9|#385e81}"/>
    <rect x="1098" y="55" width="38" height="5" rx="2" fill="{#e2bf55|#957e34}"/>
    <path d="M1190 0 V10" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1181 17 Q1190 6 1199 17Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1150" y="40" width="8" height="36" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1260" y="56" width="6" height="20" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1156" y="60" width="106" height="10" rx="2" fill="{#ededed|#bec4ce}"/>
    <rect x="1156" y="70" width="106" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1190.8 60 Q1190.8 54 1198.8 54 H1258 Q1262 54 1262 60 V68 H1190.8Z" fill="{#f2c94c|#9a7f2a}"/>
    <path d="M1196.8 57H1257 M1194.8 65H1259" stroke="#fff" stroke-dasharray="3 2" opacity=".55"/>
    <rect x="1160" y="52" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1156" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <rect x="1259" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1284 36 l2.4 5 5.4 0.6 -4 3.6 1.2 5.3 -5 -2.8 -5 2.8 1.2 -5.3 -4 -3.6 5.4 -0.6z" fill="{#bfc5cf|#5d6479}"/>
    </g>`,
  kitchen: `<g transform="translate(-838 0)">
    <rect x="960" y="20" width="290" height="20" fill="{#ccd6db|#343c43}"/>
    <path d="M1036 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1048 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1060 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1072 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1084 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1096 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1108 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1120 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1132 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1144 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1156 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1168 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1180 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1192 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1204 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1216 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1228 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M1240 20 V40" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <path d="M960 30 H1250" stroke="{#8b95a5|#7a849a}" stroke-width="0.5" opacity="0.35"/>
    <rect x="960" y="3" width="90" height="17" rx="2" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <rect x="1150" y="3" width="100" height="17" rx="2" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1200 3 V20" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1195 13 V17 M1205 13 V17" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="964" y="20" width="82" height="2" fill="{#8b95a5|#7a849a}"/>
    <rect x="1154" y="20" width="92" height="2" fill="{#8b95a5|#7a849a}"/>
    <path d="M1086 0 V6 H1114 V0Z M1074 17 L1086 6 H1114 L1126 17Z" fill="{#8b93a1|#798295}"/>
    <rect x="1072" y="17" width="56" height="3" rx="1" fill="{#8b93a1|#798295}"/>
    <g>
    <path d="M1100 11.5 l-4 -2.6 M1100 11.5 l4 -2.6 M1100 11.5 v4.4" stroke="{#f7f5f1|#3a4256}" stroke-width="1.4"/>
    </g>
    <path d="M1084 33 H1116 V37 Q1116 39 1114 39 H1086 Q1084 39 1084 37Z" fill="{#464c5a|#1e2126}"/>
    <path d="M1116 34 H1128" stroke="{#3a4152|#11141a}" stroke-width="2.4"/>
    <path d="M1170 38 V29 Q1170 25 1176 25 H1180 V28" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1002" y="44" width="36" height="34" fill="{#566079|#2a2f3a}"/>
    <rect x="1038" y="44" width="36" height="34" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1038 55 H1074 M1038 66 H1074" stroke="{#8b95a5|#7a849a}" stroke-width=".8"/>
    <path d="M1051 49 H1061 M1051 60 H1061 M1051 71 H1061" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1076" y="44" width="48" height="34" fill="{#464c5a|#1e2126}"/>
    <circle cx="1083" cy="48" r="1.4" fill="{#8b95a5|#7a849a}"/>
    <circle cx="1117" cy="48" r="1.4" fill="{#8b95a5|#7a849a}"/>
    <rect x="1080" y="55" width="40" height="19" rx="1.5" fill="{#566079|#2a2f3a}" opacity="1"/>
    <path d="M1082 52.5 H1118" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <path d="M1082 64.5 H1118" stroke="{#8b95a5|#7a849a}" stroke-width=".8"/>
    <rect x="1126" y="44" width="40" height="34" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1146 44 V78" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1142 49 V56 M1150 49 V56" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1168" y="44" width="40" height="34" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1188 44 V78" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1184 49 V56 M1192 49 V56" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1210" y="44" width="40" height="34" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1210 55 H1250 M1210 66 H1250" stroke="{#8b95a5|#7a849a}" stroke-width=".8"/>
    <path d="M1225 49 H1235 M1225 60 H1235 M1225 71 H1235" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="960" y="40" width="292" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <rect x="1076" y="39" width="48" height="2" fill="{#3a4152|#11141a}"/>
    <rect x="1162" y="38" width="30" height="3" rx="1" fill="{#8b93a1|#798295}"/>
    <rect x="1262" y="8" width="42" height="70" rx="3" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1262 32 H1304" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1268 16 V26 M1268 38 V52" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <path d="M1268 78 v4 M1298 78 v4" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    </g>`,
  dining: `<g transform="translate(-880 0)">
    <path d="M1170 0 V16" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1161 23 Q1170 12 1179 23Z" fill="{#bfc5cf|#5d6479}"/>
    <path d="M1106 78 V46" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <path d="M1106 62 H1122 V78" fill="none" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <path d="M1234 78 V46" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <path d="M1234 62 H1218 V78" fill="none" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <rect x="1112" y="56" width="116" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1120 60 V78 M1220 60 V78" stroke="{#a9875e|#5a4632}" stroke-width="3.2"/>
    <rect x="1150" y="52" width="10" height="4" rx="1" fill="{#d8dadc|#cccfd3}"/>
    <rect x="1180" y="52" width="10" height="4" rx="1" fill="{#d8dadc|#cccfd3}"/>
    <path d="M1168 56 V46" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1166.5 46 Q1168 42 1169.5 46Z" fill="{#8b95a5|#7a849a}"/>
    <rect x="1264" y="66" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1265" cy="60" rx="4" ry="7" transform="rotate(-20 1265 60)"/>
    <ellipse cx="1275" cy="60" rx="4" ry="7" transform="rotate(20 1275 60)"/>
    <ellipse cx="1270" cy="56" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1270 78)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    </g>`,
  bathroom: `<g transform="translate(-780 0)">
    <path d="M1140 0 V6" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1131 13 Q1140 2 1149 13Z" fill="{#bfc5cf|#5d6479}"/>
    <circle cx="980" cy="22" r="9" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <g>
    <path d="M980 22 L980 15 A7 7 0 0 1 985 17Z M980 22 L987 22 A7 7 0 0 1 985 27Z M980 22 L980 29 A7 7 0 0 1 975 27Z M980 22 L973 22 A7 7 0 0 1 975 17Z" fill="{#8b93a1|#798295}"/>
    </g>
    <g transform="translate(748 -10) scale(1.15)">
    <path d="M224 54h76v10q0 13 -12 13h-52q-12 0 -12 -13Z" fill="{#fff|#aeb8c6}" stroke="#c3ccd6"/>
    <rect x="220" y="51" width="84" height="5" fill="{#fff|#c4cdd8}" rx="2.5" stroke="#c3ccd6" stroke-width="0.8"/>
    <path d="M232 77v3M292 77v3" stroke="#8b98a8" stroke-width="3" stroke-linecap="round"/>
    <path d="M232 51V26q0 -5 6 -5h6" stroke="#8b98a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M240 21h10l2 5h-14Z" fill="#8b98a8"/>
    <path d="M241 29v14M245 30v15M249 29v14" stroke="#7cc4ee" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2.5 3"/>
    <g fill="#fff" opacity="0.92" stroke="#cfe6f2" stroke-width="0.6">
    <circle cx="258" cy="49" r="6"/>
    <circle cx="268" cy="47" r="7"/>
    <circle cx="279" cy="49" r="6"/>
    <circle cx="288" cy="50" r="4"/>
    </g>
    </g>
    <ellipse cx="1180" cy="34" rx="16" ry="20" fill="{#bfcad8|#50586a}" stroke="{#8b95a5|#7a849a}" stroke-width="1.5"/>
    <path d="M1172 26 l8 -6 M1172 34 l12 -10" stroke="#fff" stroke-width="1.4" opacity="0.6"/>
    <rect x="1156" y="58" width="48" height="5" rx="2" fill="{#ededed|#bec4ce}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M1180 58 V53 H1186" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1160" y="63" width="40" height="15" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1180 63 V78" stroke="{#e4e8ee|#1f232b}" stroke-width="1"/>
    <path d="M1226 40 H1256" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1230" y="40" width="22" height="26" rx="2" fill="{#65b1bf|#376f79}"/>
    <path d="M1230 60 H1252" stroke="#fff" stroke-width="1.5" opacity="0.6"/>
    </g>`,
  toilets: `<g transform="translate(-856 0)">
    <path d="M1110 0 V6" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1101 13 Q1110 2 1119 13Z" fill="{#bfc5cf|#5d6479}"/>
    <circle cx="1210" cy="18" r="9" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <g>
    <path d="M1210 18 L1210 11 A7 7 0 0 1 1215 13Z M1210 18 L1217 18 A7 7 0 0 1 1215 23Z M1210 18 L1210 25 A7 7 0 0 1 1205 23Z M1210 18 L1203 18 A7 7 0 0 1 1205 13Z" fill="{#8b93a1|#798295}"/>
    </g>
    <g transform="translate(817 -11) scale(1.15)">
    <rect x="240" y="28" width="28" height="24" fill="{#fff|#c4cdd8}" rx="3" stroke="#b9c5d1"/>
    <rect x="250" y="25" width="8" height="3" fill="#8b98a8" rx="1"/>
    <path d="M234 54h40q1 14 -12 18l2 8h-20l2 -8q-13 -4 -12 -18Z" fill="{#fff|#c4cdd8}" stroke="#b9c5d1"/>
    <rect x="232" y="51" width="44" height="4.5" fill="{#eef2f5|#aeb8c6}" rx="2.2" stroke="#b9c5d1" stroke-width="0.8"/>
    <rect x="290" y="48" width="5" height="5" fill="#8b98a8" rx="1"/>
    <circle cx="298" cy="54" r="7" fill="#fff" stroke="#c3ccd6"/>
    <circle cx="298" cy="54" r="2.2" fill="#c99a68"/>
    <rect x="296" y="58" width="9" height="12" fill="#fff" stroke="#c3ccd6" stroke-width="0.7"/>
    <rect x="310" y="60" width="10" height="20" fill="{#dfe5ea|#8b98a8}" rx="3"/>
    <path d="M315 60V44" stroke="#a57a4e" stroke-width="2" stroke-linecap="round"/>
    </g>
    <rect x="1199" y="60" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1200" cy="54" rx="4" ry="7" transform="rotate(-20 1200 54)"/>
    <ellipse cx="1210" cy="54" rx="4" ry="7" transform="rotate(20 1210 54)"/>
    <ellipse cx="1205" cy="50" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1205 72)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    <rect x="1226" y="20" width="44" height="58" rx="2" fill="#03b19f"/>
    <circle cx="1262" cy="52" r="2" fill="{#8b93a1|#798295}"/>
    <rect x="1236" y="28" width="24" height="10" rx="5" fill="{#464c5a|#1e2126}"/>
    <circle cx="1248" cy="33" r="3" fill="{#1d7f46|#4cc57f}"/>
    </g>`,
  hallway: `<g transform="translate(-840 0)">
    <rect x="980" y="76" width="220" height="5" rx="2" fill="{#bf2b2b|#f06a6a}" opacity="0.45"/>
    <path d="M1150 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1141 11 Q1150 0 1159 11Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1024" y="22" width="20" height="26" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1026" y="24" width="16" height="22" fill="{#f1e1cf|#3a2f2a}"/>
    <rect x="1064" y="54" width="60" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1068 58 V76 M1120 58 V76" stroke="{#a9875e|#5a4632}" stroke-width="2.6"/>
    <path d="M1078 54 V48" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1073" y="54" width="10" height="2" rx="1" fill="{#8b93a1|#798295}"/>
    <path d="M1072 48 L1074 40 H1082 L1084 48Z" fill="{#bfc5cf|#5d6479}"/>
    <path d="M1096 54 Q1104 48 1112 54Z" fill="{#ec802b|#b56122}"/>
    <circle cx="1102" cy="51" r="1.6" fill="{#9a5a00|#f0a43a}"/>
    <path d="M1180 22 V76 M1172 78 H1188 M1170 26 H1190" stroke="{#a9875e|#5a4632}" stroke-width="2.6"/>
    <path d="M1170 26 Q1164 40 1166 58 H1176 Q1176 40 1172 26Z" fill="{#2459bd|#79a6f6}" opacity="0.75"/>
    <path d="M1190 26 Q1196 38 1194 52 H1186 Q1186 38 1188 26Z" fill="{#9a5a00|#f0a43a}" opacity="0.75"/>
    <rect x="1218" y="16" width="56" height="62" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1222" y="20" width="48" height="58" fill="#03b19f"/>
    <rect x="1228" y="26" width="36" height="20" rx="1" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="0.8" opacity="0.6"/>
    <rect x="1228" y="52" width="36" height="20" rx="1" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="0.8" opacity="0.6"/>
    <circle cx="1262" cy="50" r="2" fill="#f2c15a"/>
    <rect x="1292" y="6" width="10" height="8" rx="2" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <circle cx="1297" cy="10" r="2" fill="{#8b95a5|#7a849a}"/>
    </g>`,
  entry: `<g transform="translate(-744 0)">
    <path d="M1060 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1051 11 Q1060 0 1069 11Z" fill="{#bfc5cf|#5d6479}"/>
    <path d="M968 30 H1032" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <circle cx="976" cy="33" r="1.8" fill="{#8b93a1|#798295}"/>
    <circle cx="994" cy="33" r="1.8" fill="{#8b93a1|#798295}"/>
    <circle cx="1012" cy="33" r="1.8" fill="{#8b93a1|#798295}"/>
    <circle cx="1028" cy="33" r="1.8" fill="{#8b93a1|#798295}"/>
    <path d="M974 34 Q968 46 970 62 H980 Q980 46 976 34Z" fill="{#bf2b2b|#f06a6a}" opacity="0.7"/>
    <path d="M992 34 Q988 44 990 56 H998 Q998 44 994 34Z" fill="{#2459bd|#79a6f6}" opacity="0.75"/>
    <path d="M1010 34 Q1004 40 1006 50 H1018 Q1020 40 1012 34Z" fill="{#9a5a00|#f0a43a}" opacity="0.7"/>
    <rect x="966" y="64" width="70" height="5" rx="1" fill="{#a48764|#5e4c3b}"/>
    <rect x="970" y="69" width="62" height="7" fill="{#a48764|#5e4c3b}" opacity="0.5"/>
    <path d="M974 76 h10 v-3 q-6 0 -8 -3 h-2z M990 76 h10 v-3 q-6 0 -8 -3 h-2z" fill="{#464c5a|#1e2126}"/>
    <path d="M1012 76 h12 v-4 q-7 0 -9 -2 h-3z" fill="{#2459bd|#79a6f6}" opacity="0.8"/>
    <ellipse cx="1080" cy="38" rx="13" ry="18" fill="{#bfcad8|#50586a}" stroke="{#a9875e|#5a4632}" stroke-width="2.5"/>
    <path d="M1074 30 l8 -6 M1074 38 l12 -10" stroke="#fff" stroke-width="1.2" opacity="0.6"/>
    <rect x="1110" y="34" width="22" height="12" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1115 46 v5 M1121 46 v6 M1127 46 v4" stroke="{#9a5a00|#f0a43a}" stroke-width="1.6"/>
    <rect x="1158" y="18" width="62" height="62" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1162" y="22" width="54" height="58" fill="#03b19f"/>
    <rect x="1170" y="28" width="38" height="20" rx="2" fill="{#bcdcf5|#16223a}"/>
    <path d="M1189 28 V48" stroke="{#a7b1bf|#232838}" stroke-width="2"/>
    <rect x="1164" y="80" width="50" height="4" rx="1.5" fill="{#ec802b|#b56122}"/>
    </g>`,
  office: `<g transform="translate(-836 0)">
    <rect x="1104" y="8" width="40" height="13" rx="3" fill="{#464c5a|#1e2126}"/>
    <text x="1124" y="17.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="{#8b95a5|#7a849a}" font-family="inherit">ON AIR</text>
    <rect x="1072" y="30" width="48" height="28" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1075" y="33" width="42" height="21" fill="{#566079|#2a2f3a}"/>
    <rect x="1126" y="30" width="48" height="28" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1129" y="33" width="42" height="21" fill="{#566079|#2a2f3a}"/>
    <path d="M1096 58 V62 M1150 58 V62" stroke="{#3a4152|#11141a}" stroke-width="2.4"/>
    <rect x="1060" y="62" width="150" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1064 66 V78 M1206 66 V78" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <path d="M1194 62 V56" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1189" y="62" width="10" height="2" rx="1" fill="{#8b93a1|#798295}"/>
    <path d="M1188 56 L1190 48 H1198 L1200 56Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1108" y="59" width="32" height="3" rx="1.5" fill="{#8b93a1|#798295}"/>
    <path d="M1218 42 Q1218 36 1226 36 H1232 Q1238 36 1238 42 V62 H1218Z" fill="{#464c5a|#1e2126}"/>
    <rect x="1214" y="62" width="28" height="5" rx="2" fill="{#464c5a|#1e2126}"/>
    <path d="M1228 67 V76 M1218 78 H1238" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <rect x="1264" y="66" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1265" cy="60" rx="4" ry="7" transform="rotate(-20 1265 60)"/>
    <ellipse cx="1275" cy="60" rx="4" ry="7" transform="rotate(20 1275 60)"/>
    <ellipse cx="1270" cy="56" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1270 78)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    </g>`,
  laundry: `<g transform="translate(-798 0)">
    <rect x="1016" y="16" width="130" height="3" rx="1" fill="{#a48764|#5e4c3b}"/>
    <rect x="1026" y="2" width="12" height="14" rx="2" fill="{#2459bd|#79a6f6}" opacity="0.8"/>
    <rect x="1044" y="5" width="10" height="11" rx="2" fill="{#1d7f46|#4cc57f}" opacity="0.8"/>
    <rect x="1060" y="4" width="14" height="12" rx="2" fill="{#65b1bf|#376f79}"/>
    <g transform="translate(1021 23) scale(0.62)">
    <g>
    <path d="M10 90h9M61 90h9" stroke="{#8b95a5|#7a849a}" stroke-width="4"/>
    <rect x="4" y="2" width="72" height="87" rx="8" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}" stroke-width="1.4"/>
    <path d="M5 21H75" stroke="{#8b95a5|#7a849a}"/>
    <path d="M12 12h14" stroke="{#8b95a5|#7a849a}" stroke-width="3" stroke-linecap="round"/>
    <rect x="32" y="8" width="19" height="8" rx="2" fill="#1d2632"/>
    <rect x="35" y="10.8" width="9" height="2.4" rx="1.2" fill="{#8b95a5|#7a849a}"/>
    <circle cx="64" cy="12" r="5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}"/>
    <circle cx="40" cy="55" r="25" fill="{#8b93a1|#798295}"/>
    <circle cx="40" cy="55" r="21" fill="{#d8dadc|#cccfd3}"/>
    <g>
    <circle cx="40" cy="55" r="17" fill="#2f7fcf"/>
    <path d="M14 58q6.5 -4 13 0t13 0 13 0 13 0V80H14Z" fill="#7fd0ff" opacity=".6"/>
    <g>
    <circle cx="33" cy="61" r="5.5" fill="#ff8a65"/>
    <circle cx="46" cy="63" r="4.5" fill="#fff59d"/>
    <circle cx="41" cy="47" r="3.5" fill="#fff" opacity=".6"/>
    <circle cx="31" cy="50" r="3" fill="#80cbc4"/>
    </g>
    <g fill="#fff">
    <circle cx="34" cy="62" r="2"/>
    <circle cx="44" cy="64" r="1.6"/>
    <circle cx="39" cy="60" r="1.4"/>
    </g>
    </g>
    <path d="M28 44a16 16 0 0 1 12 -6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="{#8b95a5|#7a849a}"/>
    </g>
    </g>
    <g transform="translate(1085 23) scale(0.62)">
    <g>
    <path d="M10 90h9M61 90h9" stroke="{#8b95a5|#7a849a}" stroke-width="4"/>
    <rect x="4" y="2" width="72" height="87" rx="8" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}" stroke-width="1.4"/>
    <path d="M5 21H75" stroke="{#8b95a5|#7a849a}"/>
    <circle cx="16" cy="12" r="5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}"/>
    <rect x="30" y="8" width="19" height="8" rx="2" fill="#1d2632"/>
    <rect x="33" y="10.8" width="10" height="2.4" rx="1.2" fill="{#8b95a5|#7a849a}"/>
    <path d="M58 12h.1M65 12h.1" stroke="{#8b95a5|#7a849a}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="40" cy="55" r="25" fill="{#8b93a1|#798295}"/>
    <circle cx="40" cy="55" r="21" fill="{#d8dadc|#cccfd3}"/>
    <g>
    <circle cx="40" cy="55" r="17" fill="#e07f24"/>
    <g>
    <rect x="28" y="56" width="12" height="7" rx="3.5" fill="#ffccbc" transform="rotate(-18 34 59)"/>
    <rect x="40" y="58" width="11" height="6" rx="3" fill="#fff59d" transform="rotate(14 45 61)"/>
    <rect x="34" y="46" width="10" height="6" rx="3" fill="#80cbc4" transform="rotate(8 39 49)"/>
    </g>
    <g fill="none" stroke="#fff3e0" stroke-width="2.2" stroke-linecap="round">
    <path d="M33 68q-3 -4 0 -8t0 -8"/>
    <path d="M40 68q-3 -4 0 -8t0 -8"/>
    <path d="M47 68q-3 -4 0 -8t0 -8"/>
    </g>
    </g>
    <path d="M28 44a16 16 0 0 1 12 -6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="{#8b95a5|#7a849a}"/>
    <path d="M28 84h24" stroke="{#8b95a5|#7a849a}" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    </g>
    <path d="M1162 56 H1206 L1200 78 H1168Z" fill="{#a48764|#5e4c3b}" opacity="0.8"/>
    <path d="M1166 60 H1202 M1168 66 H1200 M1170 72 H1198" stroke="{#e4e8ee|#1f232b}" stroke-width="1"/>
    <path d="M1168 56 q6 -8 14 -2 q6 -6 16 0" fill="{#65b1bf|#376f79}"/>
    <path d="M1222 78 L1244 34 L1266 78 M1210 78 L1244 34 L1278 78 M1226 44 H1262" stroke="{#8b95a5|#7a849a}" stroke-width="1.8" fill="none"/>
    <rect x="1230" y="44" width="10" height="16" rx="1" fill="{#6b3fc0|#a98bf0}" opacity="0.6"/>
    <rect x="1244" y="44" width="14" height="12" rx="1" fill="{#9a5a00|#f0a43a}" opacity="0.6"/>
    </g>`,
  loggia: `<g transform="translate(-794 0)">
    <g transform="translate(865 0)">
    <path d="M100 8H430L412 17H118Z" fill="{#a48764|#5e4c3b}"/>
    <path d="M103 8L119 17V79H103ZM427 8L411 17V79H427Z" fill="{#bfc2c7|#3b404a}"/>
    <path stroke="{#425974|#7b8fa8}" stroke-width="1.5" d="M121 51v28 M133 51v28 M145 51v28 M157 51v28 M169 51v28 M181 51v28 M193 51v28 M205 51v28 M217 51v28 M229 51v28 M241 51v28 M253 51v28 M265 51v28 M277 51v28 M289 51v28 M301 51v28 M313 51v28 M325 51v28 M337 51v28 M349 51v28 M361 51v28 M373 51v28 M385 51v28 M397 51v28 M409 51v28"/>
    <path d="M116 51H414M115 76H412" stroke="{#425974|#7b8fa8}" stroke-width="3"/>
    <rect x="97" width="336" height="9" fill="{#e6e5e1|#42495a}"/>
    <path d="M97 9h336" stroke="#78634b"/>
    <path d="M119 15q68 27 144 0 75 28 148 0" fill="none" stroke="#644937"/>
    <g transform="translate(133 19)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(157 27.23)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(184 32.31)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(211 32.31)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(237 27.23)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(263 19)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(289 27.23)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(316 32.31)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(342 32.31)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <g transform="translate(369 27.23)">
    <path d="M0 -5v4" stroke="#583929" stroke-width="2"/>
    <circle r="2.6" fill="{#c9d0db|#59627a}"/>
    </g>
    <rect x="176" y="78" width="184" height="6" rx="3" fill="{#ec802b|#b56122}"/>
    <path d="M182 81h171" stroke="#ffddb7" stroke-dasharray="3 3"/>
    <g transform="translate(176 0) scale(1 1)">
    <path d="M8 71L5 80M49 71L52 80" stroke="{#a9875e|#5a4632}" stroke-width="4"/>
    <rect y="42" width="55" height="32" rx="10" fill="{#9e4cbe|#683c84}"/>
    <rect x="7" y="60" width="48" height="11" rx="5" fill="{#9e4cbe|#683c84}" stroke="#d392ca"/>
    <rect y="53" width="10" height="21" rx="4" fill="{#9e4cbe|#683c84}"/>
    <rect x="15" y="47" width="19" height="15" rx="4" fill="#03b19f" transform="rotate(-10 24 54)"/>
    <path d="M18 55l5 -5 7 3 -5 6Z" fill="none" stroke="#fff" opacity=".7"/>
    </g>
    <g transform="translate(359 0) scale(-1 1)">
    <path d="M8 71L5 80M49 71L52 80" stroke="{#a9875e|#5a4632}" stroke-width="4"/>
    <rect y="42" width="55" height="32" rx="10" fill="{#9e4cbe|#683c84}"/>
    <rect x="7" y="60" width="48" height="11" rx="5" fill="{#9e4cbe|#683c84}" stroke="#d392ca"/>
    <rect y="53" width="10" height="21" rx="4" fill="{#9e4cbe|#683c84}"/>
    <rect x="15" y="47" width="19" height="15" rx="4" fill="{#e2bf55|#957e34}" transform="rotate(-10 24 54)"/>
    <path d="M18 55l5 -5 7 3 -5 6Z" fill="none" stroke="#fff" opacity=".7"/>
    </g>
    <path d="M267 64v14m-11 0h22" stroke="{#425974|#7b8fa8}" stroke-width="3"/>
    <rect x="242" y="62" width="51" height="5" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M252 56h9v6h-9ZM275 56h9v6h-9Z" fill="{#ededed|#bec4ce}"/>
    <path d="M261 57q6 0 0 4m14 -4q-6 0 0 4" fill="none" stroke="{#fff|#c9d0db}"/>
    <rect x="149" y="67" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="150" cy="61" rx="4" ry="7" transform="rotate(-20 150 61)"/>
    <ellipse cx="160" cy="61" rx="4" ry="7" transform="rotate(20 160 61)"/>
    <ellipse cx="155" cy="57" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(155 79)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    <rect x="372" y="67" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="373" cy="61" rx="4" ry="7" transform="rotate(-20 373 61)"/>
    <ellipse cx="383" cy="61" rx="4" ry="7" transform="rotate(20 383 61)"/>
    <ellipse cx="378" cy="57" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(378 79)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="391" cy="61" rx="4" ry="7" transform="rotate(-20 391 61)"/>
    </g>
    <g transform="translate(132 79) scale(1.46) translate(-132 -79)">
    <rect x="126" y="67" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="127" cy="61" rx="4" ry="7" transform="rotate(-20 127 61)"/>
    <ellipse cx="137" cy="61" rx="4" ry="7" transform="rotate(20 137 61)"/>
    <ellipse cx="132" cy="57" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(132 79)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    </g>
    </g>
    </g>`,
  garage: `<g transform="translate(-852 0)">
    <path d="M1110 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1101 11 Q1110 0 1119 11Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="968" y="56" width="84" height="5" rx="1" fill="{#a48764|#5e4c3b}"/>
    ${rcCityCar(1076, 79, 92)}
    <rect x="1206" y="14" width="96" height="66" fill="{#464c5a|#1e2126}"/>
    <rect x="1212" y="18" width="84" height="62" fill="{#bcdcf5|#16223a}"/>
    <rect x="1212" y="66" width="84" height="14" fill="{#86a97b|#3d4a3f}"/>
    <rect x="1204" y="12" width="100" height="4" fill="{#8b93a1|#798295}"/>
    <circle cx="1310" cy="22" r="2.4" fill="{#2459bd|#79a6f6}"/>
    </g>`,
  nursery: `<g transform="translate(-844 0)">
    <g fill="{#e5bfc8|#6c4c57}" opacity="0.9">
    <circle cx="1240" cy="20" r="3"/>
    </g>
    <path d="M1126 0 V10" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <g>
    <path d="M1106 12 H1146 M1106 12 V24 M1126 12 V28 M1146 12 V22" stroke="{#8b95a5|#7a849a}" stroke-width="1" fill="none"/>
    <circle cx="1106" cy="27" r="3.5" fill="{#9a5a00|#f0a43a}"/>
    <path d="M1126 28 l3 5 h-6z" fill="{#08707f|#3cc3d9}"/>
    <path d="M1146 22 q4 2 0 7 q-4 -3 0 -7z" fill="{#e5bfc8|#6c4c57}"/>
    </g>
    <rect x="1068" y="44" width="5" height="34" rx="2" fill="{#d8dadc|#cccfd3}"/>
    <rect x="1180" y="44" width="5" height="34" rx="2" fill="{#d8dadc|#cccfd3}"/>
    <rect x="1072" y="62" width="108" height="8" rx="2" fill="{#e5bfc8|#6c4c57}"/>
    <path d="M1072 50 H1180" stroke="{#e6e8eb|#d9dce1}" stroke-width="3"/>
    <path d="M1072 74 H1180" stroke="{#e6e8eb|#d9dce1}" stroke-width="3"/>
    <path d="M1076 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1084 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1092 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1100 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1108 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1116 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1124 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1132 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1140 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1148 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1156 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1164 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <path d="M1172 52 V74" stroke="{#e6e8eb|#d9dce1}" stroke-width="2.4"/>
    <ellipse cx="1150" cy="61" rx="18" ry="5" fill="{#d8dadc|#cccfd3}" opacity="0.85"/>
    <circle cx="1096" cy="58" r="5" fill="{#d8dadc|#cccfd3}"/>
    <rect x="1208" y="54" width="44" height="22" rx="2" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.8"/>
    <path d="M1208 65 H1252" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <path d="M1222 54 Q1222 38 1230 38 Q1238 38 1238 54Z" fill="{#c9d0db|#59627a}"/>
    <g fill="{#a48764|#5e4c3b}">
    <circle cx="1278" cy="70" r="7"/>
    <circle cx="1278" cy="58" r="5.5"/>
    <circle cx="1273.5" cy="53.5" r="2.2"/>
    <circle cx="1282.5" cy="53.5" r="2.2"/>
    </g>
    <circle cx="1278" cy="70" r="3.5" fill="{#e5bfc8|#6c4c57}"/>
    </g>`,
  teen: `<g transform="translate(-812 0)">
    <path d="M1220 0 V8" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1211 15 Q1220 4 1229 15Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="982" y="18" width="28" height="38" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1046" y="26" width="56" height="32" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1049" y="29" width="50" height="24" fill="{#566079|#2a2f3a}"/>
    <path d="M1074 58 V62 M1066 62 H1082" stroke="{#3a4152|#11141a}" stroke-width="2.4"/>
    <rect x="1110" y="38" width="16" height="24" rx="2" fill="{#464c5a|#1e2126}"/>
    <circle cx="1118" cy="44" r="1.6" fill="{#8b95a5|#7a849a}"/>
    <path d="M1113 52 H1123" stroke="{#566079|#2a2f3a}" stroke-width="2"/>
    <rect x="1036" y="62" width="94" height="4" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1040 66 V78 M1126 66 V78" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <rect x="1054" y="60" width="30" height="3" rx="1.5" fill="{#8b93a1|#798295}"/>
    <path d="M1150 40 Q1150 34 1158 34 H1164 Q1170 34 1170 40 V62 H1150Z" fill="{#7062ca|#50469a}"/>
    <rect x="1146" y="62" width="28" height="5" rx="2" fill="{#7062ca|#50469a}"/>
    <path d="M1160 67 V76 M1150 78 H1170" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <rect x="1196" y="40" width="8" height="36" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1202" y="60" width="82" height="10" rx="2" fill="{#ededed|#bec4ce}"/>
    <rect x="1202" y="70" width="82" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1229.6 60 Q1229.6 54 1237.6 54 H1280 Q1284 54 1284 60 V68 H1229.6Z" fill="{#6b5bd6|#4a3fa0}"/>
    <path d="M1235.6 57H1279 M1233.6 65H1281" stroke="#fff" stroke-dasharray="3 2" opacity=".55"/>
    <rect x="1206" y="52" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1202" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1260 52 a6 6 0 0 1 12 0" fill="none" stroke="{#3a4152|#11141a}" stroke-width="2"/>
    <rect x="1258" y="51" width="4" height="6" rx="1.5" fill="{#464c5a|#1e2126}"/>
    <rect x="1270" y="51" width="4" height="6" rx="1.5" fill="{#464c5a|#1e2126}"/>
    </g>`,
  guest: `<g transform="translate(-886 0)">
    <rect x="1080" y="58" width="24" height="18" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1092 56 V50" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <rect x="1087" y="56" width="10" height="2" rx="1" fill="{#8b93a1|#798295}"/>
    <path d="M1086 50 L1088 42 H1096 L1098 50Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1150" y="20" width="40" height="24" rx="1.5" fill="{#a48764|#5e4c3b}"/>
    <rect x="1152" y="22" width="36" height="20" fill="{#d7e6f4|#2b3a4f}"/>
    <path d="M1154 40 Q1170 26 1186 40Z" fill="{#2459bd|#79a6f6}" opacity="0.5"/>
    <rect x="1110" y="40" width="8" height="36" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1244" y="56" width="6" height="20" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1116" y="60" width="130" height="10" rx="2" fill="{#ededed|#bec4ce}"/>
    <rect x="1116" y="70" width="130" height="4" fill="{#a48764|#5e4c3b}"/>
    <path d="M1158 60 Q1158 54 1166 54 H1242 Q1246 54 1246 60 V68 H1158Z" fill="{#c9dccb|#34483a}"/>
    <path d="M1164 57H1241 M1162 65H1243" stroke="#fff" stroke-dasharray="3 2" opacity=".55"/>
    <rect x="1120" y="52" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1126" y="49" width="22" height="9" rx="4.5" fill="{#d8dadc|#cccfd3}" stroke="{#8b95a5|#7a849a}" stroke-width="0.6"/>
    <rect x="1116" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <rect x="1243" y="74" width="3" height="4" fill="{#a48764|#5e4c3b}"/>
    <rect x="1200" y="50" width="22" height="5" rx="2" fill="{#65b1bf|#376f79}"/>
    <rect x="1272" y="66" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1273" cy="60" rx="4" ry="7" transform="rotate(-20 1273 60)"/>
    <ellipse cx="1283" cy="60" rx="4" ry="7" transform="rotate(20 1283 60)"/>
    <ellipse cx="1278" cy="56" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1278 78)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    </g>`,
  cinema: `<g transform="translate(-822 0)">
    <path d="M1040 4 H1250" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <path d="M1040 4 Q1052 40 1044 72 H1066 V4Z" fill="{#974050|#5e2a35}"/>
    <path d="M1250 4 Q1238 40 1246 72 H1224 V4Z" fill="{#974050|#5e2a35}"/>
    <rect x="1068" y="10" width="154" height="44" fill="{#566079|#2a2f3a}"/>
    <rect x="1066" y="8" width="158" height="3" fill="{#464c5a|#1e2126}"/>
    <rect x="1010" y="40" width="16" height="32" rx="2" fill="{#464c5a|#1e2126}"/>
    <circle cx="1018" cy="50" r="4" fill="{#5e667b|#343842}"/>
    <circle cx="1018" cy="63" r="5" fill="{#5e667b|#343842}"/>
    <path d="M1096 56 Q1096 50 1102 50 H1116 Q1122 50 1122 56 V70 H1096Z" fill="{#7c3b49|#532a34}"/>
    <rect x="1093" y="64" width="32" height="10" rx="3" fill="{#7c3b49|#532a34}"/>
    <rect x="1098" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    <rect x="1116" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    <path d="M1134 56 Q1134 50 1140 50 H1154 Q1160 50 1160 56 V70 H1134Z" fill="{#7c3b49|#532a34}"/>
    <rect x="1131" y="64" width="32" height="10" rx="3" fill="{#7c3b49|#532a34}"/>
    <rect x="1136" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    <rect x="1154" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    <path d="M1172 56 Q1172 50 1178 50 H1192 Q1198 50 1198 56 V70 H1172Z" fill="{#7c3b49|#532a34}"/>
    <rect x="1169" y="64" width="32" height="10" rx="3" fill="{#7c3b49|#532a34}"/>
    <rect x="1174" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    <rect x="1192" y="74" width="4" height="4" fill="{#464c5a|#1e2126}"/>
    </g>`,
  gym: `<g transform="translate(-818 0)">
    <path d="M1060 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1051 11 Q1060 0 1069 11Z" fill="{#bfc5cf|#5d6479}"/>
    <path d="M1200 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1191 11 Q1200 0 1209 11Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="966" y="14" width="56" height="44" rx="2" fill="{#bfcad8|#50586a}" stroke="{#8b95a5|#7a849a}"/>
    <path d="M970 62 H1018 M970 72 H1018 M974 62 V78 M1014 62 V78" stroke="{#3a4152|#11141a}" stroke-width="2.4"/>
    <rect x="1040" y="60" width="60" height="6" rx="3" fill="{#464c5a|#1e2126}"/>
    <path d="M1050 66 V78 M1090 66 V78" stroke="{#8b95a5|#7a849a}" stroke-width="3"/>
    <path d="M1094 60 V36 M1080 36 H1108" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <rect x="1074" y="32" width="6" height="10" rx="1.5" fill="{#464c5a|#1e2126}"/>
    <rect x="1108" y="32" width="6" height="10" rx="1.5" fill="{#464c5a|#1e2126}"/>
    <path d="M1140 74 L1240 70 Q1246 70 1246 76 Q1246 80 1240 80 H1140Z" fill="{#464c5a|#1e2126}"/>
    <path d="M1144 73 L1238 69.5" fill="none" stroke="{#566079|#2a2f3a}" stroke-width="2"/>
    <path d="M1236 70 L1226 30" stroke="{#8b95a5|#7a849a}" stroke-width="3"/>
    <rect x="1214" y="24" width="24" height="10" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1218" y="26" width="16" height="6" rx="1" fill="{#566079|#2a2f3a}"/>
    <path d="M1286 48 V78 M1276 78 H1296" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <circle cx="1286" cy="38" r="12" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}" stroke-width="1.4"/>
    <g>
    <path d="M1286 38 L1286 28 A10 10 0 0 1 1294 33Z M1286 38 L1296 40 A10 10 0 0 1 1290 47Z M1286 38 L1280 46 A10 10 0 0 1 1276 37Z" fill="{#08707f|#3cc3d9}" opacity="0.8"/>
    </g>
    </g>`,
  games: `<g transform="translate(-844 0)">
    <path d="M1110 0 V14 M1160 0 V14" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <path d="M1100 20 Q1102 14 1110 14 H1160 Q1168 14 1170 20Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1100" y="19" width="70" height="2" fill="{#8b93a1|#798295}"/>
    <rect x="1070" y="54" width="130" height="6" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1074" y="54" width="122" height="3" fill="{#3c8a5f|#295e42}"/>
    <path d="M1078 60 L1080 78 M1192 60 L1190 78" stroke="{#a9875e|#5a4632}" stroke-width="5"/>
    <rect x="1086" y="60" width="98" height="6" fill="{#a48764|#5e4c3b}" opacity="0.7"/>
    <circle cx="1110" cy="51.5" r="2.6" fill="{#d8dadc|#cccfd3}"/>
    <circle cx="1146" cy="51.5" r="2.6" fill="{#bf2b2b|#f06a6a}"/>
    <circle cx="1152" cy="51.5" r="2.6" fill="{#9a5a00|#f0a43a}"/>
    <circle cx="1158" cy="51.5" r="2.6" fill="{#464c5a|#1e2126}"/>
    <path d="M1066 30 L1088 52" stroke="{#a9875e|#5a4632}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="1222" y="24" width="64" height="36" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1225" y="27" width="58" height="30" fill="{#566079|#2a2f3a}"/>
    <rect x="1230" y="66" width="48" height="8" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1244" y="62" width="20" height="4" rx="1.5" fill="{#d8dadc|#cccfd3}"/>
    <circle cx="1260" cy="64" r="1" fill="{#8b95a5|#7a849a}"/>
    <path d="M1206 78 Q1204 62 1216 62 Q1226 62 1226 78Z" fill="{#6298c9|#385e81}"/>
    <path d="M1290 78 Q1288 62 1300 62 Q1310 62 1310 78Z" fill="{#da7363|#874a3f}"/>
    </g>`,
  workshop: `<g transform="translate(-742 0)">
    <path d="M1130 0 V4" stroke="{#8b95a5|#7a849a}" stroke-width="1.2"/>
    <path d="M1121 11 Q1130 0 1139 11Z" fill="{#bfc5cf|#5d6479}"/>
    <rect x="968" y="10" width="110" height="46" rx="2" fill="{#a48764|#5e4c3b}" opacity="0.55"/>
    <circle cx="974" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="974" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="974" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="974" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="974" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="982" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="982" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="982" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="982" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="982" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="990" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="990" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="990" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="990" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="990" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="998" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="998" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="998" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="998" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="998" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1006" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1006" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1006" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1006" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1006" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1014" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1014" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1014" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1014" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1014" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1022" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1022" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1022" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1022" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1022" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1030" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1030" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1030" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1030" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1030" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1038" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1038" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1038" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1038" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1038" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1046" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1046" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1046" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1046" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1046" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1054" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1054" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1054" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1054" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1054" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1062" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1062" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1062" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1062" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1062" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1070" cy="16" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1070" cy="24" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1070" cy="32" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1070" cy="40" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <circle cx="1070" cy="48" r="0.8" fill="{#8b93a1|#798295}" opacity="0.6"/>
    <path d="M984 18 V40 M980 18 H988" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <path d="M1000 16 V42" stroke="{#8b95a5|#7a849a}" stroke-width="2.6"/>
    <path d="M996 16 H1004 V22 H996Z" fill="{#8b93a1|#798295}"/>
    <path d="M1018 18 L1024 42 M1030 18 L1024 42" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <circle cx="1044" cy="26" r="6" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <path d="M1060 18 V40" stroke="{#bf2b2b|#f06a6a}" stroke-width="4"/>
    <path d="M1060 40 V46" stroke="{#8b95a5|#7a849a}" stroke-width="1.4"/>
    <rect x="964" y="58" width="120" height="5" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M968 63 V78 M1080 63 V78" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <rect x="972" y="70" width="104" height="3" fill="{#a48764|#5e4c3b}" opacity="0.6"/>
    <rect x="1060" y="50" width="16" height="8" rx="1" fill="{#2459bd|#79a6f6}" opacity="0.8"/>
    <path d="M1068 58 V62" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1000" y="52" width="26" height="6" rx="1" fill="{#ec802b|#b56122}"/>
    <rect x="1150" y="24" width="50" height="40" rx="2" fill="none" stroke="{#3a4152|#11141a}" stroke-width="3"/>
    <rect x="1148" y="62" width="54" height="16" rx="2" fill="{#464c5a|#1e2126}"/>
    <rect x="1156" y="66" width="14" height="6" rx="1" fill="{#566079|#2a2f3a}"/>
    <rect x="1162" y="58" width="20" height="2" rx="1" fill="{#9a5a00|#f0a43a}" opacity="0.85"/>
    <path d="M1152 46 H1198" stroke="{#8b95a5|#7a849a}" stroke-width="1.6"/>
    <g>
    <rect x="1160" y="42" width="10" height="8" rx="1" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}" stroke-width="0.8"/>
    <path d="M1165 50 V52" stroke="{#9a5a00|#f0a43a}" stroke-width="1.4"/>
    </g>
    </g>`,
  cellar: `<g transform="translate(-802 0)">
    <path d="M1100 0 V18" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <circle cx="1100" cy="23" r="5" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1028" y="28" width="64" height="44" rx="2" fill="{#a48764|#5e4c3b}"/>
    <circle cx="1036" cy="36" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1046" cy="36" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1056" cy="36" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1066" cy="36" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1076" cy="36" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1086" cy="36" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1036" cy="46" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1046" cy="46" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1056" cy="46" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1066" cy="46" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1076" cy="46" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1086" cy="46" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1036" cy="56" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1046" cy="56" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1056" cy="56" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1066" cy="56" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1076" cy="56" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1086" cy="56" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1036" cy="66" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1046" cy="66" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1056" cy="66" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1066" cy="66" r="3.6" fill="{#3a4152|#11141a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1076" cy="66" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <circle cx="1086" cy="66" r="3.6" fill="{#8a2b3a|#5e1f2a}" stroke="{#a9875e|#5a4632}" stroke-width="0.8"/>
    <rect x="1028" y="72" width="64" height="6" fill="{#a48764|#5e4c3b}"/>
    <rect x="1186" y="20" width="40" height="56" rx="18" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}"/>
    <rect x="1198" y="40" width="16" height="8" rx="2" fill="{#464c5a|#1e2126}"/>
    <circle cx="1206" cy="44" r="2" fill="{#8b95a5|#7a849a}"/>
    <path d="M1196 76 V82 M1216 76 V82" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <path d="M1206 20 V8 H1240" fill="none" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1252" y="74" width="12" height="6" rx="2" fill="{#e6e5e1|#42495a}" stroke="{#8b95a5|#7a849a}" stroke-width="0.8"/>
    <circle cx="1258" cy="77" r="1.6" fill="{#1d7f46|#4cc57f}"/>
    </g>`,
  attic: `<g transform="translate(-778 0)">
    <polygon points="1140,-60 1600,-60 1600,80 1337,80 1140,-14" fill="{#8b95a5|#2c3242}" opacity="0.55"/>
    <path d="M943 80L1140 -14L1337 80" fill="none" stroke="{#a9875e|#5a4632}" stroke-width="4"/>
    <path d="M1060 24 L1010 48 M1220 24 L1270 48" stroke="{#a9875e|#5a4632}" stroke-width="2.4" opacity="0.8"/>
    <polygon points="1236,22 1262,34 1262,62 1236,50" fill="{#a48764|#5e4c3b}"/>
    <path d="M1140 0 V20" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <circle cx="1140" cy="25" r="5" fill="{#bfc5cf|#5d6479}"/>
    <rect x="1000" y="56" width="30" height="22" fill="{#ec802b|#b56122}" opacity="0.8"/>
    <rect x="1012" y="40" width="24" height="16" fill="{#ec802b|#b56122}"/>
    <path d="M1000 62 H1030 M1012 46 H1036" stroke="{#a9875e|#5a4632}" stroke-width="1.2"/>
    <rect x="1060" y="58" width="46" height="20" rx="3" fill="{#a48764|#5e4c3b}"/>
    <path d="M1060 54 Q1083 46 1106 54 V60 H1060Z" fill="{#a48764|#5e4c3b}"/>
    <path d="M1060 64 H1106" stroke="{#9a5a00|#f0a43a}" stroke-width="1.4"/>
    <rect x="1080" y="60" width="6" height="7" rx="1" fill="{#9a5a00|#f0a43a}"/>
    <path d="M1176 80 Q1200 72 1224 80" fill="none" stroke="{#a9875e|#5a4632}" stroke-width="3"/>
    <path d="M1186 76 L1190 62 M1214 76 L1210 62" stroke="{#a9875e|#5a4632}" stroke-width="2.4"/>
    <path d="M1186 62 H1214 Q1220 62 1222 54 L1226 46 Q1220 44 1216 50 L1212 56 H1190Z" fill="{#bf2b2b|#f06a6a}" opacity="0.75"/>
    <circle cx="1222" cy="48" r="1.2" fill="{#464c5a|#1e2126}"/>
    </g>`,
  veranda: `<g transform="translate(-844 -6)">
    <rect x="1290" y="10" width="40" height="76" fill="{#345574|#183456}"/>
    <rect x="1300" y="40" width="20" height="46" fill="#03b19f"/>
    <polygon points="1060,30 1290,14 1290,86 1060,86" fill="{#e7f1fa|#24324a}" opacity="0.65"/>
    <path d="M1060 30 L1290 14 M1060 30 V86 M1117 26 V86 M1175 22 V86 M1232 18 V86 M1060 56 H1290" fill="none" stroke="{#f7f5f1|#3a4256}" stroke-width="3"/>
    <path d="M1060 30 L1290 14" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <path d="M1146 24 V36 M1204 20 V32" stroke="{#8b95a5|#7a849a}" stroke-width="1"/>
    <circle cx="1146" cy="39" r="3.6" fill="{#bfc5cf|#5d6479}"/>
    <circle cx="1204" cy="35" r="3.6" fill="{#bfc5cf|#5d6479}"/>
    <path d="M1260 16 V28" stroke="{#8b95a5|#7a849a}" stroke-width="1.4"/>
    <g>
    <path d="M1246 28 H1274" stroke="{#a9875e|#5a4632}" stroke-width="3" stroke-linecap="round"/>
    </g>
    <circle cx="1260" cy="28" r="2.4" fill="{#8b93a1|#798295}"/>
    <path d="M1150 60 Q1150 54 1156 54 H1176 Q1182 54 1182 60 V68 H1150Z" fill="{#5b9bd5|#2f5a82}"/>
    <rect x="1144" y="66" width="44" height="8" rx="3" fill="{#5b9bd5|#2f5a82}"/>
    <path d="M1148 74 V82 M1184 74 V82" stroke="{#a9875e|#5a4632}" stroke-width="2.4"/>
    <rect x="1196" y="70" width="20" height="3" rx="1" fill="{#a48764|#5e4c3b}"/>
    <path d="M1206 73 V82" stroke="{#a9875e|#5a4632}" stroke-width="2"/>
    <rect x="1084" y="70" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1085" cy="64" rx="4" ry="7" transform="rotate(-20 1085 64)"/>
    <ellipse cx="1095" cy="64" rx="4" ry="7" transform="rotate(20 1095 64)"/>
    <ellipse cx="1090" cy="60" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1090 82)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    <rect x="1234" y="70" width="12" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <g fill="{#82ad29|#4f9028}">
    <ellipse cx="1235" cy="64" rx="4" ry="7" transform="rotate(-20 1235 64)"/>
    <ellipse cx="1245" cy="64" rx="4" ry="7" transform="rotate(20 1245 64)"/>
    <ellipse cx="1240" cy="60" rx="3.5" ry="8"/>
    </g>
    <path transform="translate(1240 82)" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>
    <path transform="translate(1033 86)" fill="{#7aaf38|#3f6c2f}" d="M-7 0l-3 -4 5 2 -1 -5 4 5 3 -6 1 6 6 -4 -3 6Z M12 0l-2 -3 4 2 2 -4 1 4 4 -2 -2 3Z"/>
    </g>`,
  terrace: `<g transform="translate(-872 0)">
    <path d="M1100 42 Q1140 18 1180 42 Z" fill="{#08707f|#3cc3d9}"/>
    <path d="M1118 42Q1140 18 1162 42Z" fill="#fff" opacity=".42"/>
    <path d="M1100 42h80" stroke="#154961" opacity=".5"/>
    <path d="M1140 42 V76" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <rect x="1116" y="62" width="48" height="4" rx="2" fill="{#a48764|#5e4c3b}"/>
    <rect x="1240" y="64" width="20" height="12" rx="2" fill="{#ec802b|#b56122}"/>
    <circle cx="1244" cy="58" r="7" fill="{#82ad29|#4f9028}"/>
    <circle cx="1256" cy="56" r="8" fill="{#82ad29|#4f9028}"/>
    </g>`,
  garden: `<g transform="translate(-780 -6)">
    <path transform="translate(1180 20) scale(0.87)" d="M-34 5Q-28 4 -23 2Q-19 -2 -13 -1Q-9 -6 -4 -5C1 -14 14 -13 18 -5Q24 -6 28 0L41 5Q7 8 -34 5Z" fill="{#e8f2fb|#3c4f70}"/>
    <g transform="translate(990 52)">
    <circle r="16" fill="{#82ad29|#4f9028}"/>
    <path d="M-16 0 A16 16 0 0 1 16 0" fill="none" stroke="#e5f974" stroke-width=".85" opacity=".8"/>
    <path d="M0 34V-3 M0 6L-7 -1 M0 10L6 4" stroke="{#704326|#352318}" stroke-linecap="round" stroke-width="2.8"/>
    <path d="M-.7 16V-3 M-1 4L-7 -1 M1 8L6 4" stroke="#dc9850" opacity=".57" stroke-width=".75"/>
    </g>
    <path transform="translate(974 86) scale(0.73)" d="M-1 0Q-6 -6 0 -7Q3 -16 11 -10Q18 -23 28 -12Q35 -14 37 -7Q45 -8 42 0Z" fill="{#81b21f|#45851f}" stroke="#d7e963" stroke-width=".6"/>
    <g transform="translate(1024 62)">
    <circle r="10" fill="{#82ad29|#4f9028}"/>
    <path d="M-10 0 A10 10 0 0 1 10 0" fill="none" stroke="#e5f974" stroke-width=".85" opacity=".8"/>
    <path d="M0 24V-3 M0 6L-7 -1 M0 10L6 4" stroke="{#704326|#352318}" stroke-linecap="round" stroke-width="2.8"/>
    <path d="M-.7 16V-3 M-1 4L-7 -1 M1 8L6 4" stroke="#dc9850" opacity=".57" stroke-width=".75"/>
    </g>
    <path transform="translate(1014 86) scale(0.45)" d="M-1 0Q-6 -6 0 -7Q3 -16 11 -10Q18 -23 28 -12Q35 -14 37 -7Q45 -8 42 0Z" fill="{#81b21f|#45851f}" stroke="#d7e963" stroke-width=".6"/>
    <rect x="1046" y="50" width="44" height="30" fill="{#a48764|#5e4c3b}"/>
    <polygon points="1040,52 1068,36 1096,52" fill="#f35612"/>
    <rect x="1062" y="60" width="12" height="20" fill="#03b19f"/>
    <path d="M1047 55h42m-42 5h14m14 0h14m-42 6h14m14 0h14m-42 6h14m14 0h14" stroke="#754820" opacity=".55"/>
    <path d="M1040 52l28 -16 28 16" stroke="#ff9a49" fill="none" stroke-width="1.5"/>
    <circle cx="1068" cy="47" r="3" fill="#44352c"/>
    <rect x="1049" y="58" width="10" height="10" fill="{#bfcad8|#50586a}" stroke="#74462b"/>
    <path d="M1054 58v10m-5 -5h10M1064 63l8 14m-8 0 8 -14" stroke="#fff" opacity=".7"/>
    <circle cx="1072" cy="70" r="1.1" fill="#ffdb71"/>
    <path transform="translate(1081 86) scale(0.52)" d="M-1 0Q-6 -6 0 -7Q3 -16 11 -10Q18 -23 28 -12Q35 -14 37 -7Q45 -8 42 0Z" fill="{#81b21f|#45851f}" stroke="#d7e963" stroke-width=".6"/>
    <rect x="1046" y="80" width="18" height="5" rx="2" fill="{#8b93a1|#798295}"/>
    <g>
    <path d="M1102 82 Q1104 74 1114 74 H1124 Q1132 74 1134 82Z" fill="{#1d7f46|#4cc57f}"/>
    <circle cx="1108" cy="83" r="2.6" fill="{#464a51|#1c1e22}"/>
    <circle cx="1128" cy="83" r="2.6" fill="{#464a51|#1c1e22}"/>
    <path d="M1112 77h10" stroke="#174939" stroke-width="2"/>
    <rect x="1117" y="72" width="7" height="3" rx="1" fill="#e76039"/>
    <path d="M1107 83h2m18 0h2" stroke="#b5cada"/>
    </g>
    <g transform="translate(1150 65)">
    <path d="M0 0V22" stroke="#407336" stroke-width="1.5"/>
    <path d="M0 12q-6 0 -6 -6 6 1 6 6M0 16q6 0 6 -7 -6 1 -6 7" fill="{#82ad29|#4f9028}"/>
    <path d="M-2 -2a2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 -4 0 2 2 0 0 1 0 -4Z" fill="{#e86f5c|#8a4337}"/>
    <circle r="1.9" fill="#fff1a1"/>
    </g>
    <g transform="translate(1160 58)">
    <path d="M0 0V22" stroke="#407336" stroke-width="1.5"/>
    <path d="M0 12q-6 0 -6 -6 6 1 6 6M0 16q6 0 6 -7 -6 1 -6 7" fill="{#82ad29|#4f9028}"/>
    <path d="M-2 -2a2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 -4 0 2 2 0 0 1 0 -4Z" fill="{#f2c94c|#9a7f2a}"/>
    <circle r="1.9" fill="#fff1a1"/>
    </g>
    <g transform="translate(1170 64)">
    <path d="M0 0V22" stroke="#407336" stroke-width="1.5"/>
    <path d="M0 12q-6 0 -6 -6 6 1 6 6M0 16q6 0 6 -7 -6 1 -6 7" fill="{#82ad29|#4f9028}"/>
    <path d="M-2 -2a2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 -4 0 2 2 0 0 1 0 -4Z" fill="{#f5c9d3|#6a4652}"/>
    <circle r="1.9" fill="#fff1a1"/>
    </g>
    <g transform="translate(1180 60)">
    <path d="M0 0V22" stroke="#407336" stroke-width="1.5"/>
    <path d="M0 12q-6 0 -6 -6 6 1 6 6M0 16q6 0 6 -7 -6 1 -6 7" fill="{#82ad29|#4f9028}"/>
    <path d="M-2 -2a2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 -4 0 2 2 0 0 1 0 -4Z" fill="{#6b3fc0|#a98bf0}"/>
    <circle r="1.9" fill="#fff1a1"/>
    </g>
    <rect x="1144" y="77" width="42" height="8" rx="2" fill="{#a48764|#5e4c3b}"/>
    <path d="M1144 79h42" stroke="#f4d0a6"/>
    <path d="M1222 86 V78" stroke="{#8b95a5|#7a849a}" stroke-width="2.4"/>
    <circle cx="1222" cy="77" r="2.6" fill="{#8b93a1|#798295}"/>
    <g transform="translate(1140 66)">
    <path d="M0 20V4m-4 15h8" stroke="#394a54" stroke-width="2.5"/>
    <rect x="-4" y="-5" width="8" height="10" rx="1" fill="{#c9d0db|#59627a}" stroke="#394a54"/>
    <path d="M-6 -5L0 -10 6 -5Z" fill="{#464c5a|#1e2126}"/>
    </g>
    <path transform="translate(1033 86)" fill="{#7aaf38|#3f6c2f}" d="M-7 0l-3 -4 5 2 -1 -5 4 5 3 -6 1 6 6 -4 -3 6Z M12 0l-2 -3 4 2 2 -4 1 4 4 -2 -2 3Z"/>
    </g>`,
  pool: `<g transform="translate(-794 -6)">
    <path transform="translate(1160 22) scale(0.87)" d="M-34 5Q-28 4 -23 2Q-19 -2 -13 -1Q-9 -6 -4 -5C1 -14 14 -13 18 -5Q24 -6 28 0L41 5Q7 8 -34 5Z" fill="{#e8f2fb|#3c4f70}"/>
    <path d="M1010 76 V30" stroke="{#8b95a5|#7a849a}" stroke-width="2"/>
    <path d="M982 36 Q1010 14 1038 36Z" fill="{#da7363|#874a3f}"/>
    <path d="M1001 34 Q1010 18 1019 34Z" fill="{#d8dadc|#cccfd3}" opacity="0.8"/>
    <path d="M1000 68 H1040 L1056 56" fill="none" stroke="{#a9875e|#5a4632}" stroke-width="3" stroke-linecap="round"/>
    <path d="M1004 68 V76 M1036 68 V76 M1052 60 V76" stroke="{#a9875e|#5a4632}" stroke-width="2"/>
    <rect x="1080" y="68" width="198" height="3" rx="1.5" fill="{#d8dadc|#cccfd3}"/>
    <rect x="1084" y="71" width="190" height="15" fill="{#57c3e1|#27708c}"/>
    <g>
    <path d="M1096 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1108 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1120 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1132 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1144 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1156 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1168 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1180 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1192 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1204 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1216 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1228 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1240 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    <path d="M1252 75 q3 -2 6 0 t6 0" fill="none" stroke="#fff" stroke-width="1.2" opacity="0.7"/>
    </g>
    <g>
    <rect x="1240" y="80" width="16" height="6" rx="2" fill="{#6b3fc0|#a98bf0}"/>
    <path d="M1248 80 V74" stroke="{#8b95a5|#7a849a}" stroke-width="1" opacity="0.7"/>
    </g>
    <rect x="1072" y="64" width="10" height="22" rx="2" fill="{#8b93a1|#798295}"/>
    </g>`,
  // The wall of the house, outdoors, behind its door.
  terrace_wall: `<rect x="322" y="0" width="154" height="80" fill="{#f7e6cf|#4a4148}"/>
    <path d="M322 0V80" stroke="{#d9c4a6|#383038}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M316 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M326 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M336 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M346 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M356 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M366 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M376 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M386 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M396 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M406 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M416 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M426 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M436 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M446 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>
    <path d="M456 0h10v11q-5 4 -10 0Z" fill="{#e2674f|#8f4438}"/>
    <path d="M466 0h10v11q-5 4 -10 0Z" fill="{#fff|#a5a9b5}"/>`,
  garden_wall: `<rect x="330" y="0" width="146" height="80" fill="{#efd3b4|#4b3e3c}"/>
    <path d="M330 6H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 14H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 22H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 30H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 38H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 46H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 54H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 62H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 70H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 78H476" stroke="{#d6b38f|#5d4d49}" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330 0V80" stroke="{#c9a27a|#382e2d}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  pool_wall: `<rect x="328" y="0" width="148" height="80" fill="{#d9b27c|#54412f}"/>
    <path d="M334 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M343 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M352 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M361 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M370 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M379 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M388 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M397 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M406 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M415 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M424 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M433 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M442 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M451 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M460 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M469 0V80" stroke="{#b98f5c|#3f3023}" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="324" y="0" width="152" height="5" fill="{#8a6038|#3d2b1f}"/>`,
  loggia_wall: `<rect x="315" y="0" width="160" height="80" fill="{#f3f0ea|#434b5b}"/>
    <path d="M315 8V80" stroke="{#d3d1cd|#363d4b}" stroke-width="1.6"/>`,
};

// The drawing of a place, by day or by night.
export const dayOrNight = (k, name) =>
  DECOR_PARTS[name].replace(/\{([^{}|]*)\|([^{}|]*)\}/g, k("$1", "$2"));

// The furniture of a place, muted, fading in after the text (`fade`), with a clearing behind the subject (`clear`:
// x, y and the two radii).
export const decorSvg = (k, name, dx = 0, m = undefined, clear = [344, 36, 82, 38], fade = true) => {
  let g = `<g transform="translate(${dx} 0)">${muted(k, dayOrNight(k, name), m ?? undefined)}</g>`;
  if (fade) g = fadedIn(g);
  if (!clear) return g;
  const id = nextId();
  const [x, y, rx, ry] = clear;
  return `${g}<radialGradient id="${id}"><stop offset="0" stop-color="${k.wall}" stop-opacity=".95"/><stop offset=".62" stop-color="${k.wall}" stop-opacity=".8"/><stop offset="1" stop-color="${k.wall}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
};
