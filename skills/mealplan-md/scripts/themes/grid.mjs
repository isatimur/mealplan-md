// Grid: a Swiss ruled table. White page, black hairlines, Archivo headlines,
// Space Mono labels, one acid-lime highlight. Empty slots are hatched.

const INK = '#0b0b0b';
const LIME = '#d4ff2a';
const RULE = 'calc(var(--k)*.28mm) solid #0b0b0b';

export default {
  id: 'grid',
  label: 'Minimal grid',
  mood: 'Black hairlines on white, heavy grotesque headlines, mono labels, one lime highlight. Cool and exact.',
  fonts: ['Archivo:wght@400;600;800;900', 'Space+Mono:wght@400;700', 'Noto+Sans+Arabic:wght@400;700'],
  css: `
.theme-grid{--bg:#ffffff;--ink:${INK};--muted:#5d5d5d;--line:#bdbdbd;--accent:${INK};--cell:transparent;--cell-line:0;--radius:0;--gap:0;--head-weight:900;--head-track:-.035em;--accent-ink:#fff;
  --head:"Archivo","Noto Sans Arabic","Helvetica Neue",Arial,sans-serif;--body:"Archivo","Noto Sans Arabic","Helvetica Neue",Arial,sans-serif;--label:"Space Mono","Noto Sans Arabic",ui-monospace,Menlo,monospace;--cell-head:"Archivo","Noto Sans Arabic",sans-serif;--day-bg:${INK};--day-ink:#fff;--aisle-rule:${RULE};--prep-rule:${RULE};--box-radius:0}
.theme-grid .pl-title{font-size:3.7em;text-transform:uppercase;line-height:.92}
.theme-grid .pl-kicker{display:inline-block;background:${LIME};color:${INK};padding:.15em .55em;letter-spacing:.08em;font-weight:700}
.theme-grid .pl-meta b{font-weight:900}
.theme-grid .pl-grid{border-block-end:${RULE};border-inline-end:${RULE}}
.theme-grid .pl-grid>div{border-block-start:${RULE};border-inline-start:${RULE}}
.theme-grid .pl-grid>div:first-child{border:0}
.theme-grid .pl-day{padding:.65em .3em}
.theme-grid .pl-slot{padding:.6em;font-weight:700;color:${INK};background:${LIME}}
.theme-grid .pl-cell{padding:.65em .75em}
.theme-grid .pl-name{font-weight:600;font-size:1.1em}
.theme-grid .pl-blank{background:repeating-linear-gradient(135deg,transparent 0,transparent .45em,rgba(0,0,0,.14) .45em,rgba(0,0,0,.14) calc(.45em + 1px))}
.theme-grid .pl-meal+.pl-meal{border-top:1px solid ${INK}}
.theme-grid .pl-extra{color:${INK};text-decoration:underline;text-decoration-color:${LIME};text-decoration-thickness:.3em;text-underline-offset:-.12em}
.theme-grid .pl-prep{padding-top:calc(var(--k)*3.2mm)}
.theme-grid .pl-prep h3{text-transform:uppercase}
.theme-grid .pl-prep li::before{border-radius:0}
.theme-grid .sl-title,.theme-grid .rc-title,.theme-grid .ph-title{text-transform:uppercase;line-height:.95}
.theme-grid .sl-kicker,.theme-grid .rc-kicker,.theme-grid .ph-kicker{display:inline-block;background:${LIME};color:${INK};padding:.15em .55em;font-weight:700}
.theme-grid .sl-aisle h2,.theme-grid .ph-aisle h2{background:${INK};color:#fff;padding:.4em .6em;border:0}
.theme-grid .sl-aisle li,.theme-grid .rc-ing li{border-bottom:1px solid ${INK}}
.theme-grid .rc-method li::before{border-radius:0}
.theme-grid .rc-note{border-inline-start:calc(var(--k)*1.2mm) solid ${LIME};background:#f4f4f4}
.theme-grid .rc-note b{color:${INK}}
.theme-grid .ph-bar .ph-track{border-radius:0}.theme-grid .ph-track i{background:${INK}}
.theme-grid .ph-row input:checked+.sl-box{background:${INK};border-color:${INK}}
.theme-grid .ph-clear{border-radius:0;font-family:var(--label)}
`,
};
