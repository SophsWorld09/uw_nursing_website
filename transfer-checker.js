'use strict';

const transferGuide = 'https://admit.washington.edu/apply/transfer/equivalency-guide/bellevue/';
const transferSearchHash = course=>'#course-equivalency'+(course?'?q='+encodeURIComponent(course):'');
const transferExamples = ['ENGL& 101','MATH& 141','CHEM& 121','CHEM& 161','BIOL& 160','BIOL& 241','MATH 130'];
const transferNursingNotes = {
  'ENGL&101':'The worksheet lists UW ENGL 131 as an English composition example.',
  'ENGL201':'The transfer guide marks it as composition. Ask UW Nursing about using it as your second writing course.',
  'MATH&141':'College-level precalculus is the type of math UW Nursing accepts. Check this class in the nursing course lookup.',
  'MATH130':'UW records STAT 1XX transfer credit. Check whether Nursing accepts it for the statistics prerequisite.',
  'CHEM&121':'UW’s worksheet lists CHEM 120 as a general chemistry example. Confirm how the School of Nursing applies the equivalency to your coursework.',
  'CHEM&161':'UW’s worksheet lists CHEM 142 as a general chemistry example. Bellevue’s chemistry sequence starts with CHEM& 161.',
  'CHEM&261':'The UW transfer guide lists CHEM 237 and 241. Confirm whether UW Nursing wants additional organic chemistry coursework for your planned sequence.',
  'BIOL&160':'General Biology with Lab helps you get to Bellevue Anatomy & Physiology and Microbiology. UW grants BIOL 1XX Natural Sciences credit. The BSN worksheet lists the later sciences separately.',
  'BIOL&241':'Plan BIOL& 241 and BIOL& 242 together for the UW anatomy and physiology sequence.',
  'BIOL&242':'Plan BIOL& 241 and BIOL& 242 together for the UW anatomy and physiology sequence.',
  'BIOL&260':'The transfer guide lists the UW microbiology lecture and lab named on the BSN worksheet.',
  'NUTR&101':'The guide lists UW NUTR 200, the worksheet’s nutrition example.',
  'PSYC&200':'Bellevue lists this course as Lifespan Psychology. Check UW Nursing’s course lookup for the specific prerequisite.'
};
const normalizeTransferCode=value=>String(value).toUpperCase().replace(/[^A-Z0-9&]/g,'');
const withoutAmpersand=code=>code.replace(/&/g,'');

function primaryTransferCodes(listing){
  const source=listing.replace(/^[§*\s]+/,'').split(/\(|formerly|same as|see also/i)[0].trim();
  const first=source.match(/^([A-Z]+(?:\s+[A-Z]+)*\s*&?)\s*(\d{2,3}[A-Z]?)(.*)$/);
  if(!first) return [];
  const [,subject,number,suffix]=first;
  const range=suffix.match(/^\s*[-–]\s*(\d{2,3})/);
  const numbers=[number];
  if(range && /^\d+$/.test(number)){
    for(let current=Number(number)+1;current<=Number(range[1]);current++) numbers.push(String(current));
  } else {
    for(const match of suffix.matchAll(/[,/]\s*(\d{2,3}[A-Z]?)/g)) numbers.push(match[1]);
  }
  return numbers.map(n=>normalizeTransferCode(subject+n));
}
function uwTransferCodes(listing){
  const source=listing.toUpperCase().replace(/\([^)]*\)|\[[^\]]*\]/g,'')
    .split(/\b(?:IF|OTHERWISE|WHEN|PROVIDED|UNLESS)\b|;/)[0];
  const keys=new Set();
  let subject='';
  for(const match of source.matchAll(/(?:^|[,/+–-]|\b(?:AND|OR)\b)\s*(?:([A-Z]+(?:\s+[A-Z]+)*)\s*)?(\d(?:\d{2}[A-Z]?|XX))\b/g)){
    if(match[1]) subject=match[1];
    if(subject) keys.add(normalizeTransferCode(subject+match[2]));
  }
  return [...keys];
}
const transferRows=bellevueTransferRows.map(([subject,bellevue,uw,areas,effective])=>({
  subject,bellevue,uw,areas,effective,codes:primaryTransferCodes(bellevue),uwCodes:uwTransferCodes(uw),historical:/^§|\bthru\b|^Prior to/i.test(effective)||bellevue.startsWith('§')
}));
function transferMatches(query){
  const code=normalizeTransferCode(query);
  if(!code) return [];
  const completeCode=/[A-Z]/.test(code)&&/\d/.test(code);
  const keepAmpersand=code.includes('&');
  const alias=withoutAmpersand(code);
  const scored=transferRows.map(item=>{
    const exact=item.codes.includes(code);
    const close=!keepAmpersand&&item.codes.some(key=>withoutAmpersand(key)===alias);
    if(completeCode) return {item,rank:exact?1:close?2:0};
    const subject=item.subject.toUpperCase().replace(/^§\s*/,'');
    const partial=item.codes.some(key=>withoutAmpersand(key).startsWith(alias) || (/^\d+$/.test(alias)&&key.replace(/^[A-Z&]+/,'').startsWith(alias)));
    return {item,rank:partial||subject.includes(query.trim().toUpperCase())?1:0};
  }).filter(result=>result.rank);
  return scored.sort((a,b)=>Number(a.item.historical)-Number(b.item.historical)||a.rank-b.rank)
    .map(result=>result.item);
}
function transferResults(query,reverse=false){
  if(!query.trim()) return empty(reverse?'Look up a UW course':'Look up a Bellevue course',reverse?'Enter a UW Seattle course code to see Bellevue matches.':'Enter a course code from your schedule or transcript.');
  const found=reverse?reverseTransferMatches(query):transferMatches(query);
  if(!found.length) return empty('No matching entry in the UW guide','Check the exact course code. Ask UW Admissions about an unlisted course.',externalLink('Open the official guide',transferGuide));
  const cards=found.slice(0,32).map(item=>{
    const nursing=item.historical?'':item.codes.map(key=>transferNursingNotes[key]).find(Boolean);
    return '<article class="panel transfer-result"><div class="panel-head"><h2>'+esc(item.bellevue.replace(/^§\s*/,''))+'</h2>'
      +(item.historical?'<span class="pill">Historical</span>':'')+'</div>'
      +'<dl class="details"><div class="full"><dt>'+(item.historical?'Historical UW equivalent':'Transfers to UW as')+'</dt><dd>'+esc(item.uw||'No equivalency listed')+'</dd></div>'
      +'<div><dt>UW areas</dt><dd>'+esc(item.areas||'None listed')+'</dd></div><div><dt>Effective dates</dt><dd>'+esc(item.effective||'None listed')+'</dd></div></dl>'
      +(nursing?'<p class="small fit-note"><strong>BSN worksheet</strong> '+esc(nursing)+'</p>':'')+'</article>';
  }).join('');
  return '<p class="small muted transfer-count" role="status">'+found.length+' '+(found.length===1?'matching entry':'matching entries')+(found.length>32?' · first 32 shown':'')+'</p>'
    +'<div class="stack">'+cards+'</div>';
}
function reverseTransferMatches(query){
  const code=normalizeTransferCode(query).replace(/^UW(?=[A-Z])/,'');
  if(!code) return [];
  const completeCode=/[A-Z]\d(?:\d{2}[A-Z]?|XX)$/.test(code);
  return transferRows.filter(item=>item.uwCodes.some(key=>completeCode?key===code:key.startsWith(code)))
    .sort((a,b)=>Number(a.historical)-Number(b.historical));
}
let reverseTransferQuery='';
function courseEquivalencyPage(){
  main.innerHTML=pageHead(link('UW Nursing requirements','uw-requirements'))
    +'<div class="stack"><section class="panel stack"><h2>UW Seattle → Bellevue College</h2>'
    +'<label class="field"><span>UW Seattle course</span><input name="reverse-transfer-query" type="search" autocomplete="off" placeholder="e.g. ENGL 131" value="'+esc(reverseTransferQuery)+'"></label>'
    +'<div class="actions">'+['ENGL 131','CHEM 142','BIOL 118','NUTR 200'].map(code=>button(code,'reverse-transfer-example',{id:code})).join('')+'</div>'
    +'<div id="reverse-transfer-results">'+transferResults(reverseTransferQuery,true)+'</div></section>'
    +'<section class="panel stack"><h2>Bellevue College → UW Seattle</h2>'
    +'<label class="field"><span>Bellevue College course</span><input name="transfer-query" type="search" autocomplete="off" placeholder="e.g. BIOL& 241" value="'+esc(view.transferQuery)+'"></label>'
    +'<div class="actions">'+transferExamples.map(code=>button(code,'transfer-example',{id:code})).join('')+'</div>'
    +'<div id="transfer-results">'+transferResults(view.transferQuery)+'</div></section>'
    +'<section class="panel stack"><h2>How to read your result</h2><ul class="requirements-list">'
    +'<li><strong>Exact UW course</strong> names the class you’ll receive credit for.</li>'
    +'<li><strong>1XX or 2XX</strong> is general credit at that level. It does not name a specific UW course.</li>'
    +'<li><strong>UW areas:</strong> NSc = Natural Sciences, SSc = Social Sciences, A&amp;H = Arts and Humanities, [C] = Composition, [RSN] = Reasoning, and LC = limited credit.</li>'
    +'<li><strong>Ampersands and dates matter.</strong> Match the exact code and the term you took it. A sequence may need both courses before UW awards the listed credit.</li>'
    +'<li>Check UW Nursing separately to confirm how your transfer credit applies to the BSN prerequisites.</li></ul>'
    +'<div class="actions">'+externalLink('Official Bellevue-to-UW guide',transferGuide)+externalLink('UW BSN prerequisite worksheet',uwPrerequisiteWorksheet)+externalLink('UW Nursing course lookup and admissions',uwAdmission)+'</div></section></div>';
}
document.addEventListener('DOMContentLoaded',()=>{
  paths['course-equivalency']='Equivalency Checker';
  descriptions['course-equivalency']='Look up a course in either direction using the UW Seattle transfer guide.';
  main.addEventListener('input',event=>{
    if(event.target.name!=='reverse-transfer-query') return;
    reverseTransferQuery=event.target.value;
    main.querySelector('#reverse-transfer-results').innerHTML=transferResults(reverseTransferQuery,true);
  });
  main.addEventListener('click',event=>{
    const example=event.target.closest('[data-action="reverse-transfer-example"]');
    if(!example) return;
    const field=main.querySelector('[name="reverse-transfer-query"]');
    field.value=example.dataset.id;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.focus();
  });
  updateNavigation();
  if(view.page==='course-equivalency') courseEquivalencyPage();
});
