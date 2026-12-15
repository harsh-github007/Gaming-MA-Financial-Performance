import {paired} from './robustness.js';
import {byId, signed, num, stats, grid, download, bar} from './study.js';
const name={TTWO:'Take-Two', EA:'Electronic Arts', U:'Unity', NAZARA:'Nazara'};
const span=years=>years.length===1?years[0]:years[0]+'–'+years.at(-1);

export function renderPaired(data){
  function draw(){
    const metric=byId('pairedMetric').value, radius=Number(byId('radius').value);
    const include=byId('includeEvent').value==='yes', omit=byId('omit').value;
    const result=paired(data,metric,radius,include);
    const filtered=omit?paired({...data,deals:data.deals.filter(d=>d.ticker!==omit)},metric,radius,include):result;
    const scale=Math.max(1,...filtered.rows.map(r=>Math.abs(r.change)));
    const influential=result.rows.reduce((a,b)=>Math.abs(a.without-result.mean)>=Math.abs(b.without-result.mean)?a:b);
    const direction=result.low<0 && result.high>0?'The sign changes when a buyer is removed.':'The direction holds across the four omissions.';
    const displayed=filtered.rows.map(r=>[name[r.ticker],span(r.preYears),span(r.postYears),num(r.pre)+'%',num(r.post)+'%',
      signed(r.change),r.low===null?'—':signed(r.low)+' to '+signed(r.high)]);
    const margin=metric.startsWith('operating_margin');
    byId('pairedBody').innerHTML=stats([
      [omit?'Mean without '+name[omit]:'Mean change',signed(filtered.mean)+' pp','Equal weight per buyer'],
      ['Median change',signed(filtered.median)+' pp',filtered.negative+' of '+filtered.rows.length+' declined'],
      ['Mean after one omission',signed(result.low)+' to '+signed(result.high),'Percentage points · all four omissions']
    ])+`<div class="columns"><div>
     <h3>Change by buyer</h3><p class="fine">Later average minus earlier average, in percentage points (pp)</p>
     ${filtered.rows.map(r=>bar(name[r.ticker],r.change,scale)).join('')}
     <small>Negative values extend left of zero. The scale fits the current selection.</small></div>
     <aside class="panelnote"><h3>${omit?'Without '+name[omit]:name[influential.ticker]+' has the largest influence'}</h3>
     <p>Across all four buyers, the mean is <b>${signed(result.mean)} pp</b>. Removing ${name[omit||influential.ticker]} gives
     <b>${signed(omit?filtered.mean:influential.without)} pp</b>.</p><p>${direction}</p></aside></div>
     <p class="fine">${margin&&!omit.includes('NAZARA')?'Nazara reports a margin before depreciation. Remove it to compare the three US issuers. ':''}
     ${metric==='operating_margin_ex_impairment'?'Only separately reported goodwill charges are added back. ':''}
     ${omit==='EA'?'':'The EA baseline includes part of the Codemasters acquisition in FY2021. '}
     This comparison describes reported performance. It cannot isolate a deal’s effect.</p>
     <details><summary>Fiscal windows and sensitivity to one year</summary>
     ${grid(['Buyer','Earlier FY','Later FY','Earlier mean','Later mean','Change (pp)','Omit one year (pp)'],displayed,'Case level sensitivity')}
     <p class="fine">The final column removes each year once and recalculates the difference. A dash means no year can be removed without emptying a window. These ranges measure sensitivity to selection.</p></details>`;
    download(byId('sampleExport'),'acquisition-sensitivity',[
      ['Metric','Years each side','Include transition','Omitted buyer','Buyer','Pre years','Post years','Pre (%)','Post (%)','Change (pp)','Min after year omission (pp)','Max after year omission (pp)','Mean for selected sample (pp)','Four-case mean without this buyer (pp)'],
      ...filtered.rows.map(r=>[metric,radius,include,name[omit]||'None',name[r.ticker],r.preYears.join(' '),r.postYears.join(' '),r.pre,r.post,r.change,r.low,r.high,filtered.mean,result.rows.find(x=>x.ticker===r.ticker).without])
    ]);
  }
  byId('pairedInputs').onchange=draw;
  draw();
}
