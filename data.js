'use strict';

const categories = ['Hospital', 'Clinic', 'Nursing home', 'Volunteer program', 'CNA / NAC', 'Phlebotomy'];
const kinds = ['Volunteer', 'Paid job', 'Training', 'Credential'];
const eligibility = {yes:'Allows age 17', unknown:'Age to verify', no:'Unavailable at 17'};
const exposures = ['To verify', 'Direct patient care', 'Patient-facing support', 'Non-patient-facing', 'Varies by role', 'Clinical training'];
const stages = ['Researching', 'Preparing', 'Applied', 'Interviewing', 'Accepted', 'Active', 'Completed', 'On hold', 'Closed'];
const hourTypes = ['Volunteer', 'Paid work', 'Events'];
const legacyHourTypes = ['Paid care', 'Clinical training'];
const checklistGroups = ['Training and onboarding', 'Healthcare hours', 'UW application'];
const activeStages = ['Preparing', 'Applied', 'Interviewing', 'Accepted', 'Active', 'Completed'];
const addDefaults = {name:'',org:'',category:'Hospital',kind:'Volunteer',location:'',age:'unknown',minimum:'',ageNotes:'',exposure:'To verify',status:'Researching',schedule:'',cost:'',contact:'',url:'',deadline:'',checked:'',prereqs:'',certs:'',steps:'',next:'',notes:'',submitted:'',saved:false};

const seeds = [
  {id:'seattle-childrens',name:'Hospital volunteer program',org:'Seattle Children’s',category:'Hospital',kind:'Volunteer',location:'Seattle, WA',age:'yes',minimum:'16',ageNotes:'Some roles start at 16. Check the individual assignment for its age requirement.',exposure:'Varies by role',schedule:'Most shifts are 3 hours weekly and on weekdays. Plan for at least 6 months, depending on the role.',contact:'VolunteerServices@seattlechildrens.org',url:'https://seattlechildrens.vsyslive.com/pages/VolunteerServices@seattlechildrens.org',steps:'Review position summaries and apply during an open March, July, or November cycle. Complete online training and policy forms within 7 days after applying.',next:'Pick a role that accepts 17-year-olds and check whether the shift fits school.',notes:'Ask what contact you would have with patients and whether the role fits your target nursing program’s experience criteria.',checked:'2026-12-02'},
  {id:'everett-junior',name:'Junior volunteer program',org:'Providence Regional Medical Center',category:'Hospital',kind:'Volunteer',location:'Everett, WA',age:'yes',minimum:'16',exposure:'Varies by role',schedule:'One 3–4 hour shift a week. The program requires 48 hours.',prereqs:'Health screening and paperwork, two recommendations, interview, orientation and role training.',url:'https://www.providence.org/locations/wa/providence-regional-medical-center-everett/volunteer/junior-volunteer-opportunities',steps:'Review available positions and apply online from the program page.',notes:'Check the commute and ask whether your preferred assignment includes patient contact.',checked:'2026-12-02'},
  {id:'overlake-teen',name:'Teen summer volunteer program',org:'Overlake Medical Center',category:'Hospital',kind:'Volunteer',location:'Bellevue, WA',age:'unknown',ageNotes:'The teen program is separate from adult volunteering. Confirm age and grade rules for the 2027 cycle.',exposure:'To verify',url:'https://www.overlakehospital.org/about/volunteer',schedule:'Summer program. Overlake says to check back in January 2027.',next:'Check Overlake’s January update for the 2027 teen application.',notes:'The 2026 summer application window has closed.',checked:'2026-12-02'},
  {id:'valley',name:'Adult volunteer program',org:'Valley Medical Center',category:'Hospital',kind:'Volunteer',location:'Renton, WA',age:'no',minimum:'18',exposure:'Varies by role',schedule:'At least 4 hours a week for 6 months.',prereqs:'High school graduation, background check, annual flu shot and orientation.',url:'https://www.valleymed.org/outreach--education/volunteer',notes:'Valley lists hospitality and support roles. Applications were closed when checked.',checked:'2026-12-02'},
  {id:'swedish',name:'Issaquah campus volunteering',org:'Swedish Issaquah',category:'Hospital',kind:'Volunteer',location:'Issaquah, WA',age:'no',ageNotes:'The campus reports no volunteer roles currently available for people under 18.',exposure:'To verify',url:'https://www.swedish.org/locations/issaquah-campus/volunteer',notes:'Revisit after turning 18 if the campus still fits your plans.',checked:'2026-12-02'},
  {id:'bc-nac',name:'Nursing Assistant Certified program',org:'Bellevue College',category:'CNA / NAC',kind:'Training',location:'Bellevue, WA',age:'unknown',ageNotes:'Confirm whether you can enroll and attend the assigned clinical placement at 17.',exposure:'Clinical training',schedule:'Three courses taken together in one quarter, including an in-person clinical practicum.',cost:'Posted CastleBranch fee: $135.99. Confirm tuition, exam and other costs separately.',contact:'nac@bellevuecollege.edu',url:'https://www.bellevuecollege.edu/nursing/admissions/nac/',prereqs:'Information session, CastleBranch screening and clinical documentation. Review the application page for the full list.',certs:'The application page specifies BLS requirements before orientation. Check the program page for accepted options.',steps:'Complete the information session, prepare the screening documents, and submit the application during the cohort window.',next:'Email NAC admissions about age at clinical placement and the next cohort that fits your school schedule.',notes:'The published Winter 2027 application window is closed.',checked:'2026-12-02'},
  {id:'bc-phleb',name:'Phlebotomy Technician certificate',org:'Bellevue College',category:'Phlebotomy',kind:'Training',location:'Bellevue, WA',age:'unknown',ageNotes:'Confirm eligibility at 17 for both classes and clinical externship.',exposure:'Clinical training',schedule:'Typically three quarters. The program lists 27–34 credits, including a practicum.',prereqs:'Bellevue College credit admission, applicable English placement, and foundation and program courses.',certs:'Check Washington MA-P credential requirements before applying for jobs.',steps:'Review the course sequence and ask Allied Health about externship requirements.',url:'https://www.bellevuecollege.edu/ahe/certificate-options/phlebotomy/',next:'Ask Allied Health when you can start classes and complete the externship.',checked:'2026-12-02'},
  {id:'wa-map',name:'Washington MA-P credential',org:'Washington State Department of Health',category:'Phlebotomy',kind:'Credential',location:'Washington',age:'unknown',ageNotes:'Check credential eligibility for your situation. DOH also requires a high school education or equivalent.',exposure:'To verify',prereqs:'Complete an eligible training route and meet the education requirement.',certs:'Medical Assistant–Phlebotomist (MA-P)',steps:'Review the DOH qualifying training routes, gather training documentation and submit the credential application and fee.',url:'https://doh.wa.gov/licenses-permits-and-certificates/professions-new-renew-or-update/medical-assistant/credentialing-requirements',notes:'Track this separately from school admission and externship eligibility.',checked:'2026-12-02'}
].map(item=>({...addDefaults,...item}));

seeds.splice(1,0,{
  ...addDefaults,id:'kaiser-wa',name:'Medical office volunteer',org:'Kaiser Permanente Washington',category:'Clinic',kind:'Volunteer',location:'Bellevue and greater Seattle, WA',age:'yes',minimum:'16',ageNotes:'Parental consent required for volunteers under 19.',exposure:'Patient-facing support',schedule:'At least three shifts per month to stay active.',contact:'VolunteersKPWA@kp.org',url:'https://healthy.kaiserpermanente.org/washington/pages/notices-updates/volunteer-opportunities',steps:'Email Volunteer Services for the program’s current status and available assignments.',notes:'Duties may include wayfinding and escorting patients. The program identifies these as support roles without hands-on care.',checked:'2026-12-02'
});

seeds.splice(2,0,{
  ...addDefaults,id:'wanic-nursing',name:'Health Science Careers: Nursing',org:'WANIC Skill Center',category:'CNA / NAC',kind:'Training',location:'Woodinville, WA',age:'yes',minimum:'17',ageNotes:'The Woodinville course lists age 17 by December of the school year for its EvergreenHealth clinical placement. WANIC serves public high school juniors and seniors in member districts, including Issaquah.',exposure:'Clinical training',schedule:'Full-year high school course with clinical experience. Ask about timing and compatibility with Running Start.',cost:'No tuition. Program fees may apply.',prereqs:'Biology. The Woodinville site lists a background check, immunizations, tests, uniform, and white shoes.',steps:'Ask your school counselor about enrollment and schedule fit. Check the WANIC district-specific application instructions before submitting.',next:'Ask your school counselor whether the WANIC nursing course fits your Running Start schedule.',url:'https://wanic.lwsd.org/academics/full-year-courses/health-science-careers-nursing',checked:'2026-12-02'
});
seeds.push({
  ...addDefaults,id:'unique-nextgen',name:'CNA training program',org:'Unique NextGen Healthcare Training',category:'CNA / NAC',kind:'Training',location:'Lakewood, WA',age:'yes',minimum:'16',ageNotes:'The school FAQ lists parental consent and school approval for ages 16–17. Confirm the assigned clinical placement before enrolling.',exposure:'Clinical training',cost:'Confirm total cost in writing. Published amounts differ across school pages.',contact:'253-625-7688',prereqs:'Photo ID and a background check before clinicals. Review the provider’s full admission checklist.',steps:'Contact admissions about consent and school approval, then confirm schedule and cost for your cohort.',url:'https://uniquehealthcaretraining.com/faq',checked:'2026-12-02'
},{
  ...addDefaults,id:'columbia-lutheran',name:'Nursing assistant (NAC / NAR) careers lead',org:'Columbia Lutheran Home',category:'Nursing home',kind:'Paid job',location:'Seattle, WA',age:'unknown',ageNotes:'Ask hiring staff whether the facility hires trained 17-year-olds for this role and which duties are permitted.',exposure:'To verify',steps:'Check the careers page for current opportunities and confirm hiring age, credentials, duties, and shifts with the employer.',url:'https://columbialutheranhome.org/careers/',notes:'Employer to research. A vacancy and eligibility at 17 have yet to be confirmed.',checked:'2026-12-02'
});

const workSite = 'KlickWay Athletics';
const uwAdmission = 'https://nursing.uw.edu/academics/bsn/';
const patientCareGoal = 100;
const uwHealthcareRequirement = 'At least 100 hours of hands-on healthcare experience completed in one setting within a three-month span during the 12 months before you apply.';
const schoolStatuses = ['Planned', 'In progress', 'Completed'];
const highlightTypes = ['KlickWay Athletics', 'Volunteer', 'School', 'Healthcare', 'Other'];
const siteTitle = 'UW Nursing';
const uwExperienceGuide = 'https://nursing.uw.edu/wp-content/uploads/2025/08/Undergraduate-Healthcare-Experience.pdf';
const waTrainingDirectory = 'https://nursing.wa.gov/education/nursing-assistant-training/nursing-assistant-training-programs';
const waMinorDuties = 'https://www.lni.wa.gov/workers-rights/youth-employment/prohibited-duties';
const opportunityRevision = 2;
const researchDate = '2026-12-02';

const opportunityUpdates = {
  'seattle-childrens': {
    careLead:true,availability:'Next application cycle: March 25, 2027',
    url:'https://seattlechildrens.vsyslive.com/pages/app/APPLICATION',
    next:'Check the March 25, 2027 application cycle and ask for a patient-facing assignment open to 17-year-olds.',
    notes:'Some placements start at 16. The next posted cycle opens March 25, 2027 at noon Pacific.',
    fit:'Assignment dependent. Ask about hands-on patient contact and regular RN exposure. The typical three-hour weekly shift alone gives about 39 hours in 13 weeks.',
    sources:[['Role requirements','https://seattlechildrens.vsyslive.com/']]
  },
  'everett-junior': {
    fit:'The 48-hour program commitment alone falls short of UW’s 100-hour minimum. Ask about patient duties, RN supervision, and whether additional shifts are allowed.'
  },
  'overlake-teen': {
    fit:'Monitor for 2027. Confirm age, role duties, and supervision once the new teen program details are posted.'
  },
  'kaiser-wa': {fit:'Application experience only unless UW confirms otherwise. Kaiser says its medical office volunteers provide patient-facing support without hands-on care.'},
  'bc-nac': {
    age:'yes',ageNotes:'Bellevue College requires parent permission for students under 18 and lists health and background screening for clinicals.',
    url:'https://www.bellevuecollege.edu/nursing/options/nac/',providerType:'Public college',length:'1 quarter',
    cost:'About $1,497.39 for 10 credits at the 2026–27 WA resident rate plus $135.99 screening. Additional program fees, supplies, and exam costs may apply.',
    quality:'State-listed program with lab and supervised clinicals. Bellevue College offers on-site state written and skills testing for graduates.',
    next:'Review the next application window and clinical schedule.',
    notes:'A local college route with supervised clinical training and on-site testing.',
    sources:[['Published cost estimate','https://www.bellevuecollege.edu/wp-content/uploads/sites/399/2025/04/NAC-ESTIMATE-1024x290.png'],['Tuition rates','https://www.bellevuecollege.edu/admissions-aid/tuition-fees/rates/'],['Screening fee','https://www.bellevuecollege.edu/nursing/admissions/nac/']]
  },
  'wanic-nursing': {
    providerType:'Public high school program',length:'Full school year',careLead:true,
    quality:'State-listed high school program with clinical experience. The Woodinville course specifies EvergreenHealth clinical placement requirements.',
    fit:'Training pathway at 17. Ask UW about the exact clinical duties and how the hours are supervised.'
  },
  'unique-nextgen': {
    name:'CNA training (in-person or hybrid)',providerType:'Private school',length:'17 days in person or 4 weeks hybrid',
    cost:'$1,000 in person or $1,550 hybrid as listed on the program pages. State exam fee is separate.',
    quality:'State-listed. School lists 40 supervised clinical hours for the hybrid program and hands-on lab instruction. Ask for recent first-time pass rates.',
    url:'https://uniquehealthcaretraining.com/programs',notes:'At 17, the school requires parent consent and school approval.',
    sources:[['In-person program','https://uniquehealthcaretraining.com/programs/face-to-face-cna'],['Hybrid program','https://uniquehealthcaretraining.com/programs/cna-certification'],['Age and exam fees','https://uniquehealthcaretraining.com/faq']]
  },
  'columbia-lutheran': {jobTrack:'verify'}
};

const researchedOpportunities = [
  {id:'harbor-discharge',name:'Discharge lounge volunteer',org:'Harborview Medical Center',category:'Hospital',kind:'Volunteer',location:'Seattle, WA',
    age:'yes',minimum:'16',exposure:'Patient-facing support',careLead:true,availability:'2026 applications closed',
    schedule:'4 hours/week for 6 months. Under 18: weekday daytime shifts.',
    notes:'The lounge supports discharged patients waiting for transportation or prescriptions.',
    fit:'Ask whether duties include supporting patients in their care and working alongside RNs. At 4 hours per week, 13 weeks is about 52 hours.',
    next:'Join Harborview’s reopening notification list and ask about discharge lounge shifts at 17.',
    url:'https://www.uwmedicine.org/volunteering/harborview/volunteer-positions',sources:[['Applications and schedule','https://www.uwmedicine.org/volunteering/harborview']]},
  {id:'accentcare-pairs',name:'Hospice volunteering in pairs',org:'AccentCare Hospice',category:'Volunteer program',kind:'Volunteer',location:'Renton / King County, WA',
    age:'yes',minimum:'15',exposure:'Varies by role',careLead:true,availability:'Contact coordinator',
    ageNotes:'The provider’s King County listing says ages 15–17 may volunteer in pairs or provide indirect support. Solo direct patient volunteering is 18+.',
    notes:'Ask whether a paired assignment can include regular patient visits and contact with the nursing team.',
    fit:'Possible patient exposure. Companionship alone may not meet UW’s hands-on care requirement. Verify duties and RN access with UW.',
    contact:'emmasadinsky@accentcare.com',url:'https://www.idealist.org/en/volunteer-opportunity/cd16ad9064a242a696ec93d1cad68c11-give-the-gift-of-companionship-become-a-hospice-volunteer-accentcare-hospice-palliative-care-of-king-county-renton',
    sources:[['AccentCare volunteer program','https://www.accentcare.com/resource/volunteer/']]},
  {id:'vmfh-volunteer',name:'Hospital volunteer placements',org:'Virginia Mason Franciscan Health',category:'Hospital',kind:'Volunteer',location:'Seattle, Burien and Federal Way, WA',
    age:'yes',minimum:'16',exposure:'Varies by role',availability:'Campus and role availability varies',
    notes:'The volunteer network lists a minimum age of 16 and placements across several hospitals, including St. Anne and St. Francis.',
    fit:'Ask which assignments at your campus accept 17-year-olds and include meaningful patient contact and RN exposure.',
    url:'https://www.vmfh.org/franciscan-foundation/volunteering'},
  {id:'uwmc-summer-teen',name:'Summer Teen Volunteer Program',org:'UW Medical Center',category:'Hospital',kind:'Volunteer',location:'Seattle, WA',
    age:'unknown',exposure:'Varies by role',availability:'Check in March 2027',
    ageNotes:'UW Medicine identifies this as a summer program for high school students. Confirm 2027 age and enrollment rules when released.',
    fit:'A hospital exposure lead. Check actual patient duties and whether the summer schedule can meet UW’s required timing and hours.',
    url:'https://www.uwmedicine.org/volunteering'},
  {id:'dtt-cna',name:'Nursing assistant training',org:'DT&T Nursing Assistant Training School',category:'CNA / NAC',kind:'Training',location:'Burien, WA',
    providerType:'Private school',length:'4 weeks of classes + 40 clinical hours',age:'unknown',exposure:'Clinical training',
    cost:'$1,100 before tax (tuition and registration). Ask about testing and supplies.',
    schedule:'Hybrid morning and evening cohorts. Clinicals follow coursework.',
    quality:'State-listed. The school reports RN instructors and offers on-site state skills testing.',
    ageNotes:'Confirm enrollment and clinical eligibility at 17.',url:'https://dttcnat.com/',sources:[['Schedule and clinicals','https://dttcnat.com/enrollment']]},
  {id:'blossom-cna',name:'CNA training',org:'Blossom Nursing Academy',category:'CNA / NAC',kind:'Training',location:'Kent, WA',
    providerType:'Private school',length:'3 weeks',age:'unknown',exposure:'Clinical training',
    cost:'$1,322 by money order, check, or cashier’s check, or $1,361 by card. Credential and exam fees are separate.',
    quality:'State-listed. The program publishes a 40-hour clinical week. The school identifies itself as a state testing facility.',
    ageNotes:'Confirm enrollment and clinical eligibility at 17.',url:'https://blossomnursingacademy.com/registration-payment/',sources:[['Program schedule','https://blossomnursingacademy.com/cna-training/']]},
  {id:'hpi-cna',name:'Nursing assistant certification training',org:'Health Professionals Institute',category:'CNA / NAC',kind:'Training',location:'Federal Way, WA',
    providerType:'Private school',length:'3 weeks (108 hours)',age:'no',minimum:'18',exposure:'Clinical training',
    cost:'$950 tuition plus tax. Check exam, application, and other fees.',
    quality:'State-listed. Publishes 35 classroom, 33 lab, and 40 internship hours and lists on-site state skills testing.',
    ageNotes:'The school lists a minimum age of 18.',url:'https://healthprofessionalsinstitute.com/nursing-assistant'},
  {id:'amada-cna17',name:'Certified nursing assistant / caregiver',org:'Amada Senior Care Southwest Washington',category:'CNA / NAC',kind:'Paid job',location:'Clark and Cowlitz counties, WA',
    age:'yes',minimum:'17',exposure:'Direct patient care',jobTrack:'teen',availability:'Employer posting',
    cost:'$15–$20/hour as posted. Confirm current rate.',
    notes:'A verified age-17 posting outside the Eastside. The employer lists personal care in clients’ homes.',
    fit:'Ask how the role is supervised and how much time you would spend working alongside RNs. In-home work can vary.',
    url:'https://amadaseniorcare.applytojob.com/apply/uwemTgGTpn/Certified-Nurse-Assistant-CNA'},
  {id:'garden-terrace-cna',name:'Certified nursing assistant careers lead',org:'Garden Terrace Healthcare Center',category:'CNA / NAC',kind:'Paid job',location:'Federal Way, WA',
    age:'unknown',exposure:'Direct patient care',jobTrack:'verify',availability:'Employer job board',
    notes:'The employer lists CNA work in skilled nursing and rehabilitation. Ask whether it hires certified 17-year-olds and which duties are available.',
    fit:'Look for daily resident care, RN exposure, and enough hours in one placement.',
    url:'https://lifecarecareers.hcshiring.com/jobs?location=Garden+Terrace+Healthcare+Center+of+Federal+Way&orgId=rLSrf4t0WEOFnc0-t3UnCA'},
  {id:'overlake-cna-careers',name:'CNA and patient care technician jobs',org:'Overlake Medical Center',category:'CNA / NAC',kind:'Paid job',location:'Bellevue, WA',
    age:'unknown',exposure:'Direct patient care',jobTrack:'adult',availability:'Employer job board',
    notes:'Includes hospital CNA/PCT roles. The progressive cardiac unit description specifies direct patient care supervised by an RN.',
    fit:'Promising once hired into a role with direct patient care, RN exposure, and enough hours. Check the posting’s age and credential rules.',
    url:'https://www.overlakecareers.org/jobs/certified-nursing-assistant/'},
  {id:'interim-cna18',name:'Certified nursing assistant',org:'Interim HealthCare of Bellevue',category:'CNA / NAC',kind:'Paid job',location:'Kirkland / King County, WA',
    age:'no',minimum:'18',exposure:'Direct patient care',jobTrack:'adult',availability:'Employer posting',
    cost:'$20–$23/hour as posted.',notes:'The posting lists 18+ and work with clients across King County.',
    fit:'Confirm the assignment’s supervision and regular RN contact before planning to count it.',
    url:'https://careers.hireology.com/interimhealthcare-bellevuewa/2494382/description'},
  {id:'valley-cna-careers',name:'Nursing support careers lead',org:'Valley Medical Center',category:'CNA / NAC',kind:'Paid job',location:'Renton, WA',
    age:'unknown',exposure:'To verify',jobTrack:'adult',availability:'Employer job board',
    notes:'Search current openings for nursing assistant, CNA, or patient care technician. Age and credentials depend on the posting.',
    url:'https://www.valleymed.org/careers/job-openings'}
].map(item=>({...addDefaults,checked:researchDate,...item}));

const washingtonMAp = 'https://doh.wa.gov/licenses-permits-and-certificates/professions-new-renew-or-update/medical-assistant/apply-credential';
const washingtonPhlebotomyRule = 'https://apps.leg.wa.gov/WAC/default.aspx?cite=246-827-0400';
const uwPrerequisiteWorksheet = 'https://nursing.uw.edu/wp-content/uploads/2025/05/BSN-Prerequisites-Worksheet.pdf';
const uwPrerequisites = [
  ['Written communication', 'English composition', '5'],
  ['Written communication', 'Writing-intensive course or additional composition', '3–5'],
  ['Reasoning', 'College-level math or philosophy logic', '4–5'],
  ['Reasoning', 'Statistics', '3–4'],
  ['Natural sciences', 'General chemistry', '5–10'],
  ['Natural sciences', 'Organic chemistry', '5–10'],
  ['Natural sciences', 'Human anatomy or Anatomy & Physiology I', '5'],
  ['Natural sciences', 'Human physiology or Anatomy & Physiology II', '5'],
  ['Natural sciences', 'General microbiology with lab', '5'],
  ['Natural sciences', 'Nutrition', '4'],
  ['Social sciences', 'Lifespan growth and development', '5'],
  ['Social sciences', 'Two additional social science courses', '10 minimum'],
  ['Arts and humanities', 'Three courses', '15 minimum']
];
const phlebotomyUpdate = {
  providerType:'Public college',length:'About 3 quarters (27–34 credits)',
  quality:'Includes introductory and advanced coursework, lab practice, and a clinical practicum. Ask which courses count from your existing college record.',
  cost:'Per-credit tuition plus program fees. Ask Bellevue College for a quote based on your placement and prerequisites.',
  sources:[['Bellevue College tuition rates','https://www.bellevuecollege.edu/admissions-aid/tuition-fees/rates/']]
};
const addedOpportunities = [
  {id:'bloodworks-des',name:'Donor Experience Specialist',org:'Bloodworks Northwest',category:'Volunteer program',kind:'Volunteer',
    location:'Renton or Bellevue, WA (placement pending)',age:'yes',minimum:'16',exposure:'Patient-facing support',
    status:'Applied',saved:true,availability:'Onboarding · online orientation complete',
    notes:'Support donors after giving blood. Monitor how they’re feeling, alert staff if they show signs of a reaction, and talk with donors about how blood products are used.',
    next:'Wait for the next onboarding instructions and confirm your donor center before scheduling shifts.',
    fit:'Useful donor-facing experience around phlebotomists. Ask UW whether these specific duties and the level of RN exposure meet its hands-on experience requirement before counting hours toward the 100.',
    contact:'VolRecruitment@bloodworksnw.org',url:'https://bloodworksnw.org/donate/volunteer',
    sources:[['Renton role description','https://www.idealist.org/en/volunteer-opportunity/99e1598313804250b67bcf42d17a3c79-volunteer-with-bloodworks-as-a-donor-experience-specialist-in-renton-bloodworks-northwest-renton']]},
  {id:'shoreline-phleb',name:'Phlebotomy certificate',org:'Shoreline Community College',category:'Phlebotomy',kind:'Training',
    location:'Shoreline, WA',age:'unknown',exposure:'Clinical training',providerType:'Public college',length:'One quarter (11 weeks; 10 credits)',
    cost:'School estimate: about $1,000 per quarter before books, supplies, and program fees. Confirm current tuition.',
    quality:'Includes a three-week practicum at a local clinical facility. The college says the program meets Washington MA-P training requirements and eligibility to sit the ASCP phlebotomy exam.',
    ageNotes:'Ask the program specifically about entering at 17 and being cleared for practicum.',
    url:'https://www.shoreline.edu/programs/phlebotomy/default.aspx',sources:[['Certificate and cost estimate','https://www.shoreline.edu/programs/phlebotomy/phlebotomy-certificate.aspx']]},
  {id:'pima-renton-phleb',name:'Phlebotomy Technician certificate',org:'Pima Medical Institute',category:'Phlebotomy',kind:'Training',
    location:'Renton, WA',age:'unknown',exposure:'Clinical training',providerType:'Private career school',length:'About 3 months',
    cost:'$5,712 in the Renton catalog addendum effective January 2026. Request the current itemized quote.',
    quality:'Program includes a clinical externship; the Renton catalog lists 160 externship hours. Ask about placement availability and credential paperwork.',
    ageNotes:'Pima requires high school completion or equivalent and written parent or guardian approval for applicants under legal age. Confirm eligibility for the Renton clinical site.',
    url:'https://pmi.edu/on-campus-programs/certificate/phlebotomy-technician/',
    sources:[['Renton catalog and cost','https://pmi.edu/wp-content/uploads/2026/01/Renton-Final-1.7.26.pdf#page=8']]},
  {id:'pts-tukwila',name:'Phlebotomy short course',org:'Phlebotomy Training Specialists',category:'Phlebotomy',kind:'Training',
    location:'Tukwila, WA',age:'no',minimum:'18',exposure:'Clinical training',providerType:'Private training school',length:'About 3 weeks for the listed day cohort',
    cost:'$1,295 for the listed January 2027 cohort, including textbook and NHCO exam. Washington application fee is separate.',
    quality:'School advertises supervised hands-on classroom practice. Ask whether the cohort includes an external practicum and what Washington MA-P training documentation it provides.',
    ageNotes:'The Tukwila program requires age 18 or older.',
    url:'https://phlebotomyusa.com/locations/seattle/?c=seattle',sources:[['January cohort pricing','https://phlebotomyusa.com/registration/summary/28408/']]},
  {id:'bloodworks-paid-phleb',name:'Paid phlebotomy training',org:'Bloodworks Northwest',category:'Phlebotomy',kind:'Paid job',
    location:'Washington sites vary by opening',age:'unknown',exposure:'Direct patient care',providerType:'Employer training',
    length:'Check the specific posting',cost:'Paid training if hired',
    notes:'An employer-sponsored route to learn blood collection. Search for donor collections or phlebotomist openings on Bloodworks’ careers page.',
    ageNotes:'Confirm the posting’s hiring age and education requirements. Plan around finishing high school for the Washington credential.',
    fit:'A paid collections role offers supervised donor contact. Verify RN exposure and the exact duties with UW if you plan to count hours.',
    url:'https://bloodworksnw.org/careers'}
].map(item=>({...addDefaults,checked:researchDate,...item}));

function refreshOpportunities(items, previousRevision=0){
  const original = new Map(seeds.map(item=>[item.id,item]));
  const refreshed = items.map(item=>{
    const update=item.id==='bc-phleb'?phlebotomyUpdate:previousRevision<1?opportunityUpdates[item.id]:null;
    if(!update) return item;
    const baseline=original.get(item.id);
    const newFields=Object.entries(update).filter(([key])=>item[key]===undefined||item[key]===baseline?.[key]);
    return {...item,...Object.fromEntries(newFields)};
  });
  const existing=new Set(items.map(item=>item.id));
  const newEntries=previousRevision<1?[...researchedOpportunities,...addedOpportunities]:addedOpportunities;
  return [...refreshed,...newEntries.filter(item=>!existing.has(item.id))];
}

const uwNursingCourseLookup = 'https://uwson.my.site.com/prereq/';
const bellevueCatalog = 'https://catalog.bellevuecollege.edu/';
const bellevueCourseCredits = {
  'ART 105':5,
  'BIOL& 160':6,
  'BIOL& 241':6,
  'BIOL& 242':6,
  'BIOL& 260':6,
  'CHEM& 121':6,
  'CHEM& 161':6,
  'CHEM& 162':6,
  'CHEM& 163':6,
  'CHEM& 261':6,
  'DRMA& 101':5,
  'ENGL& 101':5,
  'ENGL 201':5,
  'HIST& 146':5,
  'HIST& 147':5,
  'HIST& 148':5,
  'HLTH 250':5,
  'MATH 130':5,
  'MATH& 141':5,
  'MUSC& 105':5,
  'NUTR& 101':5,
  'PHIL& 120':5,
  'POLS& 202':5,
  'PSYC& 100':5,
  'PSYC& 200':5,
  'SOC& 101':5
};
const bellevueScienceCourseTitles = {
  'BIOL& 160':'General Biology with Lab',
  'CHEM& 121':'Introduction to Chemistry',
  'CHEM& 161':'General Chemistry I',
  'CHEM& 162':'General Chemistry II',
  'CHEM& 163':'General Chemistry III',
  'CHEM& 261':'Organic Chemistry I'
};
const bellevueForUw = {
  'English composition': [['ENGL& 101']],
  'Writing-intensive course or additional composition': [['ENGL 201'], 'Confirm for the second writing requirement.'],
  'College-level math or philosophy logic': [['MATH& 141','PHIL& 120'], 'Choose one college math or logic course.'],
  'Statistics': [['MATH 130'], 'Confirm with UW Nursing. The transfer guide lists STAT 1XX.'],
  'General chemistry': [['CHEM& 121','CHEM& 161'], 'UW Admissions maps these to CHEM 120 and CHEM 142. Confirm your choice with UW Nursing and check Bellevue’s organic chemistry sequence before registering.'],
  'Organic chemistry': [['CHEM& 261'], 'Bellevue lists CHEM& 163 as an entry prerequisite. Confirm how much organic chemistry UW Nursing needs for your plan.'],
  'Human anatomy or Anatomy & Physiology I': [['BIOL& 241'], 'Bellevue lists BIOL& 160 as preparation. Complete BIOL& 241 and 242 for UW’s sequence equivalency.'],
  'Human physiology or Anatomy & Physiology II': [['BIOL& 242'], 'Take BIOL& 241 first. UW’s transfer guide grants the full equivalency for the pair.'],
  'General microbiology with lab': [['BIOL& 260'], 'Check Bellevue’s BIOL& 160 preparation requirement before you register.'],
  'Nutrition': [['NUTR& 101']],
  'Lifespan growth and development': [['PSYC& 200'], 'Confirm with UW Nursing. The transfer guide lists PSYCH 2XX, and Bellevue’s sequence lists PSYC& 100 first.'],
  'Two additional social science courses': [['HIST& 146','HIST& 147','HIST& 148','POLS& 202','PSYC& 100','SOC& 101'], 'Examples with UW Social Sciences credit.'],
  'Three courses': [['ART 105','DRMA& 101','MUSC& 105'], 'Examples with UW Arts & Humanities credit.']
};
const libertyRunningStartGuide = 'https://resources.finalsite.net/images/v1687293412/issaquah/oafblbqjdg1eeuseymnq/isd-bc-running-start-equivalency.pdf';
const libertyCreditConversion = [
  ['1',0.25],['2–3',0.5],['4',0.75],['5',1],['6',1.25]
];
const libertyRunningStart = 'https://liberty.isd411.org/student-life/counseling/running-start';
const libertyCreditProgress = {earned:15, total:24};
const libertyRequirements = {
  'English 11':{credits:1,courses:['ENGL& 101']},
  'English 12':{credits:1,courses:['ENGL& 101','ENGL 201'],note:'Use ENGL& 101 if Liberty has yet to apply it. If already completed, ENGL 201 is one eligible English-course option. Confirm how your existing English credit was applied.'},
  'U.S. History':{credits:1,courses:['HIST& 146','HIST& 147','HIST& 148'],note:'Choose one.'},
  'Civics':{credits:0.5,courses:['POLS& 202'],note:'This course has 1 high school credit by the district’s scale. Ask Liberty how it applies the credit beyond the 0.5 you need for Civics.'},
  'Science elective':{credits:1,courses:['BIOL& 160','CHEM& 161','BIOL& 260','NUTR& 101'],note:'BIOL& 160 General Biology with Lab is your next-quarter plan. Liberty’s guide accepts eligible biology courses for science and six-credit courses in that group for lab science. Ask where any credit beyond your remaining 1.0 is applied.'},
  'PE':{credits:1.5,courses:[],note:'Choose eligible activity courses in DANCE, PE, or RECED. Use the conversion chart to plan your 1.5 high school credits.'},
  'Health':{credits:0.5,courses:['HLTH 250'],note:'This course has 1 high school credit by the district’s scale. Ask Liberty how it applies the credit beyond the 0.5 you need for Health.'},
  'General electives':{credits:2.5,courses:[],note:'The district guide assigns elective credit to Running Start courses outside listed categories or taken after the relevant subject requirement is filled. Confirm how Liberty will apply your courses.'}
};
const libertyUwOverlap = {
  'English composition': {
    requirements:['English 11'],courses:['ENGL& 101'],
    note:'ENGL& 101 appears on Liberty’s English 11 list and transfers as UW ENGL 131. If you already took it, ask Liberty where the credit was applied.'
  },
  'Writing-intensive course or additional composition': {
    requirements:['English 12'],courses:['ENGL 201'],
    note:'After ENGL& 101, Liberty allows eligible college English courses for English 12. ENGL 201 is a candidate. Confirm with UW Nursing for your second writing course.'
  },
  'Two additional social science courses': {
    requirements:['U.S. History','Civics'],courses:['HIST& 146','HIST& 147','HIST& 148','POLS& 202'],
    note:'Pick one listed history class for U.S. History and POLS& 202 for Civics. UW lists Social Sciences credit for those courses. Confirm how they apply to your BSN plan.'
  },
  'General chemistry': {
    requirements:['Science elective'],courses:['CHEM& 161'],
    note:'This is the general chemistry option for the UW prerequisite. Confirm with Liberty before applying it toward your science elective.'
  }
};
const libertySeparateRequirements = [
  {requirements:['PE'],note:'Liberty lists eligible DANCE, PE, and RECED classes. Plan the remaining PE credits as a separate graduation item.'},
  {requirements:['Health'],courses:['HLTH 250'],note:'Liberty lists HLTH 250. Keep Health as its own graduation item.'},
  {requirements:['General electives'],note:'Ask which extra Bellevue credits Liberty can apply as electives. Transferable credits may also help toward UW’s 90-quarter-credit total.'}
];

const bellevueNursingSequence = 'https://www.bellevuecollege.edu/international/programs/f-1nursing/';
const bellevueChemistrySequence = 'https://www.bellevuecollege.edu/chemistry/courses/chem261/';
const bellevuePreparation = [
  {courses:['BIOL& 160'],next:['BIOL& 241','BIOL& 242','BIOL& 260'],
    note:'General Biology with Lab. Bellevue lists it before Anatomy & Physiology and Microbiology. It transfers as UW BIOL 1XX Natural Sciences credit. UW lists the later courses among its six science prerequisites.'},
  {courses:['CHEM& 161','CHEM& 162','CHEM& 163'],next:['CHEM& 261'],
    note:'Bellevue lists General Chemistry III as a prerequisite for Organic Chemistry I. Ask Bellevue Chemistry about an exception if you’re taking a different sequence.'},
  {courses:['PSYC& 100'],next:['PSYC& 200'],
    note:'Bellevue’s pre-nursing sequence lists General Psychology before Lifespan Psychology. Check your section’s enrollment requirements.'}
];
const schoolingRevision=1;
const plannedGeneralBiology={
  id:'planned-bc-biol-160',name:'BIOL& 160',school:'Bellevue College',term:'Winter 2027',status:'Planned',grade:'',
  collegeCredits:'6',requirement:'Bellevue biology preparation',libertyRequirement:'Science elective',
  notes:'General Biology with Lab. Verify Liberty’s application of science credit and check the Bellevue prerequisites for your next biology course.'
};
