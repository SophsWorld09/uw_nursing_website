'use strict';

{
  const initialHash = location.hash;
  document.addEventListener('DOMContentLoaded', () => {
    const uwPage = 'uw-requirements';
    const dependencies = {
      'CHEM& 162': {codes:['CHEM& 161'], label:'CHEM& 161'},
      'CHEM& 163': {codes:['CHEM& 162'], label:'CHEM& 162'},
      'CHEM& 261': {codes:['CHEM& 163'], label:'CHEM& 163'},
      'BIOL& 241': {codes:['BIOL& 160','BIOL& 211'], label:'BIOL& 160 or BIOL& 211'},
      'BIOL& 242': {codes:['BIOL& 241'], label:'BIOL& 241'},
      'BIOL& 260': {codes:['BIOL& 160','BIOL& 211'], label:'BIOL& 160 or BIOL& 211'},
      'PSYC& 200': {codes:['PSYC& 100'], label:'PSYC& 100'},
      'NUTR& 101': {codes:['BIOL& 160','CHEM& 121'], concurrent:['BIOL& 160'], label:'BIOL& 160 or CHEM& 121'}
    };
    const quarterIndex = course => calendarQuarters.indexOf(calendarQuarter(course.term));

    function uwDashboardProgress() {
      return uwPrerequisites.map(([,name,credits]) => {
        const courses = state.courses.filter(course => uwRequirementFor(course)===name);
        const minimumCourses = name==='Two additional social science courses'?2:name==='Three courses'?3:1;
        const minimumCredits = Number(credits.split(/[– ]/)[0]);
        const planned = courses.filter(course => course.status==='Completed'||course.status==='In progress'
          || course.status==='Planned' && quarterIndex(course)>=0);
        return {
          name,
          complete:uwCreditProgress(courses,minimumCredits,minimumCourses).complete,
          covered:uwCreditProgress(planned.map(course => ({...course,status:'Completed'})),minimumCredits,minimumCourses).complete
        };
      });
    }

    function enrollmentChecks(planned) {
      const checks = [];
      for (const course of planned) {
        const code = Object.keys(dependencies).find(key => matchesBellevueOptions(course,[key]));
        if (!code) continue;
        const rule = dependencies[code];
        const scheduledBefore = state.courses.some(candidate => {
          if (!matchesBellevueOptions(candidate,rule.codes)) return false;
          if (candidate.status==='Completed') return true;
          const before = quarterIndex(candidate);
          const after = quarterIndex(course);
          return before>=0 && (before<after || (before===after && matchesBellevueOptions(candidate,rule.concurrent||[])));
        });
        if (!scheduledBefore) checks.push(course.name+' · Check '+rule.label+' before registering');
      }
      return [...new Set(checks)];
    }

    function courseList(courses, emptyText) {
      return courses.length ? coursePlanEntries(courses) : '<p class="small muted">'+esc(emptyText)+'</p>';
    }

    function volunteerList() {
      const visible = state.opps.filter(item => item.kind==='Volunteer' && !['Completed','Closed'].includes(item.status)
        && (item.saved || isApplication(item)));
      const priority = status => status==='Active'?0:['Accepted','Interviewing','Applied'].includes(status)?1:2;
      visible.sort((a,b) => priority(a.status)-priority(b.status) || (a.deadline||'9999').localeCompare(b.deadline||'9999'));
      return visible.length ? '<ul class="planner-volunteer-list">'+visible.map(item => '<li><strong>'+esc(item.name)+'</strong>'
        +'<p class="small muted">'+esc(item.org)+'</p>'+statusPill(item.status)
        +(item.next?'<p class="small">'+esc(item.next)+'</p>':'')
        +button('Details','details',{id:item.id,tone:'ghost'})+'</li>').join('')+'</ul>'
        : '<p class="small muted">Save a volunteer opportunity or track an application to see it here.</p>';
    }

    dashboard = function () {
      const liberty = libertyProgress();
      const progress = uwDashboardProgress();
      const completed = progress.filter(row => row.complete).length;
      const inProgress = state.courses.filter(item => item.status==='In progress');
      const completedCourses = state.courses.filter(item => item.status==='Completed')
        .sort((a,b) => quarterIndex(b)-quarterIndex(a));
      const planned = state.courses.filter(item => item.status==='Planned' && quarterIndex(item)>=0);
      const activeQuarter = Math.max(-1,...inProgress.map(quarterIndex));
      const nextIndex = Math.min(...planned.filter(item=>quarterIndex(item)>activeQuarter).map(quarterIndex));
      const next = planned.filter(item => quarterIndex(item)===nextIndex);
      const unscheduledUw = progress.filter(row=>!row.covered).map(row=>row.name);
      const unscheduledLiberty = Object.entries(libertyRequirements).filter(([name,requirement]) => liberty.byRequirement[name]<requirement.credits)
        .filter(([name]) => !state.courses.some(item => libertyRequirementFor(item)===name
          && (item.status==='In progress' || item.status==='Planned' && quarterIndex(item)>=0))).map(([name])=>name);
      const checks = enrollmentChecks(planned);
      const meter = (label,value,max,labelText) => '<div><strong>'+esc(label)+'</strong><p class="small muted">'+esc(labelText)+'</p>'
        +'<progress aria-label="'+esc(label)+'" value="'+value+'" max="'+max+'"></progress></div>';
      main.innerHTML = '<div class="page-head"><h1>Dashboard</h1></div><div class="planner-dashboard">'
        +'<section class="panel stack"><h2>School</h2><div class="planner-meters">'
        +meter('Liberty graduation',liberty.earned,liberty.total,number(liberty.earned)+' of '+liberty.total+' credits')
        +meter('UW Nursing',completed,progress.length,completed+' of '+progress.length+' prerequisite areas complete')+'</div>'
        +'<div class="actions">'+link('Liberty requirements','liberty-requirements')+link('UW prerequisites',uwPage,'primary')+link('Course calendar','course-calendar')+'</div>'
        +'<div><h3>In progress</h3>'+courseList(inProgress,'No courses marked In progress.')+'</div>'
        +'<div><h3>'+esc(next.length?calendarQuarters[nextIndex]+' plan':'Next planned quarter')+'</h3>'+courseList(next,'No upcoming courses assigned to a quarter.')+'</div>'
        +'<div><h3>Completed</h3>'+courseList(completedCourses,'No courses marked Completed yet.')+'</div>'
        +'<div><h3>Still to plan</h3>'+([unscheduledLiberty,unscheduledUw].some(items=>items.length)
          ?(unscheduledLiberty.length?'<p class="small"><strong>Liberty</strong> · '+esc(unscheduledLiberty.join(', '))+'</p>':'')
            +(unscheduledUw.length?'<p class="small"><strong>UW</strong> · '+esc(unscheduledUw.join(', '))+'</p>':'')
          :'<p class="small muted">Every tracked requirement has a course on your plan.</p>')+'</div>'
        +(checks.length?'<div><h3>Check before enrolling</h3><ul class="requirements-list small">'+checks.map(check=>'<li>'+esc(check)+'</li>').join('')+'</ul></div>':'')
        +'</section><section class="panel stack"><h2>Volunteering</h2><p><strong>'+number(sum(state.hours.filter(item=>item.type==='Volunteer')))+' hours logged</strong></p>'
        +'<div class="actions">'+button('Log volunteer hours','add-volunteer-hours',{tone:'primary',symbol:'plus'})+link('Find opportunities','volunteers')+'</div>'
        +'<h3>My placements and opportunities</h3>'+volunteerList()+'</section></div>';
    };

    delete schoolingViews['school-overlap'];

    const schoolNav = navGroups[1][1];
    schoolNav.splice(0,schoolNav.length,
      ['liberty-requirements','checklist'],[uwPage,'cap'],['course-calendar','calendar'],
      ['hours','clock'],['experience','work'],['course-equivalency','cap'],['applications','clipboard']);

    const originalLabels = courseRequirementLabels;
    courseRequirementLabels = course => {
      const old = originalLabels(course);
      const checked = uwRequirementFor(course);
      const liberty = libertyRequirementFor(course);
      const badge = checked ? (liberty?'Liberty + UW':'UW') : liberty?'Liberty':'';
      return [badge,old].filter(Boolean).join(' · ');
    };
    function courseOverlap(course) {
      if (!uwRequirementFor(course)) return {type:'', possible:[]};
      if (libertyRequirementFor(course)) return {type:'both', possible:[]};
      const possible = Object.entries(libertyRequirements)
        .filter(([, requirement]) => matchesBellevueOptions(course,requirement.courses))
        .map(([name]) => name);
      return {type:possible.length?'possible':'', possible};
    }

    let overlapFilter = '';
    const originalSchoolPage = schoolPage;
    schoolPage = () => {
      originalSchoolPage();
      const table = main.querySelector('.table-wrap');
      if (!table) return;

      const controls = document.createElement('div');
      controls.className = 'toolbar';
      controls.innerHTML = select('Course overlap','course-overlap',[
        ['','All courses'],['both','Counts for both'],['possible','Possible overlaps']
      ],overlapFilter);
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'panel small muted';
      emptyMessage.setAttribute('role','status');
      table.before(controls);
      table.after(emptyMessage);

      const courses = new Map(state.courses.map(course => [course.id,course]));
      const entries = [...table.querySelectorAll('tbody tr')].map(row => {
        const course = courses.get(row.querySelector('[data-action="edit-course"]').dataset.id);
        const {type,possible} = courseOverlap(course);
        if (type) {
          const text = document.createElement('p');
          text.className = 'small course-note';
          text.innerHTML = '<span class="pill '+(type==='both'?'yes':'blue')+'">'
            +(type==='both'?'Counts for both':'Possible overlap')+'</span>'
            +(possible.length?' <span class="muted">Liberty options · '+esc(possible.join(' or '))+'</span>':'');
          row.cells[2].append(text);
        }
        return {row,type};
      });

      const applyFilter = () => {
        let visible = 0;
        for (const {row,type} of entries) {
          row.hidden = Boolean(overlapFilter && type!==overlapFilter);
          if (!row.hidden) visible++;
        }
        table.hidden = !visible;
        emptyMessage.hidden = Boolean(visible);
        emptyMessage.textContent = overlapFilter==='both'?'No saved courses are linked to both requirements yet.'
          :'No saved courses have an unassigned Liberty match and a UW requirement.';
      };
      const filter = controls.querySelector('select');
      filter.addEventListener('change', () => {
        overlapFilter = filter.value;
        applyFilter();
      });
      applyFilter();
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
      if (control?.dataset.action==='add-volunteer-hours') editHour();
    });

    if (initialHash==='#wsu-requirements') history.replaceState({},'','#'+uwPage);
    if (initialHash==='#school-overlap') history.replaceState({},'','#liberty-requirements');
    route();
  });
}
