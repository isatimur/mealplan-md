// Chalkboard: a kitchen blackboard. Slate-green board with chalk dust, a wooden
// frame, hand-lettered Caveat Brush headings and Patrick Hand text in chalk colours.

const CHALK = '#f2efe6';
const COLOURS = ['#ff9eb5', '#ffd36e', '#8fd3ff', '#a6e3a1', '#ffb385', '#c9b3ff', '#f2efe6'];
const DUST = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

export default {
  id: 'chalkboard',
  label: 'Chalkboard',
  mood: 'A slate board in a wooden frame, hand-lettered in chalk colours. Cosy and a little playful.',
  fonts: ['Caveat+Brush', 'Patrick+Hand', 'Noto+Sans+Arabic:wght@400;700'],
  css: `
.theme-chalkboard{--bg:#1d2927;--ink:${CHALK};--muted:#a8b7ad;--line:rgba(242,239,230,.3);--accent:#ffd36e;--accent-ink:#1d2927;--cell:transparent;--cell-line:1.6px dashed rgba(242,239,230,.38);--radius:calc(var(--k)*1.6mm 2.2mm 1.4mm 2.4mm);--gap:.45em;
  --head:"Caveat Brush","Noto Sans Arabic",cursive;--body:"Patrick Hand","Noto Sans Arabic","Comic Sans MS",sans-serif;--label:"Patrick Hand","Noto Sans Arabic",sans-serif;--cell-head:"Patrick Hand","Noto Sans Arabic",sans-serif;--head-weight:400;--head-track:.01em;--box-radius:30%;--aisle-rule:2px dashed rgba(242,239,230,.5)}
${COLOURS.map((c, i) => `.theme-chalkboard .d${i}{--dc:${c}}`).join('\n')}
.sheet.theme-chalkboard{background-image:${DUST},radial-gradient(ellipse at 30% 18%,#2b3b37 0,#1d2927 55%,#162120 100%);border:calc(var(--k)*3.4mm) solid #7b5a3c;border-image:linear-gradient(135deg,#a07c55,#6a4c31 45%,#8f6b46 70%,#5d4229) 1;box-shadow:inset 0 0 calc(var(--k)*8mm) rgba(0,0,0,.45)}
.theme-chalkboard.planner{padding-top:calc(var(--k)*6mm)}
.theme-chalkboard .pl-title{font-size:4em;color:#ffd36e;transform:rotate(-1.2deg);transform-origin:left bottom;text-shadow:0 0 .4em rgba(255,211,110,.25)}
.theme-chalkboard .pl-kicker{font-size:1.05em;letter-spacing:.1em}
.theme-chalkboard .pl-meta li{text-align:center;font-size:1.05em}
.theme-chalkboard .pl-meta b{font-size:2.2em;color:#8fd3ff;font-weight:400}
.theme-chalkboard .pl-day{color:var(--dc);border-bottom:2px solid var(--dc);border-radius:0;padding-bottom:.3em}
.theme-chalkboard .pl-day b{font-family:var(--head);font-weight:400;font-size:1.7em;letter-spacing:.03em}
.theme-chalkboard .pl-day span{opacity:.85}
.theme-chalkboard .pl-slot{font-family:var(--head);font-size:1.45em;letter-spacing:.02em;text-transform:none;color:#ffd36e;justify-content:center;text-align:center}
.theme-chalkboard .pl-cell{border-color:rgba(242,239,230,.34)}
.theme-chalkboard .pl-name{font-size:1.28em;line-height:1.08;color:var(--ink)}
.theme-chalkboard .pl-sub{font-size:.95em}
.theme-chalkboard .pl-left{color:#8fd3ff}
.theme-chalkboard .pl-extra{color:#ffd36e;font-weight:400}
.theme-chalkboard .pl-blank{border-color:rgba(242,239,230,.14)}
.theme-chalkboard .pl-meal+.pl-meal{border-top-color:rgba(242,239,230,.4)}
.theme-chalkboard .pl-prep{border-top:2px dashed rgba(242,239,230,.5)}
.theme-chalkboard .pl-prep h2{font-family:var(--head);font-size:1.6em;letter-spacing:.02em;text-transform:none;color:#a6e3a1}
.theme-chalkboard .pl-prep h3{font-weight:400;font-size:1.3em;color:#ff9eb5}
.theme-chalkboard .pl-prep li{font-size:1em}.theme-chalkboard .pl-prep li::before{background:#ffd36e}
.theme-chalkboard .sl-title,.theme-chalkboard .rc-title,.theme-chalkboard .ph-title{color:#ffd36e;font-size:3.2em}
.theme-chalkboard .rc-title{font-size:2.9em}
.theme-chalkboard .sl-aisle h2,.theme-chalkboard .ph-aisle h2,.theme-chalkboard .rc-body h2{font-family:var(--head);font-size:1.55em;font-weight:400;letter-spacing:.02em;text-transform:none;color:#a6e3a1}
.theme-chalkboard .sl-box{border:1.6px solid var(--ink)}
.theme-chalkboard .rc-method li::before{font-family:var(--head);font-size:1.1em}
.theme-chalkboard .rc-note{border-style:dashed}
.theme-chalkboard .rc-note b{font-family:var(--head);font-size:1.3em;letter-spacing:.02em;text-transform:none;color:#ff9eb5}
.theme-chalkboard .ph-bar{background:var(--bg)}.theme-chalkboard .ph-clear{font-family:var(--body);border-style:dashed}
.theme-chalkboard.phone-page{background-image:${DUST};background-color:#1d2927}
`,
};
