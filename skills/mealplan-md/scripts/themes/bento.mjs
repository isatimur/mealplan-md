// Bento: a tidy box of rounded tiles on a cool grey-blue board. Pastel day tiles,
// navy label pills, Bricolage Grotesque headlines.

const NAVY = '#101828';
const COLOURS = ['#cdeadb', '#fbe7a1', '#cfe0fb', '#f9d2d2', '#e0d6f7', '#fcd9b8', '#cdecef'];
const TILE = 'calc(var(--k)*3.2mm)';

export default {
  id: 'bento',
  label: 'Bento',
  mood: 'Rounded white and pastel tiles on a cool board, navy pills, crisp modern type. Calm and tidy.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800', 'Figtree:wght@400;600;700', 'Noto+Sans+Arabic:wght@400;700'],
  css: `
.theme-bento{--bg:#e3e9f2;--ink:${NAVY};--muted:#5b6678;--line:#d3dae6;--accent:#2f5bea;--accent-ink:#fff;--cell:#ffffff;--cell-line:0;--radius:${TILE};--gap:.5em;--day-ink:${NAVY};--head-weight:800;--head-track:-.03em;
  --head:"Bricolage Grotesque","Noto Sans Arabic","Helvetica Neue",Arial,sans-serif;--body:"Figtree","Noto Sans Arabic","Helvetica Neue",Arial,sans-serif;--label:"Figtree","Noto Sans Arabic",Arial,sans-serif;--cell-head:"Bricolage Grotesque","Noto Sans Arabic",sans-serif;--box-radius:30%}
${COLOURS.map((c, i) => `.theme-bento .d${i}{--dc:${c}}`).join('\n')}
.theme-bento.sheet{gap:.55em}
.theme-bento .pl-head{background:#fff;border-radius:${TILE};padding:.9em 1.3em;align-items:center}
.theme-bento .pl-title{font-size:2.7em}
.theme-bento .pl-meta{padding:0;gap:.5em}
.theme-bento .pl-meta li{background:${NAVY};color:#c9d2e2;border-radius:calc(var(--k)*2.4mm);padding:.5em 1.1em;text-align:center}
.theme-bento .pl-meta b{color:#fff;font-size:1.7em}
.theme-bento .pl-day{background:var(--dc)}
.theme-bento .pl-day b{font-family:var(--head);font-weight:700}
.theme-bento .pl-slot{justify-content:center;text-align:center;background:${NAVY};color:#fff;border-radius:${TILE};padding:.4em;font-weight:700;letter-spacing:.08em}
.theme-bento .pl-cell{padding:.7em .85em}
.theme-bento .pl-name{font-weight:700}
.theme-bento .pl-blank{background:rgba(255,255,255,.45)}
.theme-bento .pl-extra{color:var(--accent)}
.theme-bento .pl-prep{background:#fff;border:0;border-radius:${TILE};padding:calc(var(--k)*3.4mm) calc(var(--k)*4.4mm)}
.theme-bento .pl-prep h3{font-weight:700}
.theme-bento .pl-foot{padding:0 .4em}
.theme-bento .sl-head,.theme-bento .rc-head{background:#fff;border-radius:${TILE};padding:1em 1.2em}
.theme-bento .sl-cols{column-gap:.7em}
.theme-bento .sl-aisle{background:#fff;border-radius:${TILE};padding:.8em 1em .6em;margin-bottom:.7em}
.theme-bento .sl-aisle h2,.theme-bento .ph-aisle h2{border-bottom:0;padding-bottom:.1em;color:var(--accent)}
.theme-bento .sl-foot{background:#fff;border:0;border-radius:${TILE};padding:.8em 1em}
.theme-bento .rc-body{gap:.6em}
.theme-bento .rc-ing,.theme-bento .rc-method{background:#fff;border-radius:${TILE};padding:.9em 1.1em}
.theme-bento .rc-note{background:#fff;border-radius:${TILE}}
.theme-bento .rc-foot{border:0;padding-top:.2em}
.theme-bento.phone-page .ph-aisle{background:#fff;border-radius:${TILE};padding:.8rem 1rem .3rem}
.theme-bento .ph-bar{background:var(--bg);border:0}
.theme-bento .ph-clear{border-color:${NAVY};background:#fff}
`,
};
