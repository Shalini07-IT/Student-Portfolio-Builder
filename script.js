/* ════════════════════════════════════════════════════
   PortfolioForge — script.js
   Full portfolio builder logic, no external deps
════════════════════════════════════════════════════ */

'use strict';

/* ── State ─────────────────────────────────────── */
const state = {
  personal: {
    firstName:'', lastName:'', headline:'', location:'',
    objective:'', resumeTitle:'', website:'', photoUrl:''
  },
  education:    [],   // {id,degree,school,year,grade,desc}
  techSkills:   [],   // {id,name,level}
  softSkills:   [],   // {id,name,level}
  projects:     [],   // {id,title,tech,desc,link}
  experience:   [],   // {id,title,org,period,desc}
  certs:        [],   // {id,name,org,year}
  extra:        [],   // {id,activity,org,period}
  achievements: [],   // {id,title,org,year,desc}
  contact: {
    email:'', phone:'', linkedin:'', github:'', twitter:'', portfolio:''
  },
  theme: { palette:'violet-cyan', font:'inter', layout:'classic', pattern:'none' }
};

let nextId = 1;
const uid = () => `id${nextId++}`;

/* ── DOM refs ─────────────────────────────────── */
const $ = id => document.getElementById(id);
const $q = sel => document.querySelector(sel);

/* ── Sidebar navigation ───────────────────────── */
const sectionTitles = {
  personal:'Personal Info', education:'Education', skills:'Skills',
  projects:'Projects', experience:'Experience', achievements:'Achievements',
  contact:'Contact & Social', theme:'Theme & Style'
};

function initNav() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const sec = btn.dataset.section;
      switchSection(sec);
      closeMobilePanel('sidebar');
    });
  });
}

function switchSection(sec) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.section === sec));
  document.querySelectorAll('.form-section').forEach(s => s.classList.toggle('active', s.id === `sec-${sec}`));
  $('sectionBreadcrumb').textContent = sectionTitles[sec] || sec;
}

/* ── Dark / Light mode ─────────────────────────── */
function initThemeToggle() {
  $('toggleDark').addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.dataset.theme === 'dark';
    html.dataset.theme = isDark ? 'light' : 'dark';
    localStorage.setItem('pf-theme', html.dataset.theme);
  });
  const saved = localStorage.getItem('pf-theme');
  if (saved) document.documentElement.dataset.theme = saved;
}

/* ── Mobile toggles ───────────────────────────── */
function initMobileToggles() {
  // Sidebar overlay
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', () => {
    closeMobilePanel('sidebar');
    closeMobilePanel('preview');
  });

  $('hamburger').addEventListener('click', () => {
    const open = $('sidebar').classList.toggle('open');
    overlay.classList.toggle('visible', open);
  });
  $('btnPreviewToggle').addEventListener('click', () => {
    const open = $('previewPanel').classList.toggle('open');
    overlay.classList.toggle('visible', open);
  });
  $('btnClosePreview').addEventListener('click', () => closeMobilePanel('preview'));
}

function closeMobilePanel(which) {
  if (which === 'sidebar') $('sidebar').classList.remove('open');
  if (which === 'preview') $('previewPanel').classList.remove('open');
  document.querySelector('.sidebar-overlay').classList.remove('visible');
}

/* ── Photo upload ─────────────────────────────── */
function initPhotoUpload() {
  const area = $('photoArea');
  const inp  = $('photoInput');
  const prev = $('photoPreview');
  const ph   = $('photoPlaceholder');
  const chg  = $('photoChangeBtn');

  area.addEventListener('click', () => inp.click());
  inp.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      state.personal.photoUrl = ev.target.result;
      prev.src = ev.target.result;
      prev.hidden = false;
      ph.hidden = true;
      chg.hidden = false;
      renderPreview();
    };
    reader.readAsDataURL(file);
  });
  chg.addEventListener('click', e => { e.stopPropagation(); inp.click(); });
}

/* ── Personal form bindings ───────────────────── */
function initPersonalBindings() {
  const fields = ['firstName','lastName','headline','location','objective','resumeTitle','website'];
  fields.forEach(f => {
    const el = $(f);
    if (!el) return;
    el.addEventListener('input', () => {
      state.personal[f] = el.value.trim();
      renderPreview();
    });
  });
}

/* ── Contact form bindings ─────────────────────── */
function initContactBindings() {
  const fields = ['email','phone','linkedin','github','twitter','portfolio'];
  fields.forEach(f => {
    const el = $(f);
    if (!el) return;
    el.addEventListener('input', () => {
      state.contact[f] = el.value.trim();
      renderPreview();
    });
  });
}

/* ══ DYNAMIC LIST HELPERS ═════════════════════════ */

function makeItemContainer(content) {
  const div = document.createElement('div');
  div.className = 'dyn-item';
  div.innerHTML = content;
  return div;
}

function floatingField(id, label, type = 'text', value = '') {
  return `<div class="field floating">
    <input type="${type}" id="${id}" placeholder=" " value="${esc(value)}"/>
    <label for="${id}">${label}</label>
  </div>`;
}

function floatingTextarea(id, label, value = '') {
  return `<div class="field floating">
    <textarea id="${id}" placeholder=" " rows="2">${esc(value)}</textarea>
    <label for="${id}">${label}</label>
  </div>`;
}

function deleteBtn(fn) {
  const btn = document.createElement('button');
  btn.className = 'item-btn delete';
  btn.title = 'Remove';
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/>
  </svg>`;
  btn.addEventListener('click', fn);
  return btn;
}

function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function bindInput(parent, id, obj, key, fn) {
  const el = parent.querySelector(`#${id}`);
  if (!el) return;
  el.addEventListener('input', () => { obj[key] = el.value; fn && fn(); });
}

/* ── Education ─────────────────────────────────── */
function addEducation(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, degree:'', school:'', year:'', grade:'', desc:'' };
    state.education.push(data);
  }
  const wrap = $('educationList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Education Entry</span>
      <div class="item-actions"></div>
    </div>
    <div class="field-row">
      ${floatingField(`edu-degree-${id}`,'Degree / Qualification','text', data.degree)}
      ${floatingField(`edu-school-${id}`,'Institution','text', data.school)}
    </div>
    <div class="field-row">
      ${floatingField(`edu-year-${id}`,'Year (e.g. 2020–2024)','text', data.year)}
      ${floatingField(`edu-grade-${id}`,'Grade / GPA / CGPA','text', data.grade)}
    </div>
    ${floatingTextarea(`edu-desc-${id}`,'Highlights / Thesis (optional)', data.desc)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('education', id); div.remove(); renderPreview(); })
  );
  ['degree','school','year','grade','desc'].forEach(k =>
    bindInput(div, `edu-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Skills ────────────────────────────────────── */
function addSkill(type, data = {}) {
  const listId = type === 'tech' ? 'techSkillsList' : 'softSkillsList';
  const arr    = type === 'tech' ? state.techSkills : state.softSkills;
  const id     = data.id || uid();
  if (!data.id) {
    data = { id, name:'', level: 70 };
    arr.push(data);
  }
  const wrap = $(listId);
  const div  = document.createElement('div');
  div.className = 'dyn-item skill-item';
  div.dataset.id = id;
  div.innerHTML = `
    <div class="skill-name-wrap field floating">
      <input type="text" id="skill-name-${id}" placeholder=" " value="${esc(data.name)}"/>
      <label for="skill-name-${id}">Skill name</label>
    </div>
    <div class="skill-level-wrap">
      <input type="range" id="skill-level-${id}" min="10" max="100" step="5" value="${data.level}"/>
      <div class="skill-level-label" id="skill-lvl-lbl-${id}">${data.level}%</div>
    </div>
  `;
  div.appendChild(deleteBtn(() => {
    const idx = arr.findIndex(x => x.id === id);
    if (idx > -1) arr.splice(idx, 1);
    div.remove(); renderPreview();
  }));

  div.querySelector(`#skill-name-${id}`).addEventListener('input', e => { data.name = e.target.value; renderPreview(); });
  const lvlEl  = div.querySelector(`#skill-level-${id}`);
  const lblEl  = div.querySelector(`#skill-lvl-lbl-${id}`);
  lvlEl.addEventListener('input', () => { data.level = +lvlEl.value; lblEl.textContent = lvlEl.value + '%'; renderPreview(); });

  wrap.appendChild(div);
}

/* ── Projects ──────────────────────────────────── */
function addProject(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, title:'', tech:'', desc:'', link:'' };
    state.projects.push(data);
  }
  const wrap = $('projectsList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Project</span>
      <div class="item-actions"></div>
    </div>
    ${floatingField(`proj-title-${id}`,'Project Title','text', data.title)}
    ${floatingField(`proj-tech-${id}`,'Tech Stack (comma-separated)','text', data.tech)}
    ${floatingTextarea(`proj-desc-${id}`,'Description', data.desc)}
    ${floatingField(`proj-link-${id}`,'Live / Repo URL','url', data.link)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('projects', id); div.remove(); renderPreview(); })
  );
  ['title','tech','desc','link'].forEach(k =>
    bindInput(div, `proj-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Experience ─────────────────────────────────── */
function addExperience(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, title:'', org:'', period:'', desc:'' };
    state.experience.push(data);
  }
  const wrap = $('experienceList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Experience Entry</span>
      <div class="item-actions"></div>
    </div>
    <div class="field-row">
      ${floatingField(`exp-title-${id}`,'Role / Position','text', data.title)}
      ${floatingField(`exp-org-${id}`,'Organisation','text', data.org)}
    </div>
    ${floatingField(`exp-period-${id}`,'Period (e.g. Jun 2023 – Aug 2023)','text', data.period)}
    ${floatingTextarea(`exp-desc-${id}`,'Responsibilities & Accomplishments', data.desc)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('experience', id); div.remove(); renderPreview(); })
  );
  ['title','org','period','desc'].forEach(k =>
    bindInput(div, `exp-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Certifications ─────────────────────────────── */
function addCert(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, name:'', org:'', year:'' };
    state.certs.push(data);
  }
  const wrap = $('certsList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Certification</span>
      <div class="item-actions"></div>
    </div>
    <div class="field-row">
      ${floatingField(`cert-name-${id}`,'Certification Name','text', data.name)}
      ${floatingField(`cert-org-${id}`,'Issuing Organisation','text', data.org)}
    </div>
    ${floatingField(`cert-year-${id}`,'Year','text', data.year)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('certs', id); div.remove(); renderPreview(); })
  );
  ['name','org','year'].forEach(k =>
    bindInput(div, `cert-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Extracurricular ─────────────────────────────── */
function addExtra(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, activity:'', org:'', period:'' };
    state.extra.push(data);
  }
  const wrap = $('extraList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Activity</span>
      <div class="item-actions"></div>
    </div>
    <div class="field-row">
      ${floatingField(`extra-activity-${id}`,'Activity / Role','text', data.activity)}
      ${floatingField(`extra-org-${id}`,'Organisation / Club','text', data.org)}
    </div>
    ${floatingField(`extra-period-${id}`,'Period','text', data.period)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('extra', id); div.remove(); renderPreview(); })
  );
  ['activity','org','period'].forEach(k =>
    bindInput(div, `extra-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Achievements ───────────────────────────────── */
function addAchievement(data = {}) {
  const id = data.id || uid();
  if (!data.id) {
    data = { id, title:'', org:'', year:'', desc:'' };
    state.achievements.push(data);
  }
  const wrap = $('achievementsList');
  const div  = makeItemContainer(`
    <div class="dyn-item-header">
      <span class="dyn-item-title">Achievement</span>
      <div class="item-actions"></div>
    </div>
    <div class="field-row">
      ${floatingField(`ach-title-${id}`,'Award / Achievement Title','text', data.title)}
      ${floatingField(`ach-org-${id}`,'Awarding Body','text', data.org)}
    </div>
    ${floatingField(`ach-year-${id}`,'Year','text', data.year)}
    ${floatingTextarea(`ach-desc-${id}`,'Description (optional)', data.desc)}
  `);
  div.dataset.id = id;
  div.querySelector('.item-actions').appendChild(
    deleteBtn(() => { removeItem('achievements', id); div.remove(); renderPreview(); })
  );
  ['title','org','year','desc'].forEach(k =>
    bindInput(div, `ach-${k}-${id}`, data, k, renderPreview)
  );
  wrap.appendChild(div);
}

/* ── Generic remove from array ──────────────────── */
function removeItem(key, id) {
  const arr = state[key];
  const idx = arr.findIndex(x => x.id === id);
  if (idx > -1) arr.splice(idx, 1);
}

/* ── Button wires ───────────────────────────────── */
function initButtonWires() {
  $('addEducation').addEventListener('click', () => addEducation());
  $('addTechSkill').addEventListener('click', () => addSkill('tech'));
  $('addSoftSkill').addEventListener('click', () => addSkill('soft'));
  $('addProject').addEventListener('click', () => addProject());
  $('addExperience').addEventListener('click', () => addExperience());
  $('addCert').addEventListener('click', () => addCert());
  $('addExtra').addEventListener('click', () => addExtra());
  $('addAchievement').addEventListener('click', () => addAchievement());

  $('btnSave').addEventListener('click', () => {
    try {
      localStorage.setItem('pf-data', JSON.stringify(state));
      toast('Portfolio saved!', 'success');
    } catch(e) { toast('Save failed', 'error'); }
  });

  $('btnClearAll').addEventListener('click', () => {
    if (!confirm('Clear all data? This cannot be undone.')) return;
    localStorage.removeItem('pf-data');
    location.reload();
  });

  $('btnPrint').addEventListener('click', printPortfolio);
  $('btnFullPreview').addEventListener('click', openFullPreview);
  $('btnCloseFPM').addEventListener('click', closeFullPreview);
  $('fullPreviewModal').addEventListener('click', e => { if (e.target === $('fullPreviewModal')) closeFullPreview(); });
}

/* ── Theme selectors ──────────────────────────────── */
function initThemeSelectors() {
  // Palettes
  document.querySelectorAll('.palette-swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.palette-swatch').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme.palette = btn.dataset.palette;
      applyTheme();
      renderPreview();
    });
  });
  // Fonts
  document.querySelectorAll('.font-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.font-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme.font = btn.dataset.font;
      renderPreview();
    });
  });
  // Layouts
  document.querySelectorAll('.layout-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.layout-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme.layout = btn.dataset.layout;
      renderPreview();
    });
  });
  // Patterns
  document.querySelectorAll('.pattern-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pattern-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme.pattern = btn.dataset.pattern;
      renderPreview();
    });
  });
}

function applyTheme() {
  const palettes = {
    'violet-cyan':  ['#7c3aed','#06b6d4'],
    'rose-orange':  ['#e11d48','#ea580c'],
    'emerald-teal': ['#059669','#0891b2'],
    'amber-red':    ['#d97706','#dc2626'],
    'indigo-pink':  ['#4f46e5','#db2777'],
    'slate-blue':   ['#475569','#2563eb'],
  };
  const p = palettes[state.theme.palette] || palettes['violet-cyan'];
  document.documentElement.style.setProperty('--accent-1', p[0]);
  document.documentElement.style.setProperty('--accent-2', p[1]);
  document.documentElement.style.setProperty('--accent-grad', `linear-gradient(135deg, ${p[0]}, ${p[1]})`);
}

/* ── Portfolio Preview Renderer ─────────────────── */
function renderPreview() {
  const html = buildPortfolioHTML();
  $('portfolioOutput').innerHTML = html;
  animateSkillBars($('portfolioOutput'));
}

function buildPortfolioHTML() {
  const p = state.personal;
  const t = state.theme;

  const fontMap = {
    inter:    "'Inter', system-ui, sans-serif",
    playfair: "'Playfair Display', Georgia, serif",
    mono:     "'Courier New', monospace"
  };
  const pFont = fontMap[t.font] || fontMap.inter;

  const extraClasses = [
    t.layout !== 'classic' ? `layout-${t.layout}` : '',
    t.pattern !== 'none'   ? `pattern-${t.pattern}` : ''
  ].filter(Boolean).join(' ');

  const isEmpty = !p.firstName && !p.lastName && !p.objective &&
    state.education.length === 0 && state.techSkills.length === 0 && state.projects.length === 0;

  if (isEmpty) return `
    <div class="pf-empty">
      <div class="pf-empty-icon">🎨</div>
      <div class="pf-empty-text">Start filling in your details<br>and your portfolio will appear here.</div>
    </div>`;

  let html = `<div class="portfolio-output ${extraClasses}" style="--pfont:${pFont}">`;

  /* — Hero — */
  html += `<div class="pf-hero"><div class="pf-hero-inner">`;
  if (p.photoUrl) {
    html += `<img class="pf-avatar" src="${p.photoUrl}" alt="Profile photo"/>`;
  } else {
    html += `<div class="pf-avatar pf-avatar-placeholder">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    </div>`;
  }
  html += `<div>`;
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(' ');
  html += fullName
    ? `<div class="pf-name">${esc(fullName)}</div>`
    : `<div class="pf-empty-name">Your Name Here</div>`;
  if (p.headline) html += `<div class="pf-headline">${esc(p.headline)}</div>`;
  if (p.location) html += `<div class="pf-location">📍 ${esc(p.location)}</div>`;
  html += `</div></div></div>`;

  /* — Objective — */
  if (p.objective) {
    html += `<div class="pf-section">
      <div class="pf-sec-title">Career Objective</div>
      <p class="pf-objective">${esc(p.objective)}</p>
    </div>`;
  }

  /* — Education — */
  if (state.education.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Education</div>`;
    state.education.forEach(e => {
      html += `<div class="pf-edu-item">
        <div class="pf-edu-degree">${esc(e.degree) || '<em style="opacity:.5">Degree</em>'}</div>
        <div class="pf-edu-school">${esc(e.school) || ''}</div>
        <div class="pf-edu-meta">${[e.year, e.grade].filter(Boolean).map(esc).join(' · ')}</div>
        ${e.desc ? `<p class="pf-body" style="margin-top:4px">${esc(e.desc)}</p>` : ''}
      </div>`;
    });
    html += `</div>`;
  }

  /* — Tech Skills — */
  if (state.techSkills.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Technical Skills</div>`;
    state.techSkills.forEach(s => {
      html += `<div class="pf-skill">
        <div class="pf-skill-row">
          <span class="pf-skill-name">${esc(s.name) || 'Skill'}</span>
          <span class="pf-skill-pct">${s.level}%</span>
        </div>
        <div class="pf-skill-bar">
          <div class="pf-skill-fill" data-target="${s.level}" style="width:0%"></div>
        </div>
      </div>`;
    });
    html += `</div>`;
  }

  /* — Soft Skills — */
  if (state.softSkills.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Soft Skills</div>
      <div class="pf-tags">`;
    state.softSkills.forEach(s => {
      if (s.name) html += `<span class="pf-tag">${esc(s.name)}</span>`;
    });
    html += `</div></div>`;
  }

  /* — Projects — */
  if (state.projects.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Projects</div>`;
    state.projects.forEach(proj => {
      html += `<div class="pf-project">
        <div class="pf-proj-title">${esc(proj.title) || 'Project Title'}</div>
        ${proj.tech ? `<div class="pf-proj-tech">⚡ ${esc(proj.tech)}</div>` : ''}
        ${proj.desc ? `<p class="pf-proj-desc">${esc(proj.desc)}</p>` : ''}
        ${proj.link ? `<a href="${esc(proj.link)}" style="font-size:.73rem;color:var(--accent-2);display:inline-block;margin-top:6px;" target="_blank">🔗 View Project</a>` : ''}
      </div>`;
    });
    html += `</div>`;
  }

  /* — Experience — */
  if (state.experience.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Experience</div>
      <div class="pf-timeline">`;
    state.experience.forEach(e => {
      html += `<div class="pf-tl-item">
        <div class="pf-tl-dot"></div>
        <div class="pf-tl-title">${esc(e.title) || 'Role'}</div>
        <div class="pf-tl-org">${esc(e.org) || ''}</div>
        <div class="pf-tl-date">${esc(e.period) || ''}</div>
        ${e.desc ? `<p class="pf-tl-desc">${esc(e.desc)}</p>` : ''}
      </div>`;
    });
    html += `</div></div>`;
  }

  /* — Certifications — */
  if (state.certs.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Certifications</div>
      <div class="pf-timeline">`;
    state.certs.forEach(c => {
      html += `<div class="pf-tl-item">
        <div class="pf-tl-dot"></div>
        <div class="pf-tl-title">${esc(c.name) || 'Certification'}</div>
        <div class="pf-tl-org">${esc(c.org) || ''}</div>
        <div class="pf-tl-date">${esc(c.year) || ''}</div>
      </div>`;
    });
    html += `</div></div>`;
  }

  /* — Extracurricular — */
  if (state.extra.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Extracurricular</div>
      <div class="pf-timeline">`;
    state.extra.forEach(x => {
      html += `<div class="pf-tl-item">
        <div class="pf-tl-dot"></div>
        <div class="pf-tl-title">${esc(x.activity) || 'Activity'}</div>
        <div class="pf-tl-org">${esc(x.org) || ''}</div>
        <div class="pf-tl-date">${esc(x.period) || ''}</div>
      </div>`;
    });
    html += `</div></div>`;
  }

  /* — Achievements — */
  if (state.achievements.length) {
    html += `<div class="pf-section"><div class="pf-sec-title">Achievements</div>
      <div class="pf-timeline">`;
    state.achievements.forEach(a => {
      html += `<div class="pf-tl-item">
        <div class="pf-tl-dot"></div>
        <div class="pf-tl-title">${esc(a.title) || 'Achievement'}</div>
        <div class="pf-tl-org">${esc(a.org) || ''}</div>
        <div class="pf-tl-date">${esc(a.year) || ''}</div>
        ${a.desc ? `<p class="pf-tl-desc">${esc(a.desc)}</p>` : ''}
      </div>`;
    });
    html += `</div></div>`;
  }

  /* — Contact — */
  const c = state.contact;
  const hasContact = Object.values(c).some(Boolean);
  if (hasContact) {
    html += `<div class="pf-section"><div class="pf-sec-title">Contact</div>
      <div class="pf-contact">`;
    if (c.email)     html += contactRow('M', c.email, `mailto:${c.email}`, 'Email');
    if (c.phone)     html += contactRow('P', c.phone, `tel:${c.phone}`, 'Phone');
    if (c.linkedin)  html += contactRow('in', c.linkedin, c.linkedin, 'LinkedIn');
    if (c.github)    html += contactRow('G', c.github, c.github, 'GitHub');
    if (c.twitter)   html += contactRow('X', c.twitter, c.twitter, 'Twitter / X');
    if (c.portfolio) html += contactRow('🔗', c.portfolio, c.portfolio, 'Portfolio');
    html += `</div></div>`;
  }

  html += `</div>`;
  return html;
}

function contactRow(icon, text, href, label) {
  return `<div class="pf-contact-row">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      ${icon === 'M'  ? '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>' : ''}
      ${icon === 'P'  ? '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 12c-.64-2.36-.64-4.84 0-7.2a2 2 0 0 1 2-1.8h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L9.91 10a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>' : ''}
      ${icon === 'in' ? '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>' : ''}
      ${icon === 'G'  ? '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>' : ''}
      ${icon === 'X'  ? '<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>' : ''}
      ${icon === '🔗' ? '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>' : ''}
    </svg>
    <a href="${esc(href)}" target="_blank">${esc(text)}</a>
  </div>`;
}

/* ── Animate skill bars ─────────────────────────── */
function animateSkillBars(container) {
  const fills = container.querySelectorAll('.pf-skill-fill');
  fills.forEach(fill => {
    const target = fill.dataset.target || 0;
    requestAnimationFrame(() => {
      setTimeout(() => { fill.style.width = target + '%'; }, 60);
    });
  });
}

/* ── Full preview modal ─────────────────────────── */
function openFullPreview() {
  const modal = $('fullPreviewModal');
  const out   = $('portfolioOutputFull');
  out.innerHTML = $('portfolioOutput').innerHTML;
  animateSkillBars(out);
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeFullPreview() {
  $('fullPreviewModal').hidden = true;
  document.body.style.overflow = '';
}

/* ── Print ──────────────────────────────────────── */
function printPortfolio() {
  const printArea = $('printArea');
  printArea.innerHTML = buildPortfolioHTML();
  // Briefly expose skill bars at full width for print
  printArea.querySelectorAll('.pf-skill-fill').forEach(f => {
    f.style.width = (f.dataset.target || 0) + '%';
  });
  window.print();
  toast('Opening print dialog…', 'success');
}

/* ── Toast ──────────────────────────────────────── */
function toast(msg, type = 'success') {
  const cont = $('toastContainer');
  const div  = document.createElement('div');
  div.className = `toast ${type}`;
  const icon = type === 'success'
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  div.innerHTML = icon + `<span>${msg}</span>`;
  cont.appendChild(div);
  setTimeout(() => {
    div.style.animation = 'toastOut .3s ease forwards';
    setTimeout(() => div.remove(), 310);
  }, 2800);
}

/* ── Persist & load ─────────────────────────────── */
function saveToLocal() {
  try { localStorage.setItem('pf-data', JSON.stringify(state)); } catch(_) {}
}

function loadFromLocal() {
  try {
    const raw = localStorage.getItem('pf-data');
    if (!raw) return;
    const saved = JSON.parse(raw);

    // Personal
    Object.assign(state.personal, saved.personal || {});
    // Contact
    Object.assign(state.contact, saved.contact || {});
    // Theme
    Object.assign(state.theme, saved.theme || {});

    // Arrays
    (saved.education    || []).forEach(x => { state.education.push(x);    addEducation(x); });
    (saved.techSkills   || []).forEach(x => { state.techSkills.push(x);   addSkill('tech', x); });
    (saved.softSkills   || []).forEach(x => { state.softSkills.push(x);   addSkill('soft', x); });
    (saved.projects     || []).forEach(x => { state.projects.push(x);     addProject(x); });
    (saved.experience   || []).forEach(x => { state.experience.push(x);   addExperience(x); });
    (saved.certs        || []).forEach(x => { state.certs.push(x);        addCert(x); });
    (saved.extra        || []).forEach(x => { state.extra.push(x);        addExtra(x); });
    (saved.achievements || []).forEach(x => { state.achievements.push(x); addAchievement(x); });

    // Restore personal inputs
    const p = state.personal;
    ['firstName','lastName','headline','location','objective','resumeTitle','website'].forEach(k => {
      const el = $(k);
      if (el && p[k]) el.value = p[k];
    });
    if (p.photoUrl) {
      $('photoPreview').src = p.photoUrl;
      $('photoPreview').hidden = false;
      $('photoPlaceholder').hidden = true;
      $('photoChangeBtn').hidden = false;
    }
    // Contact
    Object.keys(state.contact).forEach(k => {
      const el = $(k);
      if (el && state.contact[k]) el.value = state.contact[k];
    });
    // Theme selectors
    applyThemeSelectors();

  } catch(e) { console.warn('Load failed', e); }
}

function applyThemeSelectors() {
  const t = state.theme;
  document.querySelectorAll('.palette-swatch').forEach(b => b.classList.toggle('active', b.dataset.palette === t.palette));
  document.querySelectorAll('.font-chip').forEach(b => b.classList.toggle('active', b.dataset.font === t.font));
  document.querySelectorAll('.layout-chip').forEach(b => b.classList.toggle('active', b.dataset.layout === t.layout));
  document.querySelectorAll('.pattern-chip').forEach(b => b.classList.toggle('active', b.dataset.pattern === t.pattern));
}

/* ── Auto-save on any state change ─────────────── */
let autoSaveTimer;
function scheduleAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(saveToLocal, 1200);
}

/* Proxy renderPreview to also auto-save */
const _renderPreview = renderPreview;
window.renderPreview = function() {
  _renderPreview();
  scheduleAutoSave();
};

/* ── Ripple effect ──────────────────────────────── */
function initRipple() {
  document.querySelectorAll('.ripple').forEach(el => {
    el.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;border-radius:50%;background:rgba(255,255,255,.25);
        width:0;height:0;top:${y}px;left:${x}px;transform:translate(-50%,-50%);
        animation:rippleAnim .55s ease-out forwards;pointer-events:none`;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(span);
      span.addEventListener('animationend', () => span.remove());
    });
  });
  // Inject ripple keyframes
  const style = document.createElement('style');
  style.textContent = `@keyframes rippleAnim {
    to { width:200px;height:200px;opacity:0; }
  }`;
  document.head.appendChild(style);
}

/* ── Keyboard shortcuts ─────────────────────────── */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      $('btnSave').click();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
      e.preventDefault();
      printPortfolio();
    }
    if (e.key === 'Escape') closeFullPreview();
  });
}

/* ── Typing animation for preview heading ───────── */
function initTypingEffect() {
  // Subtle — only runs on first render hint in hero of preview
  // Triggered by first non-empty name typed
  let typed = false;
  const observer = new MutationObserver(() => {
    const nameEl = $('portfolioOutput').querySelector('.pf-name');
    if (!nameEl || typed) return;
    typed = true;
    const text = nameEl.textContent;
    nameEl.textContent = '';
    nameEl.style.borderRight = '2px solid #fff';
    let i = 0;
    const iv = setInterval(() => {
      nameEl.textContent += text[i++];
      if (i >= text.length) {
        clearInterval(iv);
        setTimeout(() => { nameEl.style.borderRight = 'none'; }, 600);
      }
    }, 55);
  });
  observer.observe($('portfolioOutput'), { childList: true });
}

/* ── Intersection Observer for preview sections ─── */
function initScrollReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        animateSkillBars(e.target);
      }
    });
  }, { threshold: 0.1 });

  const mutObs = new MutationObserver(() => {
    $('portfolioOutput').querySelectorAll('.pf-section').forEach(sec => {
      if (!sec.dataset.observed) {
        sec.dataset.observed = '1';
        sec.style.cssText = 'opacity:0;transform:translateY(16px);transition:opacity .5s ease,transform .5s ease';
        io.observe(sec);
      }
    });
  });
  mutObs.observe($('portfolioOutput'), { childList: true, subtree: true });
}

/* ── Init ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initThemeToggle();
  initMobileToggles();
  initPhotoUpload();
  initPersonalBindings();
  initContactBindings();
  initButtonWires();
  initThemeSelectors();
  initRipple();
  initKeyboard();
  initTypingEffect();
  initScrollReveal();
  applyTheme();

  // Load persisted data
  loadFromLocal();

  // Initial render
  renderPreview();

  // Seed a demo entry if completely blank
  const raw = localStorage.getItem('pf-data');
  if (!raw) {
    // No-op — leave blank so first-time users see the empty state prompt
  }

  toast('Welcome to PortfolioForge! Start filling in your details.', 'success');
});
