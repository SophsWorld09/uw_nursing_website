'use strict';

{
  // Bellevue College 2026–27 Academic Catalog course records.
  const bellevueEnrollmentPrerequisites = {
    'ENGL& 101': [81312, 'English placement by assessment, or ENGL 92 or 93 with a C− or better.'],
    'ENGL 201': [81327, 'ENGL& 101 or an equivalent course from another college with a C− or better.'],
    'MATH& 141': [81900, 'Placement by assessment, or MATH 99 with a B− or better. Paired sections let you take MATH 99 at the same time if you earned a C or better in MATH 98 or placed into MATH 99.'],
    'PHIL& 120': [82193, 'MATH 78 or MATH 98 with a C or better, or placement into MATH 99.'],
    'MATH 130': [81896, 'Placement by assessment, or MATH 78 or MATH 98 with a C or better. Paired sections let you take MATH 89 at the same time if you earned a B or better in MATH 76 or placed into MATH 98.'],
    'CHEM& 121': [80912, 'MATH 78 or MATH 98 with a C or better, or placement into MATH 99 or higher.'],
    'CHEM& 140': [80914, 'MATH 99 with a C or better, or placement into MATH& 141 or higher.'],
    'CHEM& 161': [80915, 'Complete or take MATH& 141 or higher at the same time, or place into MATH& 142 or higher. Also earn a C or better in CHEM& 140, qualify by equivalent AP/IB credit, or pass the chemistry placement exam.'],
    'CHEM& 162': [80916, 'CHEM& 161 with a C or better.'],
    'CHEM& 163': [80917, 'CHEM& 162 with a C or better.'],
    'CHEM& 261': [80918, 'CHEM& 163 with a C or better. The Bellevue sequence is CHEM& 161, then 162, then 163, then 261.'],
    'BIOL& 160': [80769, 'No required prerequisite listed. Bellevue strongly recommends CHEM& 121, CHEM& 140, or one year of high school chemistry.'],
    'BIOL& 211': [80775, 'BIOL& 160 with a C (2.0) or better.'],
    'BIOL& 241': [80778, 'BIOL& 160 or BIOL& 211 with a C or better.'],
    'BIOL& 242': [80779, 'BIOL& 241 at Bellevue College with a C or better.'],
    'BIOL& 260': [80780, 'BIOL& 160 or BIOL& 211 with a C or better.'],
    'NUTR& 101': [82107, 'Complete BIOL& 160 or CHEM& 121, or take BIOL& 160 at the same time.'],
    'PSYC& 200': [82347, 'PSYC& 100.'],
    'PSYC& 100': [82338, 'No prerequisite listed.'],
    'HIST& 146': [81615, 'No prerequisite listed.'],
    'HIST& 147': [81616, 'No prerequisite listed.'],
    'HIST& 148': [81617, 'No prerequisite listed.'],
    'POLS& 202': [82297, 'No prerequisite listed.'],
    'SOC& 101': [82534, 'No prerequisite listed.'],
    'ART 105': [80721, 'No prerequisite listed.'],
    'DRMA& 101': [81209, 'No prerequisite listed. The course requires attending a performance.'],
    'MUSC& 105': [81935, 'No prerequisite listed.']
  };

  const preparationByCourse = {
    'CHEM& 161': ['CHEM& 140'],
    'CHEM& 261': ['CHEM& 162', 'CHEM& 163'],
    'BIOL& 241': ['BIOL& 160', 'BIOL& 211'],
    'BIOL& 260': ['BIOL& 160', 'BIOL& 211'],
    'NUTR& 101': ['BIOL& 160'],
    'PSYC& 200': ['PSYC& 100']
  };

  function enrollmentNote(code) {
    const [id, requirement] = bellevueEnrollmentPrerequisites[code];
    const url = bellevueCatalog + 'preview_course_nopop.php?catoid=16&coid=' + id;
    return '<p class="small muted">' + esc(requirement) + ' '
      + externalLink(code + ' catalog entry', url) + '</p>';
  }

  // Extend the existing UW table while retaining its saved course plan and credit counters.
  uwCourseOptions = function (requirement) {
    const [codes, note] = bellevueForUw[requirement];
    const options = codes.map(code => {
      const preparation = preparationByCourse[code];
      const sequence = preparation ? '<details class="small muted course-note"><summary>Entry requirements for earlier courses</summary>'
        + preparation.map(other => '<p class="course-note"><strong>' + esc(other) + '</strong></p>' + enrollmentNote(other)).join('')
        + '</details>' : '';
      return '<div class="course-note">' + bellevueCourseOptions([code], {transferLinks:true})
        + enrollmentNote(code) + sequence + '</div>';
    }).join('');
    return options + (note ? '<p class="small muted course-note">' + esc(note) + '</p>' : '');
  };

  if (view.page === 'uw-requirements') uwRequirementsPage();
}
