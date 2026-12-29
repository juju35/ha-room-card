// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture, set on the card itself: a redraw would take them off the banner. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".rc-scene")?.getBoundingClientRect?.();
  const style = root.host?.style;
  if (!box?.width || !style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const to = Math.round(Math.min(Math.max(end - box.left + 14, 34), box.width * limit));
  style.setProperty("--sf0", `${Math.max(0, to - 34)}px`);
  style.setProperty("--sf1", `${to}px`);
};

// ── Styles ───────────────────────────────────────────────────────────────────
// The banner sits edge to edge at the top of the card (over the card's 12 px padding), 90 px high on the full and the
// mini cards: the wall and the floor over its whole width, the scene (256 × 90) at the right, smaller on a narrow card,
// none under 300 px. Everything moving stops with prefers-reduced-motion.
export const RC_BANNER_STYLES = `
  .banner { position: relative; height: 90px; margin: -12px -12px 0; overflow: hidden; color: #17202c;
            --rc-sub: #3f4b5b; --rc-scene-w: calc(168px * var(--k, 1)); }
  .banner.night { color: #f2f5fa; --rc-sub: #c3ccda; }
  .banner:not(:has(~ :not([hidden]))) { margin-bottom: -12px; }
  /* --rc-scene-w is the width the text leaves the scene, which fades in after it; --k its scale. */
  .rc-walls { position: absolute; inset: 0; }
  .rc-scene { position: absolute; right: 0; bottom: calc(10px * (1 - var(--k, 1))); width: calc(256px * var(--k, 1)); height: calc(120px * var(--k, 1)); overflow: hidden;
              -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); }
  /* A photo of the room (picture, #131) in place of the scene: the whole banner, a scrim under the title at the left. */
  .rc-photo { position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat; }
  .rc-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,12,18,.66) 0, rgba(8,12,18,.42) 45%, rgba(8,12,18,.1) 85%); }
  .banner.photo .head { bottom: 0; padding-right: 40px; }
  /* The text: the round icon (its colour is the card's status), the title and the status, on the wall at the left. */
  .banner .head { position: absolute; z-index: 1; left: 0; top: 0; right: 0; bottom: 10px; box-sizing: border-box;
                  padding: 6px calc(var(--rc-scene-w) + 4px) 6px 12px; display: flex; align-items: center; gap: 10px; min-width: 0; }
  .banner .badge { position: relative; width: 40px; height: 40px; background: rgba(255,255,255,.62);
                   box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 24%, transparent); }
  .banner.night .badge { background: rgba(255,255,255,.12); color: color-mix(in srgb, var(--c) 78%, #fff);
                         box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .banner .title { flex: none; min-width: 0; color: inherit; font-size: 16px; font-weight: 500; line-height: 1.25; }
  :host([hide-title]) .banner .title { display: none; }
  :host([hide-title]) .banner .trow:not(:has(> .pill, > .st)) { display: none; }
  .sub { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 6px; min-width: 0; font-size: 13px; line-height: 18px; color: var(--rc-sub); }
  /* The status pill right after the title (8 px), centred on it, in the badge's colour on a frosted tint, while the
     whole title and the pill's whole label fit on that row; otherwise (measured by the card, see _fitPill) it goes on a
     line of its own under the subtitle (data-wrap, the subtitle kept to one line), and when even then the header would
     run into the floor strip, it keeps its dot alone (data-dot); under 200 px only its dot shows (its text stays in its
     title). */
  .banner .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .banner .trow > .title { flex: 0 1 auto; min-width: 0; }
  .banner .trow > .pill, .banner .trow > .st { all: unset; flex: none; min-width: 0; max-width: none; box-sizing: border-box; position: relative;
                               display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 12px;
                               font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; overflow: hidden;
                               background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .banner.night .trow > .pill, .banner.night .trow > .st { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
  .banner .trow > .pill .pt, .banner .trow > .st .pt { position: static; width: auto; height: auto; clip-path: none; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .banner .trow > .pill:not(.action)::before, .banner .trow > .st:not(.action)::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--c); }
  .banner .trow > .pill.action ha-icon, .banner .trow > .st.action ha-icon { --mdc-icon-size: 12px; flex: none; margin-left: -2px; color: var(--c); }
  .banner .trow > .pill.action, .banner .trow > .st.action { cursor: pointer; }
  .banner .trow > .pill.action:hover, .banner .trow > .st.action:hover { background: color-mix(in srgb, var(--c) 28%, rgba(255,255,255,.85)); }
  .banner.night .trow > .pill.action:hover, .banner.night .trow > .st.action:hover { background: color-mix(in srgb, var(--c) 40%, rgba(8,18,38,.6)); }
  .banner .trow > .pill.action:focus-visible, .banner .trow > .st.action:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .banner[data-wrap] .trow { display: contents; }
  .banner[data-wrap] .trow > .title { max-width: 100%; }
  .banner[data-wrap] .trow > .pill, .banner[data-wrap] .trow > .st { order: 9; align-self: flex-start; max-width: 100%; margin-top: 1px; }
  .banner[data-wrap] .titles > .sub, .banner[data-wrap] .hchips { flex-wrap: nowrap; overflow: hidden; }
  /* The overviews' header also holds a row or two of counters: a narrower scene leaves them room. */
  .banner:has(.hchips) { --rc-scene-w: min(168px, 38%); }
  .banner[data-dot] .trow > .pill, .banner[data-dot] .trow > .st { padding: 0 4px; background: none; }
  .banner[data-dot] .trow > .pill .pt, .banner[data-dot] .trow > .st .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @container (max-width: 200px) {
    .banner .trow > .pill, .banner .trow > .st { padding: 0 4px; background: none; }
    .banner .trow > .pill .pt, .banner .trow > .st .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
  /* The detail / expand / collapse button: 24 px, round, frosted, 5 px from the banner's top right corner; over a corner
     the scene leaves free. */
  .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                  background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
  .banner .zoom ha-icon { --mdc-icon-size: 16px; }
  .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner .zoom:hover { color: #33506b; background: rgba(255,255,255,.75); }
  .banner.night .zoom:hover { color: #fff; background: rgba(255,255,255,.22); }
  .banner .head.head { flex-wrap: nowrap; gap: 10px; }
  .banner .head::after { content: none; }
  .banner .hchips { order: 0; flex: none; display: flex; flex-wrap: wrap; gap: 4px; padding-left: 0; margin-top: 2px; }
  /* Chips on the wall (the overviews' counters): a light glass behind them. */
  .banner .chip { background: rgba(255,255,255,.6); }
  .banner.night .chip { background: rgba(10,20,40,.45); }
  @container (max-width: 379px) { .banner { --k: .85; } }
  @container (max-width: 340px) { .banner { --k: .75; } }
  /* A narrow card: no room for the scene beside the text, the wall and the floor stay. */
  @container (max-width: 300px) { .rc-scene { display: none; } .banner, .banner:has(.hchips) { --rc-scene-w: 30px; } .banner:has(.zoom) .head { padding-right: 34px; } }
  ha-card > .banner + .grid, ha-card > .banner + .rs { margin-top: 10px; }
  .rc-scene .sc-blink { animation: sc-blink 1.2s steps(2) infinite; }
  .rc-scene .sc-flow { stroke-dasharray: 3 4; animation: sc-flow 1s linear infinite; }
  .rc-scene .sc-glow { animation: sc-glow 3s ease-in-out infinite; }
  .rc-scene .sc-g1 { animation-delay: -1s; } .rc-scene .sc-g2 { animation-delay: -2s; }
  .rc-scene .sc-glow2 { animation: sc-glow2 4s ease-in-out infinite; }
  .rc-scene .sc-breeze path, .rc-scene .sc-haze { animation: sc-wave 3s ease-in-out infinite; }
  .rc-scene .sc-pir { animation: sc-pir 2s ease-in-out infinite; }
  .rc-scene .sc-snow { animation: sc-snow 2.4s linear infinite; }
  .rc-scene .sc-pp { animation: sc-float 6s ease-in-out infinite; }
  .rc-scene .sc-p1 { animation-delay: -1.5s; } .rc-scene .sc-p2 { animation-delay: -3s; } .rc-scene .sc-p3 { animation-delay: -4.5s; }
  .rc-scene .sc-beam { animation: sc-blink-soft 5s ease-in-out infinite; }
  .rc-scene .sc-leaf { transform-box: fill-box; transform-origin: 50% 100%; animation: sc-sway 4s ease-in-out infinite; }
  .rc-scene .sc-ping { transform-box: fill-box; transform-origin: center; animation: sc-ping 2s ease-out infinite; }
  /* The heat and the air stay seen when nothing moves (a still capture, reduced motion), then come and go — each
     wave starts mid-cycle (negative delays), never shown still before its first cycle. */
  .rc-scene .sc-heat path { opacity: .7; animation: sc-rise 2.8s ease-in-out infinite; }
  .rc-scene .sc-heat path:nth-child(2) { animation-delay: -.9s; } .rc-scene .sc-heat path:nth-child(3) { animation-delay: -1.8s; }
  .rc-scene .sc-air path { opacity: .7; animation: sc-blow 2.2s ease-in-out infinite; }
  .rc-scene .sc-air path:nth-child(2) { animation-delay: -.5s; } .rc-scene .sc-air path:nth-child(3) { animation-delay: -1s; }
  @keyframes sc-blink { 50% { opacity: .2; } }
  @keyframes sc-blink-soft { 50% { opacity: .08; } }
  @keyframes sc-flow { to { stroke-dashoffset: -14; } }
  @keyframes sc-glow { 50% { opacity: .82; } }
  @keyframes sc-glow2 { 50% { opacity: .6; } }
  @keyframes sc-wave { 50% { transform: translateX(-6px); } }
  @keyframes sc-pir { 50% { opacity: .55; } }
  @keyframes sc-snow { from { transform: translateY(-4px); } to { transform: translateY(4px); } }
  @keyframes sc-float { 50% { transform: translate(-6px, -4px); } }
  @keyframes sc-sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes sc-ping { from { transform: scale(1); opacity: .9; } to { transform: scale(2.6); opacity: 0; } }
  @keyframes sc-rise { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: .9; } 100% { opacity: 0; transform: translateY(-14px); } }
  @keyframes sc-blow { 0% { opacity: 0; transform: translateY(-3px); } 35% { opacity: .9; } 100% { opacity: 0; transform: translateY(8px); } }
  @media (prefers-reduced-motion: reduce) { .rc-scene * { animation: none !important; } }
`;
