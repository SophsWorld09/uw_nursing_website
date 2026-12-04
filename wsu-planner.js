'use strict';

{
  const initialHash = location.hash;
  document.addEventListener('DOMContentLoaded', () => {
    const wsuPage = 'wsu-requirements';
    const admissions = 'https://nursing.wsu.edu/ug-programs/bsn/';
    const transfer = 'https://nursing.wsu.edu/bsn-trans-guide/';
    const experienceGuide = 'https://nursing.wsu.edu/how-to-apply-pl-bsn/';
    const requirements = [
      {name:'Anatomy & physiology with labs', groups:[['BIOL& 241'],['BIOL& 242']], credits:10},
      {name:'Inorganic, organic & biochemistry with labs', groups:[['CHEM& 121'],['CHEM& 131']], credits:10},
      {name:'Lifespan growth & development', groups:[['PSYC& 200']], credits:4},
      {name:'Human nutrition', groups:[['NUTR& 101']], credits:4},
      {name:'Sociology or social problems', groups:[['SOC& 101','SOC& 201']], credits:4},
      {name:'Introductory psychology', groups:[['PSYC& 100']], credits:4},
      {name:'Microbiology with lab', groups:[['BIOL& 260']], credits:5},
      {name:'Statistics', groups:[['MATH 130']], credits:4}
    ];
    const dependencies = {
      'CHEM& 131': {codes:['CHEM& 121'], label:'CHEM& 121'},
      'BIOL& 241': {codes:['BIOL& 160','BIOL& 211'], label:'BIOL& 160 or BIOL& 211'},
      'BIOL& 242': {codes:['BIOL& 241'], label:'BIOL& 241'},
      'BIOL& 260': {codes:['BIOL& 160','BIOL& 211'], label:'BIOL& 160 or BIOL& 211'},
      'PSYC& 200': {codes:['PSYC& 100'], label:'PSYC& 100'},
      'NUTR& 101': {codes:['BIOL& 160','CHEM& 121'], concurrent:['BIOL& 160'], label:'BIOL& 160 or CHEM& 121'}
    };
    const acceptedCode = (course, codes) => matchesBellevueOptions(course, codes);
    const quarterIndex = course => calendarQuarters.indexOf(calendarQuarter(course.term));
    const wsuRequirementsFor = course => requirements.filter(row => row.groups.some(codes => acceptedCode(course, codes)));
    const hasMinimumGrade = course => {
      const grade = course.grade.trim().toUpperCase().replace('−','-');
      if (/^\d(?:\.\d+)?$/.test(grade)) return Number(grade) >= 2;
      return !/^(C-|D[+-]?|E|F|NC|NP|W|I)$/.test(grade);
    };
    const completedCredit = course => {
      if (course.status!=='Completed'||!hasMinimumGrade(course)) return 0;
      return Number(plannedCollegeCredits(course)) || 0;
    };
    bellevueCourseCredits['CHEM& 131'] = 6;
    bellevueCourseCredits['SOC& 201'] = 5;

    function wsuProgress() {
      return requirements.map(row => {
        const groups = row.groups.map(codes => ({codes, courses:state.courses.filter(item => acceptedCode(item,codes))}));
        const credits = groups.map(group => Math.max(0,...group.courses.map(completedCredit)));
        const earned = credits.reduce((total, amount) => total + amount,0);
        return {...row,groups,earned,complete:earned>=row.credits && credits.every(Boolean)};
      });
    }

    function enrollmentChecks(planned) {
      const checks = [];
      for (const course of planned) {
        const code = Object.keys(dependencies).find(key => acceptedCode(course,[key]));
        if (!code) continue;
        const rule = dependencies[code];
        const scheduledBefore = state.courses.some(candidate => {
          if (!acceptedCode(candidate,rule.codes)) return false;
          if (completedCredit(candidate)) return true;
          const before = quarterIndex(candidate);
          const after = quarterIndex(course);
          return before>=0 && (before<after || (before===after && acceptedCode(candidate,rule.concurrent||[])));
        });
        if (!scheduledBefore) checks.push(course.name+' · Check '+rule.label+' before registering');
      }
      return [...new Set(checks)];
    }

    function renderWsuRequirements() {
      const rows = wsuProgress().map(row => [
        requirementProgressBox('<strong>'+esc(row.name)+'</strong><span class="small">'+number(row.earned)+' of '+row.credits+' minimum quarter credits</span>',row.complete),
        '<p>'+row.groups.map(group => group.codes.map(esc).join(' or ')).join(' + ')+'</p>',
        row.groups.map(group => coursePlanEntries(group.courses)
          +(group.courses.length?'':button('Plan '+group.codes[0],'plan-wsu-course',{id:group.codes[0],symbol:'plus',tone:'ghost'}))).join('')
      ]);
      main.innerHTML = pageHead(link('Course calendar','course-calendar'))+schoolingTabs()
        +'<div class="stack"><section class="panel"><h2>WSU pre-licensure BSN prerequisites</h2>'
        +schoolingSources([['WSU admission requirements',admissions],['WSU transfer guide · Seattle-area colleges',transfer]])
        +schoolingTable('WSU nursing prerequisites',['WSU requirement','Bellevue courses in WSU’s transfer guide','Your course plan'],rows)
        +'<p class="small muted wsu-note">Mark a Bellevue course Completed and enter its credits and grade to update progress. Ask a WSU advisor about substitutions or AP credit.</p></section>'
        +'<section class="panel"><h2>Application checklist</h2><ul class="requirements-list">'
        +'<li>Check your University Common Requirements (UCORE) or confirm whether your DTA satisfies them.</li>'
        +'<li>Plan for 90 quarter credits, a 3.0 overall GPA and a 3.0 prerequisite GPA, with at least a C in each prerequisite.</li>'
        +'<li>Have at most three nursing prerequisite courses in progress when you apply.</li>'
        +'<li>Plan for the TEAS and review your campus deadlines, official transcripts, and NursingCAS steps.</li></ul>'
        +schoolingSources([['WSU NursingCAS and experience guide',experienceGuide]])+'</section></div>';
    }

    function courseList(courses, emptyText) {
      return courses.length ? coursePlanEntries(courses) : '<p class="small muted">'+esc(emptyText)+'</p>';
    }

    function volunteerList() {
      const visible = state.opps.filter(item => item.kind==='Volunteer' && !['Completed','Closed'].includes(item.status)
        && (item.saved || isApplication(item)));
      const priority = status => status==='Active'?0:['Accepted','Interviewing','Applied'].includes(status)?1:2;
      visible.sort((a,b) => priority(a.status)-priority(b.status) || (a.deadline||'9999').localeCompare(b.deadline||'9999'));
      return visible.length ? '<ul class="wsu-list">'+visible.map(item => '<li><strong>'+esc(item.name)+'</strong>'
        +'<p class="small muted">'+esc(item.org)+'</p>'+statusPill(item.status)
        +(item.next?'<p class="small">'+esc(item.next)+'</p>':'')
        +button('Details','details',{id:item.id,tone:'ghost'})+'</li>').join('')+'</ul>'
        : '<p class="small muted">Save a volunteer opportunity or track an application to see it here.</p>';
    }

    dashboard = function () {
      const liberty = libertyProgress();
      const progress = wsuProgress();
      const completed = progress.filter(row => row.complete).length;
      const inProgress = state.courses.filter(item => item.status==='In progress');
      const planned = state.courses.filter(item => item.status==='Planned' && quarterIndex(item)>=0);
      const activeQuarter = Math.max(-1,...inProgress.map(quarterIndex));
      const nextIndex = Math.min(...planned.filter(item=>quarterIndex(item)>activeQuarter).map(quarterIndex));
      const next = planned.filter(item => quarterIndex(item)===nextIndex);
      const unscheduledWsu = progress.filter(row=>!row.complete).flatMap(row=>row.groups)
        .filter(group => !group.courses.some(item => completedCredit(item) || item.status==='In progress' || quarterIndex(item)>=0 && item.status==='Planned'))
        .map(group => group.codes.join(' or '));
      const unscheduledLiberty = Object.entries(libertyRequirements).filter(([name,requirement]) => liberty.byRequirement[name]<requirement.credits)
        .filter(([name]) => !state.courses.some(item => libertyRequirementFor(item)===name
          && (item.status==='In progress' || item.status==='Planned' && quarterIndex(item)>=0))).map(([name])=>name);
      const checks = enrollmentChecks(planned);
      const meter = (label,value,max,labelText) => '<div><strong>'+esc(label)+'</strong><p class="small muted">'+esc(labelText)+'</p>'
        +'<progress aria-label="'+esc(label)+'" value="'+value+'" max="'+max+'"></progress></div>';
      main.innerHTML = '<div class="page-head"><h1>Dashboard</h1></div><div class="wsu-dashboard">'
        +'<section class="panel stack"><h2>School</h2><div class="wsu-meters">'
        +meter('Liberty graduation',liberty.earned,liberty.total,number(liberty.earned)+' of '+liberty.total+' credits')
        +meter('WSU Nursing',completed,progress.length,completed+' of '+progress.length+' prerequisite areas complete')+'</div>'
        +'<div class="actions">'+link('Liberty requirements','liberty-requirements')+link('WSU prerequisites',wsuPage,'primary')+link('Course calendar','course-calendar')+'</div>'
        +'<div><h3>In progress</h3>'+courseList(inProgress,'No courses marked In progress.')+'</div>'
        +'<div><h3>'+esc(next.length?calendarQuarters[nextIndex]+' plan':'Next planned quarter')+'</h3>'+courseList(next,'No upcoming courses assigned to a quarter.')+'</div>'
        +'<div><h3>Still to plan</h3>'+([unscheduledLiberty,unscheduledWsu].some(items=>items.length)
          ?(unscheduledLiberty.length?'<p class="small"><strong>Liberty</strong> · '+esc(unscheduledLiberty.join(', '))+'</p>':'')
            +(unscheduledWsu.length?'<p class="small"><strong>WSU</strong> · '+esc(unscheduledWsu.join(', '))+'</p>':'')
          :'<p class="small muted">Every tracked requirement has a course on your plan.</p>')+'</div>'
        +(checks.length?'<div><h3>Check before enrolling</h3><ul class="requirements-list small">'+checks.map(check=>'<li>'+esc(check)+'</li>').join('')+'</ul></div>':'')
        +'</section><section class="panel stack"><h2>Volunteering</h2><p><strong>'+number(sum(state.hours.filter(item=>item.type==='Volunteer')))+' hours logged</strong></p>'
        +'<div class="actions">'+button('Log volunteer hours','add-wsu-volunteer',{tone:'primary',symbol:'plus'})+link('Find opportunities','volunteers')+'</div>'
        +'<h3>My placements and opportunities</h3>'+volunteerList()+'</section></div>';
    };

    function wsuExperiencePanel() {
      return '<section class="panel"><h2>WSU application experience</h2>'
        +'<p class="small wsu-note">WSU recommends paid or volunteer experience from the past three years and considers up to 500 hours. Healthcare experience receives greater weight.</p>'
        +schoolingSources([['WSU experience guidance',experienceGuide]])+'</section>';
    }

    goalPanel = wsuExperiencePanel;
    const uwExperience = uwExperiencePanel;
    uwExperiencePanel = () => view.page==='uw-requirements' ? uwExperience() : wsuExperiencePanel();
    paths[wsuPage] = 'WSU Nursing prerequisites';
    descriptions[wsuPage] = 'Track the Bellevue courses that count toward Washington State University’s pre-licensure BSN.';
    schoolingViews['uw-requirements'] = 'UW Seattle';
    const oldSchoolingViews = Object.entries(schoolingViews);
    for (const [key] of oldSchoolingViews) delete schoolingViews[key];
    schoolingViews['liberty-requirements'] = oldSchoolingViews[0][1];
    schoolingViews[wsuPage] = 'WSU Nursing';
    Object.assign(schoolingViews,Object.fromEntries(oldSchoolingViews.slice(1)));
    const schoolNav = navGroups[1][1];
    schoolNav.splice(0,schoolNav.length,
      ['liberty-requirements','checklist'],[wsuPage,'cap'],['course-calendar','calendar'],
      ['hours','clock'],['experience','work'],['course-equivalency','cap'],['applications','clipboard']);

    const originalRender = render;
    render = () => {
      if (view.page!==wsuPage) return originalRender();
      updateNavigation();
      renderWsuRequirements();
    };
    const originalLabels = courseRequirementLabels;
    courseRequirementLabels = course => {
      const old = originalLabels(course);
      const checked = wsuRequirementsFor(course).length;
      const liberty = libertyRequirementFor(course);
      const badge = checked ? (liberty?'Liberty + WSU':'WSU') : liberty?'Liberty':'';
      return [badge,old].filter(Boolean).join(' · ');
    };
    const originalEditHour = editHour;
    editHour = (id='',type='Volunteer') => {
      originalEditHour(id,type);
      const form = dialog.querySelector('form[data-form="hours"]');
      const hourType = form.querySelector('[name="type"]');
      const record = state.hours.find(item=>item.id===id);
      const group = document.createElement('div');
      group.className = 'full';
      group.innerHTML = field('What did you do and learn? (optional)',area('reflection',record?.reflection),true);
      form.querySelector('.form-grid').append(group);
      const applyType = () => {
        group.hidden = hourType.value!=='Volunteer';
        group.querySelector('textarea').disabled = group.hidden;
      };
      hourType.addEventListener('change',applyType);
      applyType();
    };

    const originalHoursPage = hoursPage;
    hoursPage = () => {
      originalHoursPage();
      for (const control of main.querySelectorAll('[data-action="edit-hour"]')) {
        const hour = state.hours.find(item => item.id===control.dataset.id);
        if (hour?.type!=='Volunteer' || !hour.reflection) continue;
        const note = document.createElement('p');
        note.className='small muted';
        note.textContent=hour.reflection;
        control.closest('tr').cells[1].append(note);
      }
    };

    document.addEventListener('click', event => {
      const control = event.target.closest('[data-action]');
      if (control?.dataset.action==='add-wsu-volunteer') editHour();
      if (control?.dataset.action==='plan-wsu-course') {
        editCourse();
        dialog.querySelector('[name="name"]').value=control.dataset.id;
      }
    });

    if (initialHash==='#'+wsuPage && location.hash!==initialHash) history.replaceState({},'',initialHash);
    route();
  });
}
