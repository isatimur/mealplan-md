// Farmhouse: a kitchen-table planner. Pale sage paper, bottle-green ink, a red gingham
// band along the top, a butter-yellow prep panel, and Young Serif headings.

const GREEN = '#1f3a2e';
const RED = '#b8322c';
const GINGHAM = `background-color:#fff;background-image:linear-gradient(90deg,rgba(184,50,44,.5) 50%,transparent 50%),linear-gradient(rgba(184,50,44,.5) 50%,transparent 50%);background-size:calc(var(--k)*2.2mm) calc(var(--k)*2.2mm)`;

export default {
  id: 'farmhouse',
  label: 'Farmhouse',
  mood: 'Sage paper, bottle-green serif headings and a red gingham band. Warm and homely.',
  fonts: ['Young+Serif', 'Karla:wght@400;500;700', 'Noto+Naskh+Arabic:wght@400;700'],
  css: `
.theme-farmhouse{--bg:#f3f6ee;--ink:${GREEN};--muted:#5b7165;--line:#c6d4c5;--accent:${RED};--cell:#ffffff;--cell-line:1px solid #c6d4c5;--radius:calc(var(--k)*1.2mm);--gap:.4em;
  --head:"Young Serif","Noto Naskh Arabic",Georgia,serif;--body:"Karla","Noto Naskh Arabic","Helvetica Neue",Arial,sans-serif;--label:"Karla","Noto Naskh Arabic",Arial,sans-serif;--head-weight:400;--cell-head:"Young Serif","Noto Naskh Arabic",Georgia,serif}
.sheet.theme-farmhouse::before{content:"";position:absolute;inset:0 0 auto 0;height:calc(var(--k)*5.2mm);${GINGHAM};border-bottom:calc(var(--k)*.5mm) solid ${GREEN}}
.sheet.theme-farmhouse{padding-top:calc(var(--k)*13mm)}
.theme-farmhouse .pl-title{font-size:3.1em;color:${GREEN}}
.theme-farmhouse .pl-kicker{color:${RED};font-weight:700}
.theme-farmhouse .pl-meta li{text-align:center;padding:.5em 1em;border:1.5px solid ${GREEN};border-radius:calc(var(--k)*1.2mm);background:#fff}
.theme-farmhouse .pl-day{border-bottom:2px solid ${GREEN};border-radius:0;padding-bottom:.45em}
.theme-farmhouse .pl-day b{font-family:var(--head);font-weight:400;font-size:1.45em;text-transform:none;letter-spacing:0;color:${GREEN}}
.theme-farmhouse .pl-day span{color:${RED};font-weight:700}
.theme-farmhouse .pl-slot{font-weight:700;color:${RED}}
.theme-farmhouse .pl-cell{box-shadow:0 .12em 0 #c6d4c5}
.theme-farmhouse .pl-blank{background:transparent;border:1px dashed #c6d4c5;box-shadow:none}
.theme-farmhouse .pl-name{font-weight:400;color:${GREEN}}
.theme-farmhouse .pl-prep{background:#f5e6a6;border:0;border-radius:calc(var(--k)*1.6mm);padding:calc(var(--k)*3.2mm) calc(var(--k)*4mm)}
.theme-farmhouse .pl-prep h2{color:${RED}}
.theme-farmhouse .pl-prep li i{color:#6b5d1f}
.theme-farmhouse .sl-title,.theme-farmhouse .rc-title,.theme-farmhouse .ph-title{color:${GREEN}}
.theme-farmhouse .sl-aisle h2,.theme-farmhouse .ph-aisle h2{--aisle-rule:2px solid ${RED};color:${RED};font-weight:700}
.theme-farmhouse .sl-aisle,.theme-farmhouse .sl-aisle h2{border-bottom-color:${RED}}
.theme-farmhouse .sl-box{border-color:${GREEN};border-radius:calc(var(--k)*.6mm)}
.theme-farmhouse .rc-method li::before{font-family:var(--head);font-size:.9em}
.theme-farmhouse .rc-note{background:#f5e6a6;border:0}
.theme-farmhouse .rc-ing li,.theme-farmhouse .sl-aisle li{border-bottom-style:dashed}
.theme-farmhouse .ph-bar{background:var(--bg)}
`,
};
