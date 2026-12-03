// Structure shared by every theme: page, planner grid, shopping list, recipe card, phone list.
// A theme sets variables and adds skin rules on top. All sizes scale with --k
// (page width / reference width) and --scale (set by the fit script).
//
// Theme variables: --bg --ink --muted --line --accent --cell --cell-line --radius --gap
//   --head --body --label (font stacks)   --day-bg --day-ink (day header; --dc is the day colour)

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d9d4;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px;font-family:system-ui,sans-serif}
ul,ol{list-style:none}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:var(--body);
  font-size:calc(var(--k) * var(--scale, 1) * var(--base, 10pt));line-height:1.3;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.16)}
[data-fit-body]{flex:1 1 auto;min-height:0;overflow:hidden}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:100%}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.tag{white-space:nowrap}

/* Planner */
.planner{--base:10.2pt;padding:calc(var(--k)*9mm) calc(var(--k)*10mm) calc(var(--k)*7.5mm);gap:calc(var(--k)*4.5mm)}
.pl-head{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:2em}
.pl-kicker{font-family:var(--label);font-size:.95em;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.45em}
.pl-title{font-family:var(--head);font-size:2.9em;line-height:1;font-weight:var(--head-weight,700);letter-spacing:var(--head-track,0)}
.pl-meta{display:flex;gap:1.6em;font-family:var(--label);font-size:.92em;color:var(--muted);padding-bottom:.35em}
.pl-meta b{display:block;font-size:1.6em;line-height:1.05;color:var(--ink);font-family:var(--head);font-weight:var(--head-weight,700)}
.pl-body{display:flex;flex-direction:column;gap:calc(var(--k)*3.5mm)}
.pl-grid{flex:1 0 auto;display:grid;grid-template-columns:calc(var(--k)*25mm) repeat(var(--cols),minmax(0,1fr));grid-template-rows:auto repeat(var(--rows),minmax(min-content,1fr));gap:var(--gap)}
.pl-day{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:.5em .3em;text-align:center;background:var(--day-bg,transparent);color:var(--day-ink,var(--ink));font-family:var(--label);border-radius:var(--radius)}
.pl-day b{font-size:1.15em;letter-spacing:.06em;text-transform:uppercase}
.pl-day span{font-size:.9em;opacity:.8}
.pl-day em{font-style:normal;font-size:.8em;margin-top:.2em;letter-spacing:.02em}
.pl-slot{display:flex;align-items:center;overflow-wrap:normal;font-family:var(--label);font-size:.84em;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);padding-inline-end:.6em;line-height:1.15}
.pl-cell{display:flex;flex-direction:column;gap:.5em;padding:.6em .7em;background:var(--cell);border:var(--cell-line);border-radius:var(--radius);min-width:0}
.pl-meal{display:flex;flex-direction:column;gap:.18em}
.pl-meal+.pl-meal{margin-top:.2em;padding-top:.5em;border-top:1px dashed var(--line)}
.pl-name{font-family:var(--cell-head,var(--body));font-weight:700;font-size:1.12em;line-height:1.14}
.pl-sub{font-size:.84em;color:var(--muted);line-height:1.25}
.pl-left{font-size:.84em;font-style:italic;color:var(--muted)}
.pl-extra{font-size:.84em;color:var(--accent);font-weight:600}
.pl-empty{color:var(--line)}
.pl-prep{flex:none;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:.4em 1.2em;padding-top:calc(var(--k)*3mm);border-top:var(--prep-rule,1px solid var(--line))}
.pl-prep h2{grid-column:1/-1;font-family:var(--label);font-size:.9em;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.2em}
.pl-prep section{min-width:0}
.pl-prep h3{font-family:var(--head);font-size:1.05em;font-weight:var(--head-weight,700);margin-bottom:.25em}
.pl-prep h3 span{font-family:var(--label);font-size:.82em;font-weight:400;color:var(--muted);margin-inline-start:.4em}
.pl-prep li{font-size:.9em;line-height:1.25;padding-inline-start:.9em;position:relative;margin-top:.18em}
.pl-prep li::before{content:"";position:absolute;inset-inline-start:0;top:.5em;width:.4em;height:.4em;border-radius:50%;background:var(--accent)}
.pl-prep li i{font-style:normal;color:var(--muted)}
.pl-foot{flex:none;display:flex;justify-content:space-between;gap:2em;font-family:var(--label);font-size:.86em;color:var(--muted);letter-spacing:.03em}

/* Shopping list on paper */
.listsheet{--base:9.4pt;padding:calc(var(--k)*10mm) calc(var(--k)*9.5mm) calc(var(--k)*8mm);gap:calc(var(--k)*4.5mm)}
.sl-head{flex:none}
.sl-kicker{font-family:var(--label);font-size:.88em;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.4em}
.sl-title{font-family:var(--head);font-size:2.5em;line-height:1;font-weight:var(--head-weight,700);letter-spacing:var(--head-track,0)}
.sl-sub{margin-top:.6em;font-family:var(--label);font-size:.88em;color:var(--muted)}
.sl-cols{column-count:2;column-gap:calc(var(--k)*8mm);height:100%}
.sl-aisle{break-inside:avoid;margin-bottom:1em}
.sl-aisle h2{font-family:var(--label);font-size:.86em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);padding-bottom:.3em;margin-bottom:.35em;border-bottom:var(--aisle-rule,1.5px solid var(--ink))}
.sl-aisle li{display:flex;align-items:baseline;gap:.55em;padding:.22em 0;border-bottom:1px dotted var(--line);line-height:1.2}
.sl-box{flex:none;width:.85em;height:.85em;border:1.4px solid var(--ink);border-radius:var(--box-radius,2px);transform:translateY(.1em)}
.sl-qty{font-weight:700;white-space:nowrap}
.sl-item{min-width:0}
.sl-foot{flex:none;font-size:.9em;color:var(--muted);border-top:1px solid var(--line);padding-top:.7em}
.sl-foot b{color:var(--ink)}

/* Recipe card */
.cardsheet{--base:10.2pt;padding:calc(var(--k)*10.5mm) calc(var(--k)*10mm) calc(var(--k)*8mm);gap:calc(var(--k)*5mm)}
.rc-head{flex:none}
.rc-kicker{font-family:var(--label);font-size:.88em;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.5em}
.rc-title{font-family:var(--head);font-size:2.25em;line-height:1.02;font-weight:var(--head-weight,700);letter-spacing:var(--head-track,0)}
.rc-meta{display:flex;flex-wrap:wrap;gap:.35em 1.1em;margin-top:.8em;font-family:var(--label);font-size:.88em;color:var(--muted)}
.rc-meta b{color:var(--ink)}
.rc-body{display:flex;flex-direction:column;gap:1.1em}
.rc-body h2{font-family:var(--label);font-size:.84em;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.45em}
.rc-ing li{display:flex;gap:.6em;padding:.24em 0;border-bottom:1px dotted var(--line);line-height:1.22}
.rc-ing b{flex:none;min-width:4.2em;font-weight:700}
.rc-ing i{font-style:normal;color:var(--muted)}
.rc-method ol{counter-reset:s}
.rc-method li{counter-increment:s;display:flex;gap:.7em;padding:.3em 0;line-height:1.32}
.rc-method li::before{content:counter(s);flex:none;width:1.45em;height:1.45em;border-radius:50%;background:var(--accent);color:var(--accent-ink,#fff);font-family:var(--label);font-size:.82em;display:grid;place-items:center;margin-top:.1em}
.rc-free{flex:1 1 auto;min-height:4em;display:flex;flex-direction:column}
.rc-lines{flex:1;min-height:2em;background:repeating-linear-gradient(to bottom,transparent 0,transparent 1.9em,var(--line) 1.9em,var(--line) calc(1.9em + 1px))}
.rc-note{font-size:.95em;line-height:1.35;padding:.6em .8em;background:var(--cell);border-radius:var(--radius);border:var(--cell-line)}
.rc-note b{font-family:var(--label);font-size:.84em;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);display:block;margin-bottom:.15em}
.rc-foot{flex:none;display:flex;justify-content:space-between;gap:1em;font-family:var(--label);font-size:.8em;color:var(--muted);border-top:1px solid var(--line);padding-top:.7em}

/* Shopping list as a phone page */
.phone-page{display:block;padding:0;background:var(--bg);min-height:100vh}
.ph{max-width:34rem;margin:0 auto;padding:1.4rem 1rem 6rem;font-family:var(--body);color:var(--ink);font-size:17px;line-height:1.35}
.ph-head{padding:.4rem 0 1rem}
.ph-kicker{font-family:var(--label);font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:.4rem}
.ph-title{font-family:var(--head);font-size:2.1rem;line-height:1.05;font-weight:var(--head-weight,700);letter-spacing:var(--head-track,0)}
.ph-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:.8rem;padding:.7rem 0;background:var(--bg);border-bottom:1px solid var(--line);font-family:var(--label);font-size:.9rem}
.ph-track{flex:1;height:.5rem;border-radius:1rem;background:var(--line);overflow:hidden}
.ph-track i{display:block;height:100%;width:0;background:var(--accent);transition:width .2s}
.ph-clear{font:inherit;color:var(--ink);background:transparent;border:1px solid var(--ink);border-radius:2rem;padding:.3rem .8rem;cursor:pointer}
.ph-clear:focus-visible,.ph-row input:focus-visible+span{outline:3px solid var(--accent);outline-offset:2px}
.ph-aisle{margin-top:1.4rem}
.ph-aisle h2{font-family:var(--label);font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);padding-bottom:.35rem;border-bottom:var(--aisle-rule,1.5px solid var(--ink))}
.ph-row{position:relative;display:flex;align-items:center;gap:.8rem;min-height:3rem;padding:.4rem 0;border-bottom:1px solid var(--line);cursor:pointer}
.ph-row input{position:absolute;opacity:0;width:1px;height:1px}
.ph-row .sl-box{width:1.4rem;height:1.4rem;transform:none;border-width:2px;display:grid;place-items:center}
.ph-row input:checked+.sl-box{background:var(--accent);border-color:var(--accent)}
.ph-row input:checked+.sl-box::after{content:"";width:.35rem;height:.7rem;border:solid var(--accent-ink,#fff);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}
.ph-row .ph-text{flex:1;min-width:0}
.ph-row small{display:block;color:var(--muted);font-size:.78rem}
.ph-row input:checked~.ph-text{opacity:.45;text-decoration:line-through}
.ph-skip{margin-top:1.6rem;color:var(--muted);font-size:.9rem}

@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-of-type{break-after:auto;page-break-after:auto}
  .phone-page{min-height:0}.ph-bar{position:static}.ph-clear{display:none}
}`;

// Shrink each sheet's text in small steps until its body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
export const FIT_SCRIPT = `(function(){function over(b){return b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1}
function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(c){var bs=c.querySelectorAll('[data-fit-body]');var s=1;c.style.setProperty('--scale','1');
function any(){for(var i=0;i<bs.length;i++)if(over(bs[i]))return true;return false}
while(any()&&s>0.5){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}
c.setAttribute('data-scale',String(s));if(any())bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

// Tick-offs for the phone list. The key and the saved list stay on this device.
export const TICK_SCRIPT = `(function(){var root=document.querySelector('.ph');var key='mealplan-md:'+root.getAttribute('data-key');var boxes=[].slice.call(document.querySelectorAll('.ph-row input'));
var saved=[];try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
function paint(){var n=boxes.filter(function(b){return b.checked}).length;document.querySelector('.ph-count').textContent=n+'/'+boxes.length;document.querySelector('.ph-track i').style.width=(boxes.length?100*n/boxes.length:0)+'%';}
function save(){try{localStorage.setItem(key,JSON.stringify(boxes.filter(function(b){return b.checked}).map(function(b){return b.value})))}catch(e){}}
boxes.forEach(function(b){b.checked=saved.indexOf(b.value)>-1;b.addEventListener('change',function(){save();paint()})});
document.querySelector('.ph-clear').addEventListener('click',function(){boxes.forEach(function(b){b.checked=false});save();paint()});paint();})();`;
