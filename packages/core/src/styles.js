/** Couleurs par défaut, toutes surchargeables via l'option `colors`. */
export const DEFAULT_COLORS = {
  primary: '#4a2c1f',
  primaryDark: '#2a1810',
  accent: '#e3872d',
  coffee: '#3b1f10',
  crema: '#c58a4f',
  milk: '#efe3d3',
  foam: '#fff8ee',
  chocolate: '#5b2e1a',
  bean: '#5a341f',
  steam: 'rgba(255,255,255,.75)',
  surface: '#fffaf4',
  text: '#2b1a12',
  muted: '#7a6558',
  backdrop: 'rgba(24, 14, 9, .6)'
};

export const DARK_COLORS = {
  surface: '#1f1612',
  text: '#f6ece1',
  muted: '#bba596',
  backdrop: 'rgba(0, 0, 0, .7)'
};

/** camelCase -> --litha-kebab-case */
export const cssVar = (key) => '--litha-' + key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

export const CSS = `
:host { all: initial; }
.overlay {
  position: fixed; inset: 0; z-index: var(--litha-z, 2147483000);
  display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; padding: 16px; box-sizing: border-box;
  background: var(--litha-backdrop);
  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
  opacity: 0; transition: opacity .25s ease;
  font-family: var(--litha-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
}
.overlay.visible { opacity: 1; }
.overlay.inline { position: absolute; border-radius: inherit; padding: 0; }
.overlay.inline .card { max-height: 100%; }
.card {
  position: relative; width: min(360px, 100%); max-height: calc(100vh - 32px); overflow: auto;
  box-sizing: border-box; padding: 20px 22px 22px; border-radius: 22px;
  background: var(--litha-surface); color: var(--litha-text);
  box-shadow: 0 24px 60px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.06) inset;
  text-align: center; outline: none;
  transform: translateY(12px) scale(.97); transition: transform .3s cubic-bezier(.2,.9,.3,1.2);
}
.overlay.visible .card { transform: none; }
.card { z-index: 1; }
.card:focus, .card:focus-visible { outline: none; }
h2 { margin: 4px 28px 10px; font-size: 1.1rem; line-height: 1.3; font-weight: 700; }
.machine { display: block; width: 100%; max-width: 230px; max-height: 42vh; margin: 0 auto; overflow: visible; }
.brand { font: 800 13px/1 system-ui, sans-serif; letter-spacing: 3px; fill: var(--litha-accent); }
.brand-sub { font: 600 6px/1 system-ui, sans-serif; letter-spacing: 3.2px; fill: #fff; opacity: .7; }
.display { font: 700 12px/1 ui-monospace, "SFMono-Regular", Consolas, monospace; fill: var(--litha-accent); letter-spacing: 1px; }
.led { fill: #3c2a21; }
.state-loading .led, .state-finishing .led { fill: #57d36b; animation: blink 1s steps(2) infinite; }
.state-ready .led { fill: #57d36b; }
.state-error .led { fill: #e5484d; }
.stream {
  stroke: var(--litha-stream, var(--litha-coffee)); stroke-width: 4; stroke-linecap: round;
  stroke-dasharray: 7 3; opacity: 0; transition: opacity .2s;
  animation: flow .35s linear infinite;
}
.state-loading .stream, .state-finishing .stream { opacity: 1; }
.steam { opacity: 0; transition: opacity .6s; }
.steam path { animation: steam 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom; }
.steam path:nth-child(2) { animation-delay: .8s; }
.steam path:nth-child(3) { animation-delay: 1.6s; }
.state-finishing .steam { opacity: .35; }
.state-ready .steam { opacity: .45; }
.wave-g { opacity: 0; transition: opacity .3s; }
.wave { animation: wave 1.1s linear infinite; }
.state-ready .wave, .state-error .wave { animation-duration: 3.5s; }
.bubbles circle { fill: rgba(255,255,255,.6); opacity: 0; transform-box: fill-box; }
.state-loading .bubbles circle, .state-finishing .bubbles circle { animation: bubble 1.9s ease-in infinite; }
.bubbles circle:nth-child(2) { animation-delay: .5s; }
.bubbles circle:nth-child(3) { animation-delay: 1s; }
.bubbles circle:nth-child(4) { animation-delay: 1.4s; }
.drops circle { fill: var(--litha-stream, var(--litha-coffee)); opacity: 0; }
.state-ready .drops circle { animation: drop .55s ease-in .15s 1 both; }
.state-ready .drops circle:nth-child(2) { animation-delay: .8s; }
.heart { fill: var(--litha-accent); stroke: #fff; stroke-width: 1.6; stroke-linejoin: round; opacity: 0; transform-box: fill-box; transform-origin: center; }
.state-ready .heart { animation: heart 2.4s ease-out .3s both; }
.beans ellipse { animation: jiggle 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.beans g:nth-child(2n) ellipse { animation-delay: .3s; }
.state-ready .beans ellipse, .state-error .beans ellipse { animation: none; }
.state-ready .glass { animation: served .6s ease-out; }

.bar { position: relative; height: 8px; margin: 14px 4px 6px; border-radius: 99px; background: rgba(127,127,127,.22); overflow: hidden; }
.bar-fill {
  position: absolute; inset: 0; border-radius: inherit; transform-origin: left;
  background: linear-gradient(90deg, var(--litha-crema), var(--litha-accent));
  transform: scaleX(0);
}
.indeterminate .bar-fill { width: 40%; transform: none; animation: slide 1.4s ease-in-out infinite; }
.meta { display: flex; justify-content: space-between; gap: 12px; margin: 0 4px; font-size: .78rem; color: var(--litha-muted); min-height: 1.2em; }
.message { margin: 10px 0 0; min-height: 2.6em; font-size: .92rem; line-height: 1.35; color: var(--litha-text); transition: opacity .25s; }
.message.fade { opacity: 0; }
.actions { display: flex; justify-content: center; margin-top: 12px; }
.actions[hidden] { display: none; }
button {
  font: inherit; cursor: pointer; border: 0; border-radius: 999px;
  -webkit-tap-highlight-color: transparent;
}
button:focus-visible { outline: 3px solid var(--litha-accent); outline-offset: 2px; }
.enjoy { padding: 10px 22px; min-height: 44px; font-weight: 700; background: var(--litha-accent); color: #1d0f08; }
.enjoy:hover { filter: brightness(1.08); }
.icon-btn {
  position: absolute; top: 10px; width: 40px; height: 40px; display: grid; place-items: center;
  background: transparent; color: var(--litha-muted);
}
.icon-btn:hover { background: rgba(127,127,127,.15); color: var(--litha-text); }
.icon-btn svg { width: 20px; height: 20px; }
.sound { left: 10px; }
.close { right: 10px; }
.icon-btn[hidden] { display: none; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

.floating { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.floating span {
  position: absolute; bottom: -30px; width: 14px; height: 20px; border-radius: 50%;
  background: var(--litha-bean); opacity: .5;
  animation: rise linear infinite;
}
.floating span::after { content: ""; position: absolute; left: 6px; top: 3px; width: 2px; height: 14px; border-radius: 2px; background: rgba(0,0,0,.35); transform: rotate(8deg); }

@keyframes flow { to { stroke-dashoffset: -10; } }
@keyframes wave { to { transform: translateX(-20px); } }
@keyframes bubble {
  0% { opacity: 0; transform: translateY(0); }
  15% { opacity: .85; }
  100% { opacity: 0; transform: translateY(calc(var(--rise, 40) * -1px)); }
}
@keyframes drop {
  0% { opacity: 1; transform: translateY(0); }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translateY(calc(var(--fall, 40) * 1px)); }
}
@keyframes heart {
  0% { opacity: 0; transform: translateY(0) scale(.3); }
  25% { opacity: 1; transform: translateY(-14px) scale(1.15); }
  40% { transform: translateY(-22px) scale(1); }
  100% { opacity: 0; transform: translateY(-70px) scale(.9); }
}
@keyframes blink { 50% { opacity: .35; } }
@keyframes steam {
  0% { opacity: 0; transform: translateY(6px) scaleY(.7); }
  40% { opacity: .9; }
  100% { opacity: 0; transform: translateY(-14px) scaleY(1.1); }
}
@keyframes jiggle { 50% { transform: translateY(-1px) rotate(10deg); } }
@keyframes served { 40% { transform: translateY(-4px); } }
@keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@keyframes rise {
  from { transform: translateY(0) rotate(0); }
  to { transform: translateY(-110vh) rotate(540deg); }
}

@media (prefers-color-scheme: dark) {
  .overlay:not(.light) { --litha-dark-vars: 0; }
}

.reduced *, .reduced *::before, .reduced *::after {
  animation: none !important; transition-duration: 0s !important;
}
.reduced .floating, .reduced .bubbles, .reduced .drops { display: none; }
.reduced .heart-g { display: none; }
.reduced.indeterminate .bar-fill { width: 100%; opacity: .45; }
@media (prefers-reduced-motion: reduce) {
  .overlay:not(.motion) *, .overlay:not(.motion) *::before, .overlay:not(.motion) *::after { animation: none !important; transition-duration: 0s !important; }
  .overlay:not(.motion) .floating, .overlay:not(.motion) .bubbles, .overlay:not(.motion) .drops { display: none; }
  .overlay:not(.motion) .heart-g { display: none; }
}
@media (forced-colors: active) {
  .bar-fill { background: Highlight; }
  .card { border: 1px solid CanvasText; }
}
@media (max-height: 520px) {
  .machine { max-height: 34vh; }
  h2 { font-size: 1rem; margin-bottom: 4px; }
  .message { min-height: 0; }
}
`;
