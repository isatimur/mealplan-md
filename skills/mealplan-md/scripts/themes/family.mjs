// Family: a colourful week for a busy house. Each day owns a colour, headings are
// round and friendly (Fredoka), and the title wears a rainbow.

const COLOURS = ['#e8453c', '#ee7d00', '#2a9d5c', '#1f8fd6', '#7a56e6', '#d6458b', '#0f9d9a'];

export default {
  id: 'family',
  label: 'Colourful family',
  mood: 'A colour for every day, round friendly type and a rainbow title. Bright and busy.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:wght@400;600;800', 'Noto+Sans+Arabic:wght@400;700'],
  css: `
.theme-family{--bg:#fffefb;--ink:#26233a;--muted:#6a6780;--line:#e4e0f0;--accent:#7a56e6;--cell:#ffffff;--cell-line:0;--radius:calc(var(--k)*2.4mm);--gap:.4em;--day-ink:#fff;--accent-ink:#fff;
  --head:"Fredoka","Noto Sans Arabic","Trebuchet MS",sans-serif;--body:"Nunito","Noto Sans Arabic","Trebuchet MS",sans-serif;--label:"Fredoka","Noto Sans Arabic",sans-serif;--cell-head:"Fredoka","Noto Sans Arabic",sans-serif;--head-weight:700;--box-radius:50%}
${COLOURS.map((c, i) => `.theme-family .d${i}{--dc:${c}}`).join('\n')}
.sheet.theme-family{background-image:radial-gradient(circle at 0 0,#ffd23f 0 calc(var(--k)*6mm),transparent calc(var(--k)*6.1mm)),radial-gradient(circle at 100% 100%,#31a8ff 0 calc(var(--k)*6mm),transparent calc(var(--k)*6.1mm)),radial-gradient(circle at 100% 0,#ff6fb5 0 calc(var(--k)*4mm),transparent calc(var(--k)*4.1mm)),radial-gradient(circle at 0 100%,#3bc47f 0 calc(var(--k)*4mm),transparent calc(var(--k)*4.1mm))}
.theme-family .pl-title,.theme-family .sl-title,.theme-family .rc-title,.theme-family .ph-title{background:linear-gradient(90deg,#e8453c,#ee7d00 25%,#2a9d5c 50%,#1f8fd6 75%,#7a56e6);-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.08em}
.theme-family .pl-kicker,.theme-family .sl-kicker,.theme-family .rc-kicker,.theme-family .ph-kicker{color:#7a56e6;font-weight:600;letter-spacing:.1em}
.theme-family .pl-meta li{background:#26233a;color:#fff;border-radius:99em;padding:.45em 1.1em;text-align:center}
.theme-family .pl-meta{color:#d9d6ee}.theme-family .pl-meta b{color:#fff;font-size:1.4em}
.theme-family .pl-day{background:var(--dc);border-radius:var(--radius) var(--radius) .3em .3em}
.theme-family .pl-day b{font-family:var(--head);font-size:1.25em}
.theme-family .pl-slot{justify-content:center;text-align:center;font-weight:600;color:var(--ink);letter-spacing:.02em;text-transform:none;font-size:1em}
.theme-family .pl-cell{background:color-mix(in srgb,var(--dc) 12%,#ffffff);border-radius:.3em .3em var(--radius) var(--radius);border-top:.25em solid var(--dc)}
.theme-family .pl-blank{background:transparent;border:1.5px dashed color-mix(in srgb,var(--dc) 40%,#fff);border-top:1.5px dashed color-mix(in srgb,var(--dc) 40%,#fff)}
.theme-family .pl-name{font-weight:600;font-size:1.15em}
.theme-family .pl-extra{color:var(--dc)}
.theme-family .pl-meal+.pl-meal{border-top-color:var(--dc)}
.theme-family .pl-prep{background:#f2eefe;border:0;border-radius:var(--radius);padding:calc(var(--k)*3.2mm) calc(var(--k)*4mm)}
.theme-family .pl-prep li::before{background:#7a56e6}
.theme-family .sl-aisle h2,.theme-family .ph-aisle h2{display:inline-block;background:#7a56e6;color:#fff;border:0;border-radius:99em;padding:.3em 1em;font-weight:600}
.theme-family .sl-aisle:nth-child(5n+2) h2,.theme-family .ph-aisle:nth-of-type(5n+2) h2{background:#ee7d00}
.theme-family .sl-aisle:nth-child(5n+3) h2,.theme-family .ph-aisle:nth-of-type(5n+3) h2{background:#2a9d5c}
.theme-family .sl-aisle:nth-child(5n+4) h2,.theme-family .ph-aisle:nth-of-type(5n+4) h2{background:#1f8fd6}
.theme-family .sl-aisle:nth-child(5n+5) h2,.theme-family .ph-aisle:nth-of-type(5n+5) h2{background:#d6458b}
.theme-family .sl-aisle h2{margin-bottom:.5em}
.theme-family .sl-box{border-color:#7a56e6;border-width:2px}
.theme-family .rc-method li::before{background:#ee7d00;font-family:var(--head)}
.theme-family .rc-note{background:#f2eefe;border-radius:var(--radius)}
.theme-family .ph-track i{background:linear-gradient(90deg,#2a9d5c,#1f8fd6)}
.theme-family .ph-row input:checked+.sl-box{background:#2a9d5c;border-color:#2a9d5c}
.theme-family .ph-clear{border-color:#7a56e6;color:#7a56e6;font-family:var(--head)}
`,
};
