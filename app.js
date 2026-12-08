'use strict';

const paths = {
  dashboard:'Dashboard', opportunities:'Opportunities', 'cna-jobs':'CNA', 'cna-jobs-18':'CNA',
  volunteers:'Volunteering', cna:'CNA',
  saved:'Saved opportunities', applications:'Applications', 'course-calendar':'Course Calendar',
  hours:'Hours log', experience:'Work experience', school:'Schooling course planner', 'liberty-requirements':'Liberty graduation requirements', 'school-overlap':'Compare Liberty and UW Nursing', 'course-equivalency':'Course equivalency checker', 'uw-requirements':'UW Nursing requirements', 'adn-requirements':'Bellevue College ADN prerequisites', data:'Data and backup'
};
const icons = {
  pulse:'<path d="M2 12h5l3-6 4 12 3-6h5"/>',
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  hospital:'<path d="M4 21V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M2 21h20M9 21v-4h6v4m-3-13v6m-3-3h6"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5m4-2v6"/>',
  drop:'<path d="M12 3c-2.8 4.3-6 7.3-6 11a6 6 0 0 0 12 0c0-3.7-3.2-6.7-6-11Z"/>',
  bookmark:'<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
  clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="4" rx="1" fill="white"/><path d="M9 11h6m-6 4h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  checklist:'<path d="m3 6 2 2 3-4m-5 9 2 2 3-4m-5 9 2 2 3-4M11 6h10m-10 7h10m-10 7h10"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  dots:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  edit:'<path d="m4 20 4-1 12-12-3-3L5 16l-1 4Zm10-13 3 3"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  phone:'<path d="M6 3h3l2 5-2 2c1 2 3 4 5 5l2-2 5 2v3a2 2 0 0 1-2 2C10 20 4 14 4 5a2 2 0 0 1 2-2Z"/>',
  star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9L6.6 20l1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2m-13 5h18m-9 0v2"/>',
  trash:'<path d="M4 6h16M9 6V3h6v3m-9 0 1 14h10l1-14m-8 4v6m4-6v6"/>'
};
const navGroups = [
  ['', [['dashboard','dashboard']]],
  ['My plan', [['hours','clock'],['experience','work'],['liberty-requirements','checklist'],['course-calendar','calendar'],['course-equivalency','cap'],['applications','clipboard']]],
  ['Explore', [['opportunities','compass'],['volunteers','heart'],['cna','cap'],['saved','bookmark']]]
];
const categoryIcons = {'Hospital':'hospital','Clinic':'hospital','Nursing home':'heart','Volunteer program':'heart','CNA / NAC':'cap','Phlebotomy':'drop'};
const storageKey = 'care-path-v1';
const initial = () => ({opps:refreshOpportunities(structuredClone(seeds)), opportunityRevision, hours:[], checks:[], courses:[{...plannedGeneralBiology}], schoolingRevision, highlights:[], compare:[], goal:patientCareGoal, goalType:'Direct care'});

function upgradeState(data){
  if(!data || typeof data!=='object') return data;
  if(data.courses===undefined){
    data={...data,courses:[],highlights:[],checks:data.checks??[]};
  }
  if(data.opportunityRevision!==opportunityRevision && Array.isArray(data.opps) && data.opps.every(item=>item&&typeof item==='object')){
    data={...data,opps:refreshOpportunities(data.opps,data.opportunityRevision||0),opportunityRevision};
  }
  if(data.schoolingRevision!==schoolingRevision&&Array.isArray(data.courses)){
    const hasGeneralBiology=data.courses.some(item=>item&&typeof item.name==='string'
      && /^(?:BIOL\s*&?\s*160\b|general biology\b)/i.test(item.name.trim()));
    data={...data,schoolingRevision,courses:hasGeneralBiology?data.courses:[...data.courses,{...plannedGeneralBiology}]};
  }
  return {...data,goal:patientCareGoal,goalType:'Direct care'};
}
const validRecords=(records,fields)=>Array.isArray(records) && records.every(record=>record && fields.every(field=>typeof record[field]==='string'));
const courseFields=['id','name','school','term','status','grade','requirement','notes'];
const highlightFields=['id','title','date','category','situation','action','result','bullet'];
const experienceTypes=['Events','MSR training'];
const isCalendarDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
const validExperienceDates=({date,endDate})=>endDate===undefined||endDate===''||(isCalendarDate(date)&&isCalendarDate(endDate)&&endDate>=date);
const isExperience=item=>experienceTypes.includes(item.workType)||item.workType==='Front desk';
function validState(data) {
  return data && ['opps','hours','checks','compare'].every(key=>Array.isArray(data[key]))
    && data.opps.every(record=>record && typeof record.id==='string' && typeof record.name==='string' && categories.includes(record.category) && kinds.includes(record.kind) && Object.hasOwn(eligibility,record.age) && stages.includes(record.status))
    && data.hours.every(record=>record && typeof record.id==='string' && typeof record.site==='string' && typeof record.date==='string' && Number.isFinite(record.duration) && record.duration>0 && (hourTypes.includes(record.type)||legacyHourTypes.includes(record.type)))
    && data.checks.every(record=>record && typeof record.id==='string' && typeof record.text==='string' && checklistGroups.includes(record.group))
    && validRecords(data.courses,courseFields) && data.courses.every(record=>schoolStatuses.includes(record.status)
      && (record.collegeCredits===undefined||record.collegeCredits===''||(typeof record.collegeCredits==='string'&&Number.isFinite(Number(record.collegeCredits))&&Number(record.collegeCredits)>0))
      && (record.libertyCredits===undefined||record.libertyCredits===''||(typeof record.libertyCredits==='string'&&Number.isFinite(Number(record.libertyCredits))&&Number(record.libertyCredits)>=0)))
    && validRecords(data.highlights,highlightFields) && data.highlights.every(record=>highlightTypes.includes(record.category)&&validExperienceDates(record)
      && (record.workType===undefined || (isExperience(record) && typeof record.organization==='string' && typeof record.role==='string'))
      && (record.duration===undefined||record.duration===''||(typeof record.duration==='string'&&Number.isFinite(Number(record.duration))&&Number(record.duration)>0)))
    && data.compare.every(id=>typeof id==='string') && Number.isFinite(data.goal) && data.goal>=0 && ['Direct care','Volunteer','All healthcare'].includes(data.goalType)
    && ['opps','hours','checks','courses','highlights'].every(key=>new Set(data[key].map(record=>record.id)).size===data[key].length);
}
function loadState() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return initial();
    const parsed = upgradeState(JSON.parse(raw));
    if (validState(parsed)) return parsed;
  } catch {}
  return initial();
}
let state=loadState();
const view = {page:'dashboard', query:'', age:'', category:'', kind:'', exposure:'', status:'', hourType:'', experienceType:'', transferQuery:''};
const main=document.querySelector('#main');
const sidebar=document.querySelector('#sidebar');
const dialog=document.querySelector('#dialog');
const byId=id=>state.opps.find(item=>item.id===id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" data-icon="'+name+'">'+(icons[name]||icons.compass)+'</svg>';
const tile=(name,tone='')=>'<span class="tile '+tone+'">'+icon(name)+'</span>';
const button=(label,action,{id='',symbol='',tone='secondary',extra=''}={})=>'<button type="button" class="btn '+tone+'" data-action="'+action+'" data-id="'+esc(id)+'" '+extra+'>'+ (symbol?icon(symbol):'')+esc(label)+'</button>';
const iconButton=(label,action,id,symbol,selected=false)=>'<button type="button" class="icon-btn'+(selected?' selected':'')+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-action="'+action+'" data-id="'+esc(id)+'">'+icon(symbol)+'</button>';
const link=(label,page,tone='secondary')=>'<a class="btn '+tone+'" href="#'+page+'">'+esc(label)+'</a>';
const sum=records=>records.reduce((total,record)=>total+record.duration,0);
const number=value=>Number(value.toFixed(2)).toLocaleString('en-US');
const date=value=>{
  if (!isCalendarDate(value)) return '';
  return new Date(value+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
};
const experienceDates=item=>item.endDate&&item.endDate!==item.date
  ?[date(item.date),date(item.endDate)].join(' – '):date(item.date);
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
const safeUrl=value=>{try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}}
const makeId=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
const statusPill=status=>'<span class="pill '+(['Accepted','Active','Completed'].includes(status)?'yes':status==='Closed'?'no':status==='Researching'||status==='On hold'?'':'blue')+'">'+esc(status)+'</span>';
const agePill=age=>'<span class="pill '+esc(age)+'">'+esc(eligibility[age])+'</span>';
const isApplication=item=>item.submitted || activeStages.includes(item.status);
const empty=(title,text,action='')=>'<div class="empty"><h3>'+esc(title)+'</h3><p class="muted small">'+esc(text)+'</p>'+action+'</div>';
let toastTimer;
function notify(message){
  const notice=document.querySelector('#notice');
  notice.textContent=message;
  notice.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{notice.hidden=true;},3500);
}
function persist(message){
  try {localStorage.setItem(storageKey,JSON.stringify(state));if(message) notify(message);}
  catch {notify('Storage is unavailable. Export a backup to keep your changes.');}
  render();
}
function navLink(page,symbol){
  const active=view.page===page||(page==='cna'&&isJobsPage())||(page==='liberty-requirements'&&Object.hasOwn(schoolingViews,view.page)&&view.page!=='course-calendar');
  const total=page==='saved'?state.opps.filter(item=>item.saved).length:0;
  return '<a href="#'+page+'" class="nav-link'+(active?' active':'')+'"'+(active?' aria-current="page"':'')+'>'+icon(symbol)+esc(page==='liberty-requirements'?'Schooling':paths[page])+(total?'<span class="nav-count">'+total+'</span>':'')+'</a>';
}
function updateNavigation(){
  sidebar.innerHTML='<a class="brand" href="#dashboard"><span class="brand-mark">'+icon('pulse')+'</span>'+esc(siteTitle)+'</a><nav>'+navGroups.map(([label,links])=>'<div class="nav-group">'+(label?'<p class="nav-label">'+label+'</p>':'')+links.map(([page,symbol])=>navLink(page,symbol)).join('')+'</div>').join('')+'</nav><div class="sidebar-foot">'+navLink('data','archive')+'</div>';
  document.querySelector('#breadcrumb').innerHTML='<b>'+esc(paths[view.page])+'</b>';
}
function opportunityActions(item){
  return '<div class="actions">'+iconButton(item.saved?'Remove from saved':'Save opportunity','save',item.id,'bookmark',item.saved)+'</div>';
}
function card(item){
  return '<article class="card"><div class="card-top">'+tile(categoryIcons[item.category],item.category==='Hospital'?'':item.category==='Phlebotomy'?'rose':item.category==='CNA / NAC'?'blue':'green')+opportunityActions(item)+'</div>'
    +'<div><p class="meta">'+esc(item.org||item.category)+'</p><h3>'+esc(item.name)+'</h3>'+(item.location?'<p class="location">'+icon('pin')+esc(item.location)+'</p>':'')+'</div>'
    +'<div class="tags">'+agePill(item.age)+'<span class="pill">'+esc(item.kind)+'</span>'+(item.exposure!=='To verify'?'<span class="pill blue">'+esc(item.exposure)+'</span>':'')+'</div>'
    +(item.availability?'<p class="small"><strong>'+esc(item.availability)+'</strong></p>':'')
    +(item.notes||item.ageNotes?'<p class="notes">'+esc(item.notes||item.ageNotes)+'</p>':'')
    +(item.fit?'<p class="small fit-note"><strong>UW fit</strong> '+esc(item.fit)+'</p>':'')
    +'<div class="card-bottom">'+'<div class="actions">'+statusPill(item.status)+externalLink('Source',item.url)+'</div>'+button('Details','details',{id:item.id,tone:'ghost'})+'</div></article>';
}
const heroArt='<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 410 230" preserveAspectRatio="xMidYMid slice"><circle cx="247" cy="114" r="105" fill="#e1cef7" stroke="none"/><circle cx="247" cy="114" r="81" stroke="#c7a6ee"/><circle cx="247" cy="114" r="63" stroke="#cfb1f0"/><ellipse cx="247" cy="114" rx="145" ry="38" transform="rotate(-22 247 114)" stroke="#a77ad9"/><ellipse cx="247" cy="114" rx="128" ry="50" transform="rotate(29 247 114)" stroke="#b18bdd" stroke-dasharray="4 6"/><circle cx="125" cy="166" r="6" fill="#f7efff" stroke="#b88ae9"/><circle cx="350" cy="62" r="8" fill="#be98ea" stroke="none"/><circle cx="378" cy="161" r="4" fill="#a577dd" stroke="none"/><path d="M152 55h16m-8-8v16M335 178h18m-9-9v18" stroke="#a577dd" stroke-width="2"/><rect x="203" y="70" width="88" height="88" rx="25" fill="#b28ae5" stroke="none" transform="rotate(-12 247 114)"/><rect x="199" y="64" width="88" height="88" rx="25" fill="#f7f0ff" stroke="#c6a6ea" transform="rotate(-12 243 108)"/><path d="M214 110h14l8-18 11 31 8-15h15" stroke="#7546c0" stroke-width="4.5"/></svg></div>';
function stat(label,value,symbol,tone,action){
  return '<button class="stat" data-action="'+action+'">'+tile(symbol,tone)+'<span><span class="number">'+value+'</span><span class="stat-label">'+label+'</span></span></button>';
}
const isKlickWay=item=>item.type==='Paid work' && item.site.trim().toLowerCase().startsWith(workSite.toLowerCase());
const workHours=()=>sum(state.hours.filter(isKlickWay));
const displayedHourType=item=>item.type==='Paid care'?'Paid work':item.type;
const matchesHourFilter=item=>view.hourType==='klickway'?isKlickWay(item):!view.hourType||displayedHourType(item)===view.hourType;
const isDirectCare=item=>!isKlickWay(item) && item.contact==='Direct patient care';
const isCustomerServiceWork=item=>item.type==='Paid work'
  && !['Direct patient care','Patient-facing support','Clinical training'].includes(item.contact);

function goalPanel({showRequirement=false}={}){
  const actual=sum(state.hours.filter(isDirectCare));
  const width=Math.min(100,actual/patientCareGoal*100);
  return '<section class="panel"><div class="panel-head"><h2>Patient care hours goal</h2></div>'
    +'<div class="goal-line"><strong>'+number(actual)+' of '+patientCareGoal+' hours</strong></div>'
    +'<div class="progress-track" aria-hidden="true"><span style="width:'+width+'%"></span></div>'
    +(showRequirement?'<blockquote class="hours-requirement">'+esc(uwHealthcareRequirement)+'</blockquote>'
      +'<p class="small muted">UW also looks for supervised experience with direct patient contact and opportunities to work alongside RNs. The counter totals your logged direct patient care hours.</p>'
      +'<div class="actions source-links">'+externalLink('UW BSN healthcare experience requirement',uwAdmission)+'</div>':'')
    +'<div class="actions" style="margin-top:12px">'+button('Log hours','add-hour',{symbol:'plus'})+'</div></section>';
}
function dashboard(){
  const yes=state.opps.filter(item=>item.age==='yes');
  const portfolioOpportunities=state.opps.filter(item=>item.kind==='Volunteer'||item.category==='CNA / NAC'||isCnaJob(item));
  const tracked=portfolioOpportunities.filter(item=>item.next && !['Completed','Closed','On hold'].includes(item.status))
    .sort((a,b)=>Number(isApplication(b)||b.saved)-Number(isApplication(a)||a.saved));
  const deadlines=portfolioOpportunities.filter(item=>item.deadline && !['Applied','Interviewing','Accepted','Active','Completed','Closed','On hold'].includes(item.status)).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,2);
  const todo=(title,subtitle,symbol,tone,action,id='')=>'<button class="next-row" data-action="'+action+'" data-id="'+esc(id)+'">'+tile(symbol,tone)+'<span><strong>'+esc(title)+'</strong><small>'+esc(subtitle)+'</small></span>'+icon('dots').replace('<svg','<svg class="end-icon"')+'</button>';
  const tasks=deadlines.map(item=>todo(item.name,(item.deadline<today()?'Deadline passed · ':'Application deadline · ')+date(item.deadline),'calendar','rose','details',item.id));
  tasks.push(...tracked.filter(item=>!deadlines.includes(item)).slice(0,3-tasks.length)
    .map(item=>todo(item.next,item.org||item.name,categoryIcons[item.category],'green','details',item.id)));
  const shortlist=state.opps.filter(item=>item.saved);
  const featured=(shortlist.length?shortlist:yes).slice(0,3);
  main.innerHTML='<section class="hero"><div class="hero-copy"><h1>'+esc(siteTitle)+'</h1><p>Track shifts, prerequisites, and the accomplishments you’ll want for your application and résumé.</p><div class="actions">'+link('Hours','hours','primary')+link('Schooling','liberty-requirements')+link('Course Calendar','course-calendar')+link('Opportunities','opportunities')+'</div></div>'+heroArt+'</section>'
    +'<section class="stats" aria-label="At a glance">'+stat('Volunteer hours',number(sum(state.hours.filter(item=>item.type==='Volunteer'))),'heart','green','volunteer-hours')+stat('KlickWay work hours',number(workHours()),'work','','work-hours')+stat('Courses completed',state.courses.filter(item=>item.status==='Completed').length,'cap','blue','open-school')+stat('Liberty credits remaining',number(libertyProgress().remaining),'checklist','rose','open-requirements')+'</section>'
    +'<div class="split"><section class="panel"><div class="panel-head"><h2>What to do next</h2></div><div class="actions">'+link('Course Calendar','course-calendar')+link('Volunteering','volunteers')+link('CNA','cna')+'</div>'+tasks.join('')+'</section><div class="stack">'+goalPanel()+'<section class="panel"><div class="panel-head"><h2>Schooling</h2></div><p class="small muted">See your remaining Liberty credits and which Bellevue classes can also help with UW Nursing.</p><div class="actions" style="margin-top:12px">'+link('Schooling requirements','liberty-requirements')+link('Course Calendar','course-calendar','ghost')+'</div></section></div></div>'
    +'<section><div class="section-head"><div><h2>'+(shortlist.length?'Your shortlist':'Options that allow age 17')+'</h2><p class="small muted">'+(shortlist.length?'Revisit the opportunities you’ve saved.':'Check role duties and current openings on each program’s official site.')+'</p></div>'+(shortlist.length?link('View saved','saved','ghost'):button('View all','age-filter',{tone:'ghost'}))+'</div>'
    +(featured.length?'<div class="card-grid">'+featured.map(card).join('')+'</div>':empty('No matches yet','Add opportunities you find and mark the age requirements when you confirm them.',button('Add opportunity','add',{symbol:'plus'})))+'</section>';
}

const descriptions={
  opportunities:'Search by organization, role, or city. Filter by age eligibility and patient contact.',
  'cna-jobs':'Find paid nursing assistant roles and check the employer’s hiring age.',
  'cna-jobs-18':'Find paid nursing assistant roles and check the employer’s hiring age.',
  volunteers:'Track Bloodworks onboarding and explore hospital and other patient-facing volunteer roles.',
  cna:'Compare nursing assistant training, clinical placement, and costs.',
  saved:'Revisit the opportunities you’ve saved.',
  applications:'Track submissions, deadlines, interviews, and follow-ups.',
  hours:'Track shifts, events, and MSR training in one log.',
  experience:'Record your role, responsibilities, and accomplishments from KlickWay or another job.',
  'course-equivalency':'Search Bellevue College courses and see how UW Seattle awards transfer credit.',
  school:'Plan your classes and track prerequisites.',
  'liberty-requirements':'See what you still need to graduate from Liberty and which Bellevue College classes you can use.',
  'uw-requirements':'Find Bellevue College courses for the UW Seattle BSN prerequisites.',
  'adn-requirements':'Track the Bellevue College nursing prerequisites using your existing course plan.',
  'school-overlap':'See where a Bellevue College course could help with Liberty graduation and UW Nursing.',
  'course-calendar':'See your planned, in-progress, and completed courses by quarter.',
  data:'Export your tracker or restore a previous backup.'
};
const categoryViews={cna:'CNA / NAC'};
const explorePages=['opportunities','volunteers','cna'];
const availableOpportunityCategories=categories.filter(category=>category!=='Phlebotomy');
const isJobsPage=()=>['cna-jobs','cna-jobs-18'].includes(view.page);
const isCnaJob=item=>item.kind==='Paid job'&&(item.category==='CNA / NAC'||Boolean(item.jobTrack));
const jobTrack=item=>item.age==='yes'?'teen':item.age==='no'||item.jobTrack==='adult'?'adult':'verify';
const externalLink=(label,url)=>{
  const href=safeUrl(url);
  return href?'<a href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(label)+'</a>':'';
};
const pageTabs=(label,entries)=>'<nav class="section-tabs" aria-label="'+esc(label)+'">'+entries.map(([page,name,active])=>'<a class="btn '+(active?'primary':'secondary')+'" href="#'+page+'"'+(active?' aria-current="page"':'')+'>'+esc(name)+'</a>').join('')+'</nav>';
const isExplore=()=>explorePages.includes(view.page)||isJobsPage();
const pageHead=(action='')=>'<div class="page-head"><div><h1>'+esc(paths[view.page])+'</h1><p class="muted">'+esc(descriptions[view.page])+'</p></div>'+action+'</div>';
function options(values,value){
  return values.map(entry=>{
    const [key,label]=Array.isArray(entry)?entry:[entry,entry];
    return '<option value="'+esc(key)+'"'+(key===value?' selected':'')+'>'+esc(label)+'</option>';
  }).join('');
}
function select(label,name,values,value){
  return '<select aria-label="'+esc(label)+'" name="'+name+'">'+options(values,value)+'</select>';
}
function uwExperiencePanel(){
  return '<section class="panel uw-experience"><h2>What UW Seattle BSN looks for</h2><div class="uw-timing">'
    +'<div><strong>100 hours minimum</strong><span>Hands-on care in one setting</span></div>'
    +'<div><strong>Within 3 months</strong><span>Complete that block in one stretch</span></div>'
    +'<div><strong>Within 12 months</strong><span>Before you apply</span></div></div>'
    +'<p class="small">Look for supervised direct patient contact and time working alongside registered nurses. A CNA certificate alone doesn’t fulfill the experience requirement. Before counting volunteer hours, verify the assignment’s duties and supervision.</p>'
    +'<div class="actions">'+externalLink('UW BSN admissions',uwAdmission)+externalLink('Healthcare experience guide',uwExperienceGuide)+'</div></section>';
}
function trainingTable(items){
  return '<div class="table-wrap"><table class="training-table"><thead><tr>'
    +['Program','Age at 17','Published price','Length','Clinical training and testing','Actions'].map(label=>'<th scope="col">'+label+'</th>').join('')
    +'</tr></thead><tbody>'+items.map(item=>'<tr><th scope="row">'+esc(item.org||item.name)
      +'<br><span class="muted small">'+esc([item.location,item.providerType].filter(Boolean).join(' · '))+'</span><br>'+externalLink('Program source',item.url)
      +'</th><td>'+agePill(item.age)+(item.ageNotes?'<p class="small muted">'+esc(item.ageNotes)+'</p>':'')
      +'</td><td>'+esc(item.cost||'Ask school')+'</td><td>'+esc(item.length||item.schedule||'Ask school')
      +'</td><td>'+esc(item.quality||'Ask about clinical placement, testing, and recent first-time exam pass rates.')
      +'</td><td>'+opportunityActions(item)+button('Details','details',{id:item.id,tone:'ghost'})+'</td></tr>').join('')+'</tbody></table></div>';
}
function jobGroups(items){
  const cards=list=>list.length?'<div class="card-grid">'+list.map(card).join('')+'</div>':'';
  if(view.page==='cna-jobs'){
    const verified=items.filter(item=>jobTrack(item)==='teen');
    const leads=items.filter(item=>jobTrack(item)==='verify');
    return '<div class="stack"><section><h2>Postings that list age 17</h2>'
      +(verified.length?cards(verified):empty('No matching postings with a verified age','Try changing your filters.'))
      +'</section>'+(leads.length?'<section><h2>Nearby leads to ask about</h2><p class="small muted">Hiring age and openings need confirmation.</p>'+cards(leads)+'</section>':'')+'</div>';
  }
  return '<div class="stack"><section><h2>Postings that require 18+</h2>'+cards(items.filter(item=>item.age==='no'))+'</section>'
    +(items.some(item=>item.age!=='no')?'<section><h2>Local CNA job boards</h2><p class="small muted">Check the exact role for age, certification, and current availability.</p>'+cards(items.filter(item=>item.age!=='no'))+'</section>':'')+'</div>';
}
function filterResults(){
  const query=view.query.trim().toLowerCase();
  const base=state.opps.filter(item=>{
    if(view.page!=='saved'&&item.category==='Phlebotomy') return false;
    if(categoryViews[view.page] && item.category!==categoryViews[view.page]) return false;
    if(view.page==='cna' && item.kind!=='Training') return false;
    if(isJobsPage() && (!isCnaJob(item) || (view.page==='cna-jobs-18'?jobTrack(item)!=='adult':jobTrack(item)==='adult'))) return false;
    if(view.page==='volunteers' && item.kind!=='Volunteer') return false;
    if(view.page==='saved' && !item.saved) return false;
    return true;
  });
  const found=base.filter(item=>
    (!view.age||item.age===view.age) && (!view.category||item.category===view.category)
    && (!view.kind||item.kind===view.kind) && (!view.exposure||item.exposure===view.exposure)
    && (!view.status||item.status===view.status)
    && (!query||[item.name,item.org,item.location,item.category,item.notes,item.prereqs,item.providerType,item.fit].join(' ').toLowerCase().includes(query)));
  if(view.page==='volunteers') found.sort((a,b)=>Number(b.id==='bloodworks-des')-Number(a.id==='bloodworks-des')
    || ['yes','unknown','no'].indexOf(a.age)-['yes','unknown','no'].indexOf(b.age));
  const summary='<div class="result-summary"><span class="small muted" role="status">'+found.length+' '+(found.length===1?'opportunity':'opportunities')+'</span>'+'</div>';
  if(!found.length) return summary+empty('No matching opportunities','Try changing the filters or add a new opportunity.',button('Clear filters','clear',{tone:'ghost'}));
  if(view.page==='cna') return summary+trainingTable(found);
  if(isJobsPage()) return summary+jobGroups(found);
  return summary+'<div class="card-grid">'+found.map(card).join('')+'</div>';
}
function browse(){
  const jobs=isJobsPage();
  const training=view.page==='cna';
  main.innerHTML=pageHead(button('Add opportunity','add',{symbol:'plus',tone:'primary'}))
  +(isExplore()?pageTabs('Opportunity sections',explorePages.map(page=>[page,paths[page],page===view.page||(page==='cna'&&jobs)])):'')
  +(training||jobs?pageTabs('CNA sections',[['cna','Training',training],['cna-jobs','Jobs',jobs]]):'')
  +(['opportunities','volunteers'].includes(view.page)?uwExperiencePanel():'')
  +(training?'<p class="notice-box small">Compare clinical placement, exam access, and published prices. Ask schools for their latest first-time pass rates and the full price including testing. '+externalLink('Washington’s approved program directory',waTrainingDirectory)+'</p>':'')
  +(jobs?pageTabs('CNA job age groups',[['cna-jobs','Under 18',view.page==='cna-jobs'],['cna-jobs-18','18+',view.page==='cna-jobs-18']])
    +'<p class="notice-box small">'+(view.page==='cna-jobs'?'No verified age-17 CNA posting near Renton, Bellevue, or Issaquah surfaced in this search. Washington allows some nursing assistant work for minors who are enrolled in or have completed a qualifying program. Employers can set their own minimum age. '+externalLink('Washington youth employment rules',waMinorDuties):'Hospital CNA or patient care technician roles with RN supervision are worth checking for UW. Look for the duties and credentials in each job description.')+'</p>':'')
  +'<div class="toolbar"><label class="search">'+icon('search')+'<input id="search" name="query" type="search" aria-label="Search opportunities" placeholder="Search roles, organizations, or cities" value="'+esc(view.query)+'"></label>'
  +(jobs?'':select('Age eligibility','age',[['','Any age'],...Object.entries(eligibility)],view.age))
  +(categoryViews[view.page]||jobs?'':select('Category','category',[['','All categories'],...(view.page==='saved'?categories:availableOpportunityCategories)],view.category))
  +(!['opportunities','saved'].includes(view.page)?'':select('Opportunity type','kind',[['','All types'],...kinds],view.kind))
  +(training||jobs?'':select('Patient contact','exposure',[['','Any patient contact'],...exposures],view.exposure))
  +select('Status','status',[['','Any status'],...stages],view.status)+'</div><div id="results">'+filterResults()+'</div>';
}
function applications(){
  const items=state.opps.filter(isApplication).filter(item=>!view.status||item.status===view.status).sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'));
  main.innerHTML=pageHead(button('Track an application','track',{symbol:'plus',tone:'primary'}))
    +'<div class="toolbar">'+select('Application status','app-status',[['','Any status'],...stages],view.status)+'<span class="small muted">'+items.length+' tracked</span></div>'
    +(items.length?'<div class="table-wrap"><table><thead><tr><th scope="col">Opportunity</th><th scope="col">Status</th><th scope="col">Submitted</th><th scope="col">Deadline</th><th scope="col">Next step</th><th scope="col">Actions</th></tr></thead><tbody>'
    +items.map(item=>'<tr><td><strong>'+esc(item.name)+'</strong><br><span class="muted">'+esc(item.org||item.category)+'</span></td><td>'+statusPill(item.status)+'</td><td>'+esc(date(item.submitted)||'—')+'</td><td>'+esc(date(item.deadline)||'—')+'</td><td>'+esc(item.next||'—')+'</td><td>'+button('Update','edit',{id:item.id,symbol:'edit'})+'</td></tr>').join('')+'</tbody></table></div>':empty('No applications here','Select an existing opportunity or add one you’re preparing to apply for.'));
}
function experienceHourEntries(){
  return state.highlights.filter(item=>experienceTypes.includes(item.workType)).map(item=>({
    id:item.id,experience:true,site:item.title,organization:item.organization,notes:item.role,
    type:item.workType,date:item.date,endDate:item.endDate,duration:Number(item.duration)||0,contact:''
  }));
}
function filteredHourEntries(entries){
  return entries.filter(matchesHourFilter).sort((a,b)=>(b.endDate||b.date).localeCompare(a.endDate||a.date));
}
function workExperiencePanel(entries){
  return '<section class="panel"><div class="panel-head wrap-head"><h2>Work experience</h2>'
    +button('Log work experience','add-experience',{id:experienceTypes.includes(view.hourType)?view.hourType:'',symbol:'plus'})+'</div><ul class="experience-links">'
    +experienceTypes.map(type=>{
      const items=entries.filter(item=>item.type===type);
      const count=items.length;
      return '<li class="experience-link"><div><h3>'+esc(type)+'</h3><p class="small muted">'+count+' '
        +(count===1?'entry':'entries')+' · '+number(sum(items))+' hrs</p></div>'
        +link('View '+type,experienceHash(type).slice(1),'ghost')+'</li>';
    }).join('')+'</ul></section>';
}
function hoursPage(){
  const klickWayOnly=view.hourType==='klickway';
  const experience=experienceHourEntries();
  const entries=[...state.hours,...experience];
  const items=filteredHourEntries(entries);
  main.innerHTML=pageHead('<div class="actions">'+button('Log KlickWay shift','add-work',{symbol:'work'})+button('Log hours','add-hour',{symbol:'plus',tone:'primary'})+'</div>')
    +'<div class="split">'+goalPanel({showRequirement:true})+'<div class="stack"><section class="panel"><div class="panel-head"><h2>Hours by type</h2></div><div class="mini-list">'
    +[
      ['Volunteer',sum(entries.filter(item=>item.type==='Volunteer'))],
      ['Paid customer service work',sum(entries.filter(isCustomerServiceWork))],
      ['Events',sum(entries.filter(item=>item.type==='Events'))]
    ].map(([label,hours])=>'<div class="mini-row"><strong>'+label+'</strong><span>'+number(hours)+' hrs</span></div>').join('')
    +'</div></section>'+workExperiencePanel(experience)+'</div></div>'
    +'<div class="section-head wrap-head"><h2>Shift log</h2><div class="actions">'
    +select('Hour type','hour-type',[['','All hour types'],['klickway','KlickWay Athletics'],...hourTypes,'MSR training'],view.hourType)
    +(items.length?button('Download CSV','export-hours'):'')+'</div></div>'
    +(items.length?'<div class="table-wrap"><table><thead><tr><th scope="col">Date</th><th scope="col">Organization / role</th><th scope="col">Type</th><th scope="col">Hours</th><th scope="col">Patient contact</th><th scope="col">Actions</th></tr></thead><tbody>'
      +items.map(item=>{
        const context=[item.organization,item.notes].filter(Boolean).join(' · ');
        return '<tr><td>'+esc(experienceDates(item))+'</td><td><strong>'+esc(item.site)+'</strong>'
          +(context?'<br><span class="muted">'+esc(context)+'</span>':'')+'</td><td>'+esc(displayedHourType(item))
          +'</td><td>'+(item.duration?number(item.duration):'—')+'</td><td>'+esc(item.contact||'—')+'</td><td>'
          +button(item.experience?'Edit experience':'Edit',item.experience?'edit-highlight':'edit-hour',{id:item.id,symbol:'edit'})+'</td></tr>';
      }).join('')+'</tbody></table></div>'
      :empty('No entries here','Log a shift, an event, or MSR training.',button(klickWayOnly?'Log KlickWay shift':'Log hours',klickWayOnly?'add-work':'add-hour',{symbol:'plus'})));
}
const schoolingViews={
  'liberty-requirements':'Liberty graduation',
  'uw-requirements':'UW Nursing',
  'adn-requirements':'Bellevue ADN',
  'school-overlap':'Compare both',
  school:'Course planner',
  'course-calendar':'Course Calendar'
};
const bellevueAdnPrerequisites=[
  {name:'Anatomy and physiology I',credits:6,options:[['BIOL& 241','Human Anatomy & Physiology I']]},
  {name:'Anatomy and physiology II',credits:6,options:[['BIOL& 242','Human Anatomy & Physiology II']]},
  {name:'Microbiology',credits:6,options:[['BIOL& 260','Microbiology']]},
  {name:'Chemistry',credits:6,options:[['CHEM& 121','Introduction to Chemistry']],
    note:'If you’re planning CHEM& 161 for UW, ask Bellevue Nursing about a substitution before registering for both.'},
  {name:'Statistics',credits:5,options:[['MATH 130','Introduction to Statistics']]},
  {name:'Nutrition',credits:5,options:[['NUTR& 101','Nutrition']]},
  {name:'Lifespan psychology',credits:5,options:[['PSYC& 200','Lifespan Psychology']]},
  {name:'English composition',credits:5,options:[['ENGL& 101','English Composition I'],['ENGL 201','The Research Paper']]},
  {name:'Professional communication',credits:5,options:[['CMST 252','Communication in a Diverse Healthcare Workplace'],['CMST 250','Communication in a Diverse Workplace'],['CMST 280','Intercultural Communication']],
    note:'Bellevue prefers CMST 252 over CMST 250.'}
];
const schoolingTabs=()=>pageTabs('Schooling views',Object.entries(schoolingViews).map(([page,label])=>[page,label,view.page===page]));
const schoolingSources=links=>'<div class="actions source-links">'+links.map(([label,url])=>externalLink(label,url)).join('')+'</div>';
function schoolingTable(label,columns,rows){
  return '<div class="table-wrap requirement-table"><table class="schooling-table" role="table" aria-label="'+esc(label)+'">'
    +'<thead role="rowgroup"><tr role="row">'+columns.map(column=>'<th role="columnheader" scope="col">'+esc(column)+'</th>').join('')
    +'</tr></thead><tbody role="rowgroup">'+rows.map(cells=>'<tr role="row">'+cells.map((content,index)=>'<td role="cell" data-label="'+esc(columns[index])+'"'
      +(content?'':' data-empty="true"')+'>'+(content||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function libertyHighSchoolCredit(quarterCredits){
  const value=Number(quarterCredits);
  return libertyCreditConversion.find(([label])=>{
    const [min,max=min]=label.split('–').map(Number);
    return Number.isInteger(value)&&value>=min&&value<=max;
  })?.[1];
}
const creditLabel=value=>number(Number(value))+(Number(value)===1?' credit':' credits');
function bellevueCourseOptions(codes,{transferLinks=false,libertyCredits=false}={}){
  return codes.map(code=>{
    const name=transferLinks?'<a href="'+transferSearchHash(code)+'">'+esc(code)+'</a>':esc(code);
    const title=bellevueScienceCourseTitles[code];
    const credits=bellevueCourseCredits[code];
    const highSchool=libertyCredits?libertyHighSchoolCredit(credits):undefined;
    const units=credits?credits+' quarter credits'+(highSchool?' / '+number(highSchool)+' HS '+(highSchool===1?'credit':'credits'):''):'';
    return '<span class="course-credit-option">'+name+(title?' <span>'+esc(title)+'</span>':'')+(units?' <span class="muted">('+units+')</span>':'')+'</span>';
  }).join(' · ');
}
const creditNote=(courses,note)=>bellevueCourseOptions(courses,{libertyCredits:true})+(note?'<p class="small muted course-note">'+esc(note)+'</p>':'');
const bellevueCreditSource=['Bellevue College course catalog',bellevueCatalog];
const isBellevueCourse=course=>/^(?:bellevue(?: college)?|bc)$/i.test(course.school.trim());
function courseCode(name){
  const match=name.trim().toUpperCase().match(/^([A-Z]+)\s*&?\s*(\d{3})\b/);
  if(!match) return '';
  const [,subject,level]=match;
  const aliases={ENGLISH:'ENGL',HEALTH:'HLTH'};
  return (aliases[subject]??subject)+' '+level;
}
function inferredCollegeCredits(course){
  if(!isBellevueCourse(course)) return;
  const code=courseCode(course.name);
  if(!code) return;
  return bellevueCourseCredits[code]??bellevueCourseCredits[code.replace(' ','& ')]
    ??bellevueAdnPrerequisites.find(({options})=>options.some(([option])=>courseCode(option)===code))?.credits;
}
function matchesBellevueOptions(course,codes){
  const code=courseCode(course.name);
  return isBellevueCourse(course)&&Boolean(code)&&codes.some(option=>courseCode(option)===code);
}
const noUwPrerequisite='No UW prerequisite';
function uwRequirementFor(course){
  const assigned=course.requirement.trim().toLowerCase();
  if(assigned===noUwPrerequisite.toLowerCase()) return;
  const explicit=uwPrerequisites.find(([,name])=>name.toLowerCase()===assigned)?.[1];
  return explicit??uwPrerequisites.find(([,name])=>matchesBellevueOptions(course,bellevueForUw[name][0]))?.[1];
}
const plannedCollegeCredits=course=>course.collegeCredits||inferredCollegeCredits(course);
function assignedLibertyRequirement(course){
  if(Object.hasOwn(libertyRequirements,course.libertyRequirement)) return course.libertyRequirement;
  const label=course.requirement.trim().toLowerCase();
  return Object.keys(libertyRequirements).find(name=>name.toLowerCase()===label);
}
function libertyRequirementFor(course){
  const assigned=assignedLibertyRequirement(course);
  if(assigned||!isBellevueCourse(course)) return assigned;
  // The first match gives ENGL& 101 to English 11. A saved override can apply it to English 12 instead.
  const listed=Object.entries(libertyRequirements).find(([,requirement])=>matchesBellevueOptions(course,requirement.courses));
  if(listed) return listed[0];
  if(/independent stud|special topics/i.test(course.name)) return;
  const code=courseCode(course.name);
  if(/^(DANCE|PE|RECED) [1-9]\d{2}$/.test(code)) return 'PE';
  if(/^(ASTR|BIOL|BOTAN|CHEM|ENVS|GEOL|METR|NUTR|OCEA|PHYS) [1-9]\d{2}$/.test(code)
    && inferredCollegeCredits(course)) return 'Science elective';
}
function libertyCreditForCourse(course){
  if(course.libertyCredits!==undefined&&course.libertyCredits!=='') return Number(course.libertyCredits);
  const level=courseCode(course.name).split(' ')[1];
  if(isBellevueCourse(course)&&Number(level)>=100) return libertyHighSchoolCredit(plannedCollegeCredits(course));
}
function libertyProgress(){
  const byRequirement=Object.fromEntries(Object.keys(libertyRequirements).map(name=>[name,0]));
  const completedForCredit=new Map();
  for(const course of state.courses){
    if(course.status!=='Completed') continue;
    const credits=libertyCreditForCourse(course);
    const requirement=libertyRequirementFor(course);
    const code=isBellevueCourse(course)?courseCode(course.name):'';
    if(credits===undefined||(!requirement&&!code)) continue;
    // For duplicate Bellevue records, prefer a user-entered credit amount or assignment.
    const priority=Number(Boolean(course.libertyCredits))*2+Number(Boolean(assignedLibertyRequirement(course)));
    const key=code?'bellevue:'+code:course.id;
    const current=completedForCredit.get(key);
    if(!current||priority>current.priority||(priority===current.priority&&credits>current.credits)){
      completedForCredit.set(key,{credits,requirement,priority});
    }
  }
  let added=0;
  for(const {credits,requirement} of completedForCredit.values()){
    added+=credits;
    if(requirement){
      byRequirement[requirement]=Math.min(libertyRequirements[requirement].credits,byRequirement[requirement]+credits);
    }
  }
  const {earned:baseline,total}=libertyCreditProgress;
  const earned=Math.min(total,baseline+added);
  return {byRequirement,earned,total,remaining:total-earned};
}
function plannedCollegeCreditLabel(course){
  const quarterCredits=plannedCollegeCredits(course);
  const highSchool=libertyCreditForCourse(course);
  return (quarterCredits?' · '+number(Number(quarterCredits))+' quarter credits':'')
    +(highSchool?' · '+number(highSchool)+(course.libertyCredits?' HS ':' estimated HS ')+(highSchool===1?'credit':'credits'):'');
}
function libertyCreditLabel(name){
  const {credits}=libertyRequirements[name];
  return '<strong>'+esc(name)+'</strong><br><span class="small muted">'+number(credits)+' high school '+(credits===1?'credit':'credits')+'</span>';
}
function uwCreditLabel([category,course,credits]){
  return '<strong>'+esc(course)+'</strong><br><span class="small muted">'+esc(category)+' · '+esc(credits)+' quarter credits</span>';
}
function uwCourseOptions(course){
  const [codes,note]=bellevueForUw[course];
  return bellevueCourseOptions(codes,{transferLinks:true})+(note?'<p class="small muted course-note">'+esc(note)+'</p>':'');
}
function requirementProgressBox(content,complete){
  return '<div class="requirement-progress'+(complete?' complete':'')+'">'+content
    +(complete?'<span class="small">Complete</span>':'')+'</div>';
}
function coursePlanEntries(items,action='edit-course',requirement=''){
  return items.map(item=>'<div class="requirement-plan">'+statusPill(item.status)
    +button(item.name,action,{id:item.id,tone:'ghost',extra:requirement?'data-requirement="'+esc(requirement)+'"':''})
    +(item.term?'<span class="small muted">'+esc(item.term)+'</span>':'')+'</div>').join('');
}
function schoolingPlan(label,planned,isLiberty=false,possible=[]){
  return coursePlanEntries(planned)
    +(possible.length?'<p class="small muted">Possible matches · choose to assign</p>'+coursePlanEntries(possible,'assign-liberty-course',label):'')
    +button('Plan course',isLiberty?'plan-liberty-course':'plan-uw-course',{id:label,tone:'ghost',symbol:'plus'});
}
function courseRequirementLabels(course){
  const labels=[uwRequirementFor(course),libertyRequirementFor(course)];
  const note=course.requirement.trim();
  if(note&&note.toLowerCase()!==noUwPrerequisite.toLowerCase()&&!labels.some(label=>label?.toLowerCase()===note.toLowerCase())) labels.push(note);
  return labels.filter(Boolean).join(' · ');
}
function libertyRequirementsPage(){
  const {byRequirement,earned,total,remaining}=libertyProgress();
  const rows=Object.entries(libertyRequirements).map(([name,{credits,courses,note}])=>{
    const applied=byRequirement[name];
    const planned=state.courses.filter(item=>libertyRequirementFor(item)===name);
    const possible=state.courses.filter(item=>!libertyRequirementFor(item)&&matchesBellevueOptions(item,courses));
    return [
      requirementProgressBox('<strong>'+esc(name)+'</strong><span class="small">'+number(applied)+' of '+creditLabel(credits)+'</span>',applied>=credits),
      creditNote(courses,note),
      schoolingPlan(name,planned,true,possible)
    ];
  });
  const conversionRows=libertyCreditConversion.map(([college,highSchool])=>[esc(college),esc(creditLabel(highSchool))]);
  main.innerHTML=pageHead()+schoolingTabs()
    +'<div class="stack"><section class="panel"><p class="graduation-progress"><strong>'+number(earned)+' of '+number(total)+' high school credits earned</strong><span>'+number(remaining)+' credits remaining</span></p>'
    +'<p class="small muted">Starts with your 15 earned credits. Completed Bellevue courses with known credits add to the total once. Listed matches also fill their Liberty requirement. Set a course’s Liberty credits to 0 if its credit is already included in the starting total.</p>'
    +schoolingSources([['Liberty’s Bellevue course guide',libertyRunningStartGuide],['Liberty Running Start',libertyRunningStart],bellevueCreditSource])
    +schoolingTable('Liberty graduation courses',['Liberty requirement','Bellevue College course options','Your course plan'],rows)+'</section>'
    +'<section class="panel"><h2>Running Start credit conversion</h2>'
    +schoolingTable('Quarter credit to high school credit conversion',['Bellevue quarter credits','High school credit'],conversionRows)
    +'<p class="small muted course-note">The district guide lists a separate rule for below-100-level math. A five-credit course in that group earns 0.5 high school credit.</p></section></div>';
}
function uwCreditProgress(courses,minimumCredits,minimumCourses){
  const creditsByCourse=new Map();
  for(const course of courses){
    const credits=Number(plannedCollegeCredits(course));
    if(course.status!=='Completed'||!Number.isFinite(credits)||credits<=0) continue;
    const school=isBellevueCourse(course)?'bellevue':course.school.trim().toLowerCase();
    const name=courseCode(course.name)||course.name.trim().toLowerCase().replace(/\s+/g,' ');
    const key=school+'|'+name;
    creditsByCourse.set(key,Math.max(credits,creditsByCourse.get(key)??0));
  }
  const coursesEarned=creditsByCourse.size;
  const creditsEarned=Array.from(creditsByCourse.values()).reduce((total,credits)=>total+credits,0);
  const applied=Math.min(creditsEarned,minimumCredits);
  return {
    complete:creditsEarned>=minimumCredits&&coursesEarned>=minimumCourses,
    creditLine:number(applied)+' of '+number(minimumCredits)+' quarter credits',
    courseLine:minimumCourses>1?Math.min(coursesEarned,minimumCourses)+' of '+minimumCourses+' courses complete':''
  };
}
function uwRequirementsPage(){
  const sections=[
    ['When you apply', 'At least a 2.0 overall college GPA. Complete three natural science prerequisites with a 3.0 GPA across those courses, or four with a 2.8 GPA across those courses.'],
    ['Before you start', 'Finish all prerequisites and at least 90 quarter credits (60 semester credits). Earn at least a 2.0 (C) in each prerequisite. UW’s worksheet lists a cumulative 2.8 GPA across the six natural sciences.'],
    ['UW application materials', 'Prepare official transcripts from every college attended, your prerequisite coursework, descriptions of experience and training, the required essays, and one recommendation. Transfer applicants also submit a separate UW undergraduate application.']
  ];
  const rows=uwPrerequisites.map(row=>{
    const [,name,credits]=row;
    const planned=state.courses.filter(item=>uwRequirementFor(item)===name);
    const minimumCourses=name==='Two additional social science courses'?2:name==='Three courses'?3:1;
    const minimumCredits=Number(credits.split(/[– ]/)[0]);
    const {complete,creditLine,courseLine}=uwCreditProgress(planned,minimumCredits,minimumCourses);
    const progress='<span class="small">'+esc(creditLine)+'</span>'
      +(courseLine?'<span class="small">'+esc(courseLine)+'</span>':'');
    return [requirementProgressBox(uwCreditLabel(row)+progress,complete),uwCourseOptions(name),schoolingPlan(name,planned)];
  });
  const preparationRows=bellevuePreparation.map(({courses,next,note})=>[
    bellevueCourseOptions(courses,{transferLinks:true}),
    bellevueCourseOptions(next,{transferLinks:true}),
    esc(note),
    coursePlanEntries(state.courses.filter(item=>matchesBellevueOptions(item,courses)))
  ]);
  main.innerHTML=pageHead(link('Open course equivalency checker','course-equivalency','primary'))+schoolingTabs()
    +'<div class="stack"><section class="panel"><h2>UW Seattle BSN prerequisites</h2>'
    +'<p class="small muted">Completed courses count toward each linked prerequisite using their quarter credits. Each counter shows the minimum for that row. Check UW’s worksheet for course and grade requirements.</p>'
    +schoolingSources([['UW prerequisite worksheet (PDF)',uwPrerequisiteWorksheet],['UW Nursing’s prerequisite lookup',uwNursingCourseLookup],bellevueCreditSource])
    +schoolingTable('UW Nursing prerequisites',['UW Seattle BSN requirement','Bellevue College courses for UW','Your course plan'],rows)+'</section>'
    +'<section class="panel"><h2>Bellevue courses to take first</h2><p class="small muted">Check the Bellevue course sequence when planning your quarters.</p>'
    +schoolingSources([['Bellevue pre-nursing course sequence',bellevueNursingSequence],['Bellevue organic chemistry prerequisites',bellevueChemistrySequence]])
    +schoolingTable('Bellevue course sequence',['Start with','Then take','How it applies','Your course plan'],preparationRows)+'</section>'
    +'<div class="requirement-cards">'+sections.map(([heading,body])=>'<section class="panel"><h2>'+esc(heading)+'</h2><p class="small muted">'+esc(body)+'</p></section>').join('')
    +'</div></div><div class="requirement-table">'+uwExperiencePanel()+'</div>';
}
function adnRequirementsPage(){
  let completed=0;
  const rows=bellevueAdnPrerequisites.map(({name,credits,options,note})=>{
    const codes=options.map(([code])=>code);
    const planned=state.courses.filter(course=>matchesBellevueOptions(course,codes));
    const complete=planned.some(course=>course.status==='Completed');
    if(complete) completed++;
    const choices=options.map(([code,title])=>'<span class="course-credit-option"><strong>'+esc(code)+'</strong> '+esc(title)+'</span>').join(' or ');
    const plan=planned.length?coursePlanEntries(planned):'<div class="actions">'
      +codes.map(code=>button('Plan '+code,'plan-adn-course',{id:code,tone:'ghost',symbol:'plus'})).join('')+'</div>';
    return [
      requirementProgressBox('<strong>'+esc(name)+'</strong><span class="small">'+esc(creditLabel(credits))+' per course</span>',complete),
      (codes.length>1?'<p class="small muted">Choose one</p>':'')+choices+(note?'<p class="small muted course-note">'+esc(note)+'</p>':''),
      plan
    ];
  });
  const base='https://www.bellevuecollege.edu/nursing/adn/';
  main.innerHTML=pageHead(link('Open course planner','school'))+schoolingTabs()
    +'<div class="stack"><section class="panel">'
    +'<p class="graduation-progress"><strong>'+number(completed)+' of '+number(rows.length)+' course requirements marked complete</strong></p>'
    +'<p class="small muted">This checklist uses your saved course statuses. Bellevue verifies grades and any substitutions.</p>'
    +schoolingSources([['Official Bellevue ADN prerequisites',base+'requirements/prerequisites/'],bellevueCreditSource])
    +schoolingTable('Bellevue College ADN prerequisites',['ADN requirement','Bellevue College course options','Your course plan'],rows)+'</section>'
    +'<section class="panel stack"><h2>Before you apply</h2><ul class="requirements-list">'
    +'<li>Earn at least 2.0 in each prerequisite and at least a 3.0 GPA in each of the science and professional communication groups.</li>'
    +'<li>Take the biology and chemistry prerequisites within five years of the application deadline. Bellevue allows up to three attempts per course, counting withdrawals, and uses the highest grade.</li>'
    +'<li>You can apply with one course in progress if you’re actively taking it. Finish it with a 2.0 or higher before the program starts.</li>'
    +'<li>Meet the nursing assistant requirement and take the TEAS.</li></ul>'
    +schoolingSources([['Application instructions',base+'apply/'],['Nursing assistant requirement',base+'requirements/nac/'],['TEAS requirements',base+'requirements/tests/']])
    +'</section></div>';
}
function schoolingOverlapPage(){
  const overlaps=uwPrerequisites.filter(row=>Object.hasOwn(libertyUwOverlap,row[1])).map(row=>{
    const {requirements,courses,note}=libertyUwOverlap[row[1]];
    return ['<div class="liberty-items">'+requirements.map(name=>'<div>'+libertyCreditLabel(name)+'</div>').join('')+'</div>',uwCreditLabel(row),creditNote(courses,note)];
  });
  overlaps.unshift([
    libertyCreditLabel('Science elective'),
    '<strong>Biology preparation</strong><br><span class="small muted">UW BIOL 1XX · Natural Sciences transfer credit</span>',
    creditNote(['BIOL& 160'],'Liberty lists eligible biology courses for lab science. This course prepares you for Anatomy & Physiology and Microbiology at Bellevue. UW’s BSN worksheet lists those later prerequisites separately.')
  ]);
  const separate=libertySeparateRequirements.map(({requirements,courses=[],note})=>[
    libertyCreditLabel(requirements[0]),creditNote(courses,note)
  ]);
  main.innerHTML=pageHead(link('Open course planner','school','primary'))+schoolingTabs()
    +'<div class="stack"><section class="panel"><h2>Possible overlap</h2>'
    +schoolingSources([['Liberty’s Bellevue course guide',libertyRunningStartGuide],['UW’s Bellevue transfer guide',transferGuide],['UW prerequisite worksheet (PDF)',uwPrerequisiteWorksheet],bellevueCreditSource])
    +schoolingTable('Possible overlaps',['Liberty requirement','UW Nursing or transfer credit','Bellevue course and how it applies'],overlaps)+'</section>'
    +'<section class="panel"><h2>Other Liberty credits to plan</h2>'
    +schoolingTable('Other Liberty credits',['Liberty requirement','Planning notes'],separate)+'</section></div>';
}
function schoolPage(){
  const courses=state.courses;
  main.innerHTML=pageHead(button('Add course','add-course',{symbol:'plus',tone:'primary'}))+schoolingTabs()
    +'<section class="panel school-banner"><div><h2>University of Washington BSN</h2><p class="muted small">Seattle campus admissions, prerequisite worksheet, and healthcare experience guide.</p></div>'+link('UW Nursing requirements','uw-requirements')+'</section>'
    +'<div class="section-head"><h2>Course planner</h2></div>'
    +(courses.length?'<div class="table-wrap"><table><thead><tr><th scope="col">Course</th><th scope="col">Term</th><th scope="col">Requirement</th><th scope="col">Status</th><th scope="col">Grade</th><th scope="col">Actions</th></tr></thead><tbody>'
      +courses.map(item=>'<tr><td><strong>'+esc(item.name)+'</strong><br><span class="muted">'+esc(item.school)+esc(plannedCollegeCreditLabel(item))+'</span></td><td>'+esc(item.term||'—')+'</td><td>'+esc(courseRequirementLabels(item)||'—')+'</td><td>'+statusPill(item.status)+'</td><td>'+esc(item.grade||'—')+'</td><td>'+button('Edit','edit-course',{id:item.id,symbol:'edit'})+'</td></tr>').join('')+'</tbody></table></div>'
      :empty('No courses added','Add a Bellevue College or high school class and record how it fits your plan.',button('Add course','add-course',{symbol:'plus'})));
}
const calendarYears=[
  {label:'2026–27',quarters:['Fall 2026','Winter 2027','Spring 2027','Summer 2027']},
  {label:'2027–28',quarters:['Fall 2027','Winter 2028','Spring 2028','Summer 2028']}
];
const calendarQuarters=calendarYears.flatMap(year=>year.quarters);
function calendarQuarter(term){
  const cleaned=term.toLowerCase().replace(/\b(?:quarter|qtr|term)\b/g,'').replace(/[^a-z0-9]/g,'');
  const match=cleaned.match(/^(fall|autumn|winter|spring|summer)(20)?(26|27|28)$/);
  if(!match) return '';
  const season=match[1]==='autumn'?'fall':match[1];
  return season[0].toUpperCase()+season.slice(1)+' 20'+match[3];
}
const calendarTermOptions='<datalist id="calendar-quarters">'+options(calendarQuarters,'')+'</datalist>';
function calendarCourseList(items,{showTerm=false}={}){
  return '<ul class="calendar-courses">'+items.map(item=>{
    const tone=item.status==='Completed'?'yes':item.status==='In progress'?'blue':'';
    const details=[item.school+plannedCollegeCreditLabel(item),showTerm&&(item.term||'No quarter entered'),item.grade&&'Grade '+item.grade,courseRequirementLabels(item)].filter(Boolean).join(' · ');
    return '<li><div><h3>'+esc(item.name)+'</h3>'+(details?'<p class="small muted">'+esc(details)+'</p>':'')
      +'<span class="pill '+tone+'">'+esc(item.status)+'</span></div>'
      +iconButton('Edit '+item.name,'edit-course',item.id,'edit')+'</li>';
  }).join('')+'</ul>';
}
function courseCalendarPage(){
  const quarters=new Map(calendarQuarters.map(quarter=>[quarter,[]]));
  const other=[];
  for(const item of state.courses){
    (quarters.get(calendarQuarter(item.term))||other).push(item);
  }
  main.innerHTML=pageHead(link('Open course planner','school'))+schoolingTabs()
    +'<div class="stack">'+calendarYears.map(({label,quarters:terms})=>'<section class="calendar-year"><h2>'+label+'</h2><div class="calendar-grid">'
      +terms.map(term=>{
        const items=quarters.get(term);
        return '<section class="panel calendar-quarter"><div class="panel-head"><h2>'+term+'</h2>'
          +iconButton('Add course for '+term,'add-course-for-quarter',term,'plus')+'</div>'
          +(items.length?calendarCourseList(items):'<p class="small muted">No courses added.</p>')+'</section>';
      }).join('')+'</div></section>').join('')
    +(other.length?'<section class="panel"><div class="panel-head"><h2>Other courses</h2></div><p class="small muted">These courses have a different quarter or still need one assigned.</p>'
      +calendarCourseList(other,{showTerm:true})+'</section>':'')+'</div>';
}
function highlightCards(items){
  const detail=(label,value)=>value?'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>':'';
  return '<div class="card-grid">'+items.map(item=>{
    const subtitle=[item.organization,item.workType,experienceDates(item),item.duration?number(Number(item.duration))+' hrs':''].filter(Boolean).join(' · ');
    return '<article class="card highlight"><div class="card-top">'+tile('work','blue')
      +iconButton('Edit experience','edit-highlight',item.id,'edit')+'</div><div><p class="meta">'+esc(subtitle)+'</p><h3>'+esc(item.title)+'</h3></div>'
      +'<dl class="details">'+detail('Role',item.role)+detail('Situation',item.situation)+detail('What you did',item.action)+detail('Result',item.result)+detail('Résumé bullet',item.bullet)+'</dl>'
      +(item.bullet?'<div class="card-bottom">'+button('Copy bullet','copy-bullet',{id:item.id,tone:'ghost'})+'</div>':'')+'</article>';
  }).join('')+'</div>';
}
const experienceHash=type=>type?'#experience?'+new URLSearchParams({type}):'#experience';
const experienceItems=()=>state.highlights
  .filter(item=>experienceTypes.includes(item.workType)&&(!view.experienceType||item.workType===view.experienceType))
  .sort((a,b)=>(b.endDate||b.date).localeCompare(a.endDate||a.date));
function experiencePage(){
  const items=experienceItems();
  const type=view.experienceType;
  const add=()=>button('Log experience','add-experience',{id:type,symbol:'plus',tone:'primary'});
  main.innerHTML=pageHead('<div class="actions">'+link('Hours','hours')+add()+'</div>')
    +'<div class="toolbar">'+select('Experience type','experience-type',[['','All experience types'],...experienceTypes],type)
    +(items.length?button('Download for résumé','export-highlights'):'')+'</div>'
    +(items.length?highlightCards(items):empty('No '+(type?type.toLowerCase()+' entries':'work experience logged yet'),
      'Log an event you helped run or skills you learned in MSR training.'));
}
function dataPage(){
  main.innerHTML=pageHead()+'<section class="panel stack"><h2>Your records</h2><p class="muted">Changes save in this browser. Export a backup to move your tracker to another browser or keep a copy.</p><div class="actions">'+button('Export backup','export',{tone:'primary'})+button('Import backup','import')+'</div></section>';
}
function render(){
  updateNavigation();
  switch(view.page){
    case 'dashboard': dashboard(); break;
    case 'applications': applications(); break;
    case 'hours': hoursPage(); break;
    case 'liberty-requirements': libertyRequirementsPage(); break;
    case 'uw-requirements': uwRequirementsPage(); break;
    case 'adn-requirements': adnRequirementsPage(); break;
    case 'school-overlap': schoolingOverlapPage(); break;
    case 'school': schoolPage(); break;
    case 'course-calendar': courseCalendarPage(); break;
    case 'course-equivalency': courseEquivalencyPage(); break;
    case 'experience': experiencePage(); break;
    case 'data': dataPage(); break;
    default: browse();
  }
}
function setPage(page,filters={}){
  Object.assign(view,{page,query:'',age:'',category:'',kind:'',exposure:'',status:'',hourType:'',experienceType:'',transferQuery:''},filters);
  let hash='#'+page;
  if(page==='course-equivalency') hash=transferSearchHash(view.transferQuery);
  if(page==='experience') hash=experienceHash(view.experienceType);
  if(location.hash!==hash) history.pushState({},'',hash);
  menu(false);
  if(dialog.open) dialog.close();
  render();
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function route(){
  const [hash, query='']=location.hash.slice(1).split('?');
  const aliases={'patient-care':'volunteers',hospitals:'volunteers',checklist:'liberty-requirements',highlights:'experience',phlebotomy:'opportunities',compare:'opportunities'};
  const routeName=Object.hasOwn(aliases,hash)?aliases[hash]:hash;
  if(hash!==routeName) history.replaceState({},'', '#'+routeName);
  const params=new URLSearchParams(query);
  const filters={};
  if(routeName==='course-equivalency') filters.transferQuery=params.get('q')||'';
  if(routeName==='experience'&&experienceTypes.includes(params.get('type'))) filters.experienceType=params.get('type');
  setPage(Object.hasOwn(paths,routeName)?routeName:'dashboard',filters);
}
function menu(open){
  sidebar.classList.toggle('open',open);
  document.querySelector('#shade').hidden=!open;
  document.querySelector('#menu').setAttribute('aria-expanded',String(open));
}

const input=(name,value,type='text',attributes='')=>'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attributes+'>';
const field=(label,control,full=false)=>'<label class="field'+(full?' full':'')+'"><span>'+esc(label)+'</span>'+control+'</label>';
const area=(name,value)=>'<textarea name="'+name+'">'+esc(value)+'</textarea>';
const selectField=(label,name,values,value)=>field(label,select(label,name,values,value));
function modal(title,body,footer='',form=null){
  const header='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+iconButton('Close dialog','close','','close')+'</div>';
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.innerHTML=header+(form?'<form data-form="'+form.type+'" data-id="'+esc(form.id||'')+'">':'')+'<div class="dialog-content">'+body+'</div>'
    +(footer?'<div class="dialog-foot">'+footer+'</div>':'')+(form?'</form>':'');
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
const cancel=()=>button('Cancel','close');
const submit=label=>'<button type="submit" class="btn primary">'+esc(label)+'</button>';
function editOpportunity(id='',tracking=false){
  const existing=byId(id);
  if(id&&!existing) return;
  const item={...addDefaults,...existing};
  if(!existing){
    item.category=categoryViews[view.page]||(view.page==='volunteers'?'Volunteer program':'Hospital');
    if(view.page==='cna') item.kind='Training';
    if(isJobsPage()){item.category='CNA / NAC';item.kind='Paid job';}
  }
  if(tracking && !isApplication(item)) item.status='Preparing';
  const body='<div class="form-grid">'
    +field('Opportunity name',input('name',item.name,'text','required maxlength="160"'))
    +field('Organization',input('org',item.org,'text','maxlength="160"'))
    +selectField('Category','category',item.category==='Phlebotomy'?categories:availableOpportunityCategories,item.category)+selectField('Type','kind',kinds,item.kind)
    +field('Location',input('location',item.location))+selectField('Patient contact','exposure',exposures,item.exposure)
    +selectField('Age eligibility at 17','age',Object.entries(eligibility),item.age)
    +field('Minimum age, if listed',input('minimum',item.minimum,'number','min="0" max="120" step="1"'))
    +field('Age rules or exceptions',input('ageNotes',item.ageNotes),true)
    +selectField('Status','status',stages,item.status)+field('Cost or pay',input('cost',item.cost))
    +field('Schedule or commitment',input('schedule',item.schedule))+field('Contact',input('contact',item.contact))
    +field('Official source URL',input('url',item.url,'url'))+field('Date verified',input('checked',item.checked,'date'))
    +field('Application deadline',input('deadline',item.deadline,'date'))+field('Date submitted',input('submitted',item.submitted,'date'))
    +field('Prerequisites',area('prereqs',item.prereqs))+field('Certifications',area('certs',item.certs))
    +field('Application steps',area('steps',item.steps),true)+field('Next step',input('next',item.next),true)+field('Notes',area('notes',item.notes),true)+'</div>';
  modal(existing?(tracking?'Track application':'Edit opportunity'):'Add opportunity',body,
    (existing?button('Delete','confirm-delete',{id:item.id,tone:'ghost danger',extra:'data-record="opp"'}):'')+cancel()+submit('Save opportunity'),{type:'opportunity',id});
}
function details(id){
  const item=byId(id);
  if(!item) return;
  const rows=[
    ['Organization',item.org],['Location',item.location],['Category',item.category],['Type',item.kind],
    ['Patient contact',item.exposure],['Minimum age',item.minimum],['Age rules',item.ageNotes],
    ['Schedule',item.schedule],['Length',item.length],['Cost or pay',item.cost],['School type',item.providerType],['Clinical training and testing',item.quality],['UW fit',item.fit],['Availability',item.availability],['Contact',item.contact],
    ['Deadline',date(item.deadline)],['Submitted',date(item.submitted)],['Prerequisites',item.prereqs],
    ['Certifications',item.certs],['Application steps',item.steps],['Next step',item.next],['Notes',item.notes],['Last verified',date(item.checked)]
  ];
  const sources=Array.isArray(item.sources)?item.sources.filter(source=>Array.isArray(source)&&source.length===2):[];
  const sourceLinks=[['Open source',item.url],...sources].map(([label,url])=>externalLink(label,url)).filter(Boolean);
  modal(item.name,'<div class="tags">'+agePill(item.age)+statusPill(item.status)+'</div><dl class="details">'+rows.filter(([,value])=>value).map(([label,value])=>'<div'+(['Notes','Application steps','Prerequisites','Certifications','Age rules'].includes(label)?' class="full"':'')+'><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'
    +(sourceLinks.length?'<div class="actions source-links">'+sourceLinks.join('')+'</div>':''),
    button(item.saved?'Unsave':'Save','save',{id,symbol:'bookmark'})+button('Edit opportunity','edit',{id,symbol:'edit',tone:'primary'}));
}
function trackApplication(){
  const list=state.opps.filter(item=>!isApplication(item));
  modal('Track an application','<div class="stack">'+(list.length?field('Choose an existing opportunity',select('Choose an existing opportunity','opportunity',[['','Select an opportunity'],...list.map(item=>[item.id,item.name+(item.org?' · '+item.org:'')])],'')):'<p class="muted">Add an opportunity to begin tracking an application.</p>')+button('Add a new opportunity','new-application',{symbol:'plus'})+'</div>',cancel());
}
function editHour(id='',type='Volunteer'){
  const record=state.hours.find(item=>item.id===id);
  const item=record||{date:today(),site:type==='Paid work'?workSite:'',type,duration:'',contact:type==='Paid work'?'Non-patient-facing':'To verify',notes:''};
  modal(record?'Edit hours':type==='Paid work'?'Log KlickWay shift':'Log hours','<div class="form-grid">'
    +field('Date of shift',input('date',item.date,'date','required'))
    +field('Hours',input('duration',item.duration,'number','required min="0.01" max="24" step="0.01"'))
    +field('Organization or role',input('site',item.site,'text','required list="hour-sites"')+'<datalist id="hour-sites"><option value="'+workSite+'"></option>'+state.opps.map(opp=>'<option value="'+esc(opp.org?opp.org+' · '+opp.name:opp.name)+'"></option>').join('')+'</datalist>',true)
    +selectField('Hour type','type',item.type==='Clinical training'?[...hourTypes,item.type]:hourTypes,displayedHourType(item))+selectField('Patient contact','contact',exposures,item.contact)
    +field('Duties or verifier',area('notes',item.notes),true)+'</div>',
    (record?button('Delete','confirm-delete',{id,tone:'ghost danger',extra:'data-record="hour"'}):'')+cancel()+submit('Save hours'),{type:'hours',id});
}
function planRequirement(requirement,isLiberty=false){
  const findRequirement=isLiberty?libertyRequirementFor:uwRequirementFor;
  const existing=state.courses.filter(item=>findRequirement(item)!==requirement);
  if(!existing.length){
    editCourse('',isLiberty?'':requirement,isLiberty?requirement:'');
    return;
  }
  modal('Plan '+requirement,'<div class="stack">'
    +field('Use a saved course',select('Use a saved course','courseToLink',[
      ['','Choose a course'],...existing.map(item=>[item.id,[item.name,item.term,item.status].filter(Boolean).join(' · ')])
    ],''),true)
    +'<input type="hidden" name="requirement" value="'+esc(requirement)+'">'
    +'<input type="hidden" name="requirementType" value="'+(isLiberty?'liberty':'uw')+'"></div>',
    button('Add new course',isLiberty?'new-liberty-course':'new-uw-course',{id:requirement})+cancel()+submit('Continue'),
    {type:'link-course'});
  dialog.querySelector('select').required=true;
}
function editCourse(id='',requirement='',libertyRequirement='',term='',name=''){
  const item=state.courses.find(course=>course.id===id);
  modal(item?'Edit course':'Add course','<div class="form-grid">'
    +field('Course name or code',input('name',item?.name??name,'text','required maxlength="150"'),true)
    +field('School',input('school',item?.school??'Bellevue College'))
    +field('Term',input('term',item?.term??term,'text','list="calendar-quarters" placeholder="e.g. Winter 2027"')+calendarTermOptions)
    +field('College quarter credits (optional)',input('collegeCredits',item?.collegeCredits,'number','min="0.1" step="any" aria-describedby="college-credit-help"'+(item&&inferredCollegeCredits(item)?' placeholder="'+inferredCollegeCredits(item)+' catalog credits"':'')))
    +'<p class="small muted full" id="college-credit-help">Enter the quarter credits shown on your course record. If left blank, the tracker uses the catalog amount for known Bellevue courses.</p>'
    +selectField('Status','status',schoolStatuses,item?.status||schoolStatuses[0])
    +field('Grade',input('grade',item?.grade))
    +field('Prerequisite or graduation requirement',input('requirement',requirement||item?.requirement||'','text','list="uw-prerequisite-options"'+(item&&uwRequirementFor(item)?' placeholder="'+esc(uwRequirementFor(item))+'"':''))
      +'<datalist id="uw-prerequisite-options">'+options([...uwPrerequisites.map(row=>row[1]),noUwPrerequisite],'')+'</datalist>',true)
    +selectField('Liberty graduation requirement','libertyRequirement',[['','Automatic match'],...Object.keys(libertyRequirements)],libertyRequirement||(item&&assignedLibertyRequirement(item))||'')
    +field('Liberty high school credits (optional)',input('libertyCredits',item?.libertyCredits,'number','min="0" step="any" aria-describedby="liberty-credit-help"'))
    +'<p class="small muted full" id="liberty-credit-help">Enter the high school credit Liberty awarded if it differs from the Bellevue conversion, or if this is a high school course. Enter 0 if no credit was awarded or the course is already included in your starting Liberty credits.</p>'
    +field('Notes',area('notes',item?.notes),true)+'</div>',
    (item?button('Delete','confirm-delete',{id,tone:'ghost danger',extra:'data-record="course"'}):'')+cancel()+submit('Save course'),{type:'course',id});
}
function editHighlight(id='',defaultType=''){
  const item=state.highlights.find(highlight=>highlight.id===id);
  const workType=item?.workType||defaultType;
  const startDate=item?.date||today();
  const category='<input type="hidden" name="category" value="KlickWay Athletics">'
    +selectField('Experience type','workType',experienceTypes,workType);
  modal(item?'Edit work experience':'Log work experience','<div class="form-grid">'
    +field('Experience title',input('title',item?.title,'text','required maxlength="150" placeholder="e.g. Helped run a gym challenge"'),true)
    +category
    +field('Start date',input('date',startDate,'date','required'))
    +field('End date (optional)',input('endDate',item?.endDate,'date'))
    +field('Total hours (optional)',input('duration',item?.duration,'number','min="0.01" step="0.01" aria-describedby="experience-hours-help"'))
    +'<p class="small muted full" id="experience-hours-help">For a multi-day experience, set an end date and enter the total hours across all days. The Hours Log updates when you save.</p>'
    +field('Organization',input('organization',item?.organization||workSite,'text','required maxlength="150"'))
    +field('Your role',input('role',item?.role,'text','maxlength="150" placeholder="e.g. Event volunteer"'))
    +field('Situation or task',area('situation',item?.situation),true)
    +field('What did you do or learn?',area('action',item?.action),true)
    +field('Result or impact',area('result',item?.result),true)
    +field('Résumé bullet (optional)',area('bullet',item?.bullet),true)+'</div>',
    (item?button('Delete','confirm-delete',{id,tone:'ghost danger',extra:'data-record="highlight"'}):'')+cancel()+submit('Save experience'),{type:'highlight',id});

}
function confirmDelete(id,type){
  const labels={opp:'opportunity',hour:'shift',course:'course',highlight:'moment'};
  const label=type==='highlight'&&isExperience(state.highlights.find(item=>item.id===id)??{})?'experience':labels[type];
  modal('Delete this '+label+'?','<p>This removes the '+label+' from your tracker.</p>',cancel()+button('Delete '+label,'delete',{id,tone:'primary',extra:'data-record="'+type+'"'}));
}
function upsert(list,item){
  const index=list.findIndex(record=>record.id===item.id);
  if(index>=0) list[index]=item;
  else list.unshift(item);
}
function downloadFile(content,type,name){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const download=document.createElement('a');
  download.href=url;
  download.download=name;
  download.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportData(){
  downloadFile(JSON.stringify(state,null,2),'application/json','care-path-backup-'+today()+'.json');
}
function exportHours(){
  const items=filteredHourEntries([...state.hours,...experienceHourEntries()]);
  const rows=[['Date','Organization / role','Type','Hours','Patient contact','Notes','End date'],
    ...items.map(item=>[
      item.date,[item.site,item.organization].filter(Boolean).join(' · '),displayedHourType(item),
      item.duration||'',item.contact,item.notes,item.endDate??''
    ])];
  const csvCell=value=>{
    const cell=String(value??'');
    const safe=/^\s*[=+@-]|^[\t\r\n]/.test(cell)?"'"+cell:cell;
    return '"'+safe.replace(/"/g,'""')+'"';
  };
  downloadFile(rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8','care-path-hours-'+today()+'.csv');
}
function exportHighlights(){
  const items=experienceItems();
  const text=items.map(item=>[
    item.title+' — '+item.organization+' · '+item.workType+' · '+experienceDates(item),
    item.duration&&'Hours: '+item.duration,
    item.role&&'Role: '+item.role,
    item.situation&&'Situation: '+item.situation,
    item.action&&'Action: '+item.action,
    item.result&&'Result: '+item.result,
    item.bullet&&'Résumé bullet: '+item.bullet
  ].filter(Boolean).join('\n')).join('\n\n');
  downloadFile(text,'text/plain;charset=utf-8','care-path-work-experience-'+today()+'.txt');
}
async function copyBullet(id){
  const item=state.highlights.find(highlight=>highlight.id===id);
  if(!item?.bullet) return;
  try {
    await navigator.clipboard.writeText(item.bullet);
    notify('Résumé bullet copied');
  } catch {
    modal('Résumé bullet',field('Select and copy this bullet',area('copy',item.bullet),true),cancel());
    dialog.querySelector('textarea').select();
  }
}
let imported;
document.querySelector('#import-file').addEventListener('change',async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if(!file) return;
  try {
    const data=upgradeState(JSON.parse(await file.text()));
    if(!validState(data)) throw new Error('Invalid backup');
    imported={...data,compare:[...new Set(data.compare)].filter(id=>data.opps.some(item=>item.id===id)).slice(0,4)};
    modal('Restore this backup?','<p>This replaces your current records with '+data.opps.length+' opportunities, '+data.hours.length+' shifts, and '+data.checks.length+' checklist tasks, '+data.courses.length+' courses, and '+data.highlights.length+' saved moments and work experiences from the backup.</p>',cancel()+button('Restore backup','restore',{tone:'primary'}));
  } catch {notify('Choose a valid backup file for '+siteTitle+'.');}
});
function deleteRecord(id,type){
  if(type==='opp'){
    state.opps=state.opps.filter(item=>item.id!==id);
    state.compare=state.compare.filter(key=>key!==id);
  }
  if(type==='hour') state.hours=state.hours.filter(item=>item.id!==id);
  if(type==='course') state.courses=state.courses.filter(item=>item.id!==id);
  if(type==='highlight') state.highlights=state.highlights.filter(item=>item.id!==id);
  dialog.close();
  persist('Record deleted');
}
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-action]');
  if(!control) return;
  const {action,id,record,requirement}=control.dataset;
  switch(action){
    case 'add': editOpportunity(); break;
    case 'details': details(id); break;
    case 'edit': editOpportunity(id); break;
    case 'close': dialog.close(); break;
    case 'save': {
      const item=byId(id);
      if(!item) break;
      item.saved=!item.saved;
      persist(item.saved?'Opportunity saved':'Removed from saved opportunities');
      if(dialog.open) details(id);
      break;
    }
    case 'age-filter': setPage('opportunities',{age:'yes'}); break;
    case 'volunteer-hours': setPage('hours',{hourType:'Volunteer'}); break;
    case 'work-hours': setPage('hours',{hourType:'klickway'}); break;
    case 'open-school': setPage('school'); break;
    case 'open-requirements': setPage('liberty-requirements'); break;
    case 'clear': setPage(view.page); break;
    case 'track': trackApplication(); break;
    case 'new-application': editOpportunity('',true); break;
    case 'add-hour':
      if(view.hourType==='MSR training') editHighlight('','MSR training');
      else editHour('',view.hourType==='klickway'?'Paid work':view.hourType||'Volunteer');
      break;
    case 'add-work': editHour('','Paid work'); break;
    case 'add-course': editCourse(); break;
    case 'add-course-for-quarter': editCourse('','','',id); break;
    case 'plan-uw-course': planRequirement(id); break;
    case 'plan-adn-course': editCourse('','','','',id); break;
    case 'plan-liberty-course': planRequirement(id,true); break;
    case 'new-uw-course': editCourse('',id); break;
    case 'new-liberty-course': editCourse('','',id); break;
    case 'assign-liberty-course': editCourse(id,'',requirement); break;
    case 'transfer-example': {
      const input=main.querySelector('[name="transfer-query"]');
      input.value=id;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus();
      break;
    }
    case 'edit-course': editCourse(id); break;
    case 'add-experience': editHighlight('',id||experienceTypes[0]); break;
    case 'edit-highlight': editHighlight(id); break;
    case 'copy-bullet': copyBullet(id); break;
    case 'export-highlights': exportHighlights(); break;
    case 'export-hours': exportHours(); break;
    case 'edit-hour': editHour(id); break;
    case 'confirm-delete': confirmDelete(id,record); break;
    case 'delete': deleteRecord(id,record); break;
    case 'export': exportData(); break;
    case 'import': document.querySelector('#import-file').click(); break;
    case 'restore': 
      if(imported){state=imported;imported=null;dialog.close();persist('Backup restored');}
      break;
  }
});
main.addEventListener('input',event=>{
  if(event.target.name==='transfer-query'){
    view.transferQuery=event.target.value;
    document.querySelector('#transfer-results').innerHTML=transferResults(view.transferQuery);
  }
  if(event.target.name==='query'){
    view.query=event.target.value;
    document.querySelector('#results').innerHTML=filterResults();
  }
});
main.addEventListener('change',event=>{
  const {name,value}=event.target;
  if(['age','category','kind','exposure','status'].includes(name)){
    view[name]=value;
    document.querySelector('#results').innerHTML=filterResults();
  }
  if(name==='app-status'){view.status=value;applications();}
  if(name==='hour-type'){view.hourType=value;hoursPage();}
  if(name==='experience-type'){
    view.experienceType=value;
    history.replaceState({},'',experienceHash(value));
    experiencePage();
    main.querySelector('[name="experience-type"]').focus();
  }
});
dialog.addEventListener('change',event=>{
  if(event.target.name==='opportunity'&&event.target.value) editOpportunity(event.target.value,true);
  if(event.target.name==='type'&&event.target.form?.dataset.form==='hours'){
    const {site,contact}=event.target.form.elements;
    if(isKlickWay({type:event.target.value,site:site.value})) contact.value='Non-patient-facing';
  }
  if(['age','minimum','url','name','site','text'].includes(event.target.name)){
    event.target.setCustomValidity('');
    if(event.target.name==='age') dialog.querySelector('[name=minimum]').setCustomValidity('');
  }
});
dialog.addEventListener('input',event=>{
  if(typeof event.target.setCustomValidity==='function') event.target.setCustomValidity('');
  if(event.target.name==='date') event.target.form?.elements.endDate?.setCustomValidity('');
});
dialog.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  const data=Object.fromEntries([...new FormData(form)].map(([name,value])=>[name,value.trim()]));
  const id=form.dataset.id||makeId();
  if(form.dataset.form==='link-course'){
    const isLiberty=data.requirementType==='liberty';
    if(state.courses.some(item=>item.id===data.courseToLink)){
      editCourse(data.courseToLink,isLiberty?'':data.requirement,isLiberty?data.requirement:'');
    }
    return;
  }
  if(form.dataset.form==='opportunity'){
    const invalidField=!data.name?'name':data.url&&!safeUrl(data.url)?'url':data.age==='yes'&&Number(data.minimum)>17?'minimum':'';
    if(invalidField){
      const element=form.elements[invalidField];
      element.setCustomValidity({name:'Enter an opportunity name.',url:'Enter an HTTP or HTTPS URL.',minimum:'A minimum age above 17 conflicts with the selected age eligibility.'}[invalidField]);
      element.reportValidity();
      return;
    }
    upsert(state.opps,{...addDefaults,...byId(id),...data,id});
  }
  if(form.dataset.form==='hours'){
    if(!data.site){
      form.elements.site.setCustomValidity('Enter an organization or role.');
      form.elements.site.reportValidity();
      return;
    }
    const previous=state.hours.find(item=>item.id===id);
    const type=previous?.type==='Paid care'&&data.type==='Paid work'?previous.type:data.type;
    upsert(state.hours,{...data,id,type,duration:Number(data.duration),contact:isKlickWay(data)?'Non-patient-facing':data.contact});
  }
  if(form.dataset.form==='course'||form.dataset.form==='highlight'){
    const isCourse=form.dataset.form==='course';
    const name=isCourse?'name':'title';
    if(!data[name]){
      form.elements[name].setCustomValidity('Enter a '+(isCourse?'course name.':'title.'));
      form.elements[name].reportValidity();
      return;
    }
    if(!isCourse&&!validExperienceDates(data)){
      form.elements.endDate.setCustomValidity('Choose an end date on or after the start date.');
      form.elements.endDate.reportValidity();
      return;
    }
    if(data.workType&&!data.organization){
      form.elements.organization.setCustomValidity('Enter an organization.');
      form.elements.organization.reportValidity();
      return;
    }
    upsert(isCourse?state.courses:state.highlights,{...data,id});
    if(!isCourse&&view.page==='hours'&&view.hourType) view.hourType=data.workType;
  }
  dialog.close();
  persist('Changes saved');
});
document.querySelector('#menu').innerHTML=icon('menu');
document.querySelector('#menu').addEventListener('click',()=>menu(!sidebar.classList.contains('open')));
document.querySelector('#shade').addEventListener('click',()=>menu(false));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!dialog.open) menu(false);});
document.querySelector('#global-add').insertAdjacentHTML('afterbegin',icon('plus'));
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();});
window.addEventListener('hashchange',route);
window.addEventListener('storage',event=>{if(event.key===storageKey){state=loadState();render();}});
route();
