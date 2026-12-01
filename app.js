(() => {
  const STORAGE_KEY = 'sat-math-practice-v1';
  const $ = id => document.getElementById(id);
  const E = {
    pdfFile:$('pdfFile'), domain:$('domainFilter'), mode:$('modeFilter'), search:$('skillSearch'),
    number:$('questionNumber'), domainTag:$('domainTag'), difficulty:$('difficultyTag'), skill:$('skillText'),
    id:$('questionId'), page:$('sourcePage'), canvas:$('questionCanvas'), placeholder:$('pdfPlaceholder'),
    renderStatus:$('renderStatus'), mcq:$('mcqArea'), spr:$('sprArea'), sprInput:$('sprInput'), answerType:$('answerType'),
    submit:$('submitBtn'), clear:$('clearBtn'), feedback:$('answerFeedback'), solution:$('solutionPanel'),
    solutionTitle:$('solutionTitle'), solutionBody:$('solutionBody'), solutionStatus:$('solutionStatus'),
    copyPrompt:$('copyPromptBtn'), bookmark:$('bookmarkBtn'), random:$('randomBtn'), prev:$('prevBtn'),
    studyTrack:$('studyTrack'), sprintPanel:$('sprintPanel'), sprintSummary:$('sprintSummary'),
    sprintSideNote:$('sprintSideNote'), sprintDayTabs:$('sprintDayTabs'), sprintAudit:$('sprintAudit'), sprintTraps:$('sprintTraps'),
    sprintPatterns:$('sprintPatterns'), sprintLegend:$('sprintLegend'), sprintRepresentationNote:$('sprintRepresentationNote'),
    sprintCoverage:$('sprintCoverage'), microPattern:$('microPatternText'),
    sprintDayGuide:$('sprintDayGuide'),
    next:$('nextBtn'), prevBottom:$('prevBottomBtn'), nextBottom:$('nextBottomBtn'), filtered:$('filteredCount'),
    sideAttempted:$('sideAttempted'), sideProgress:$('sideProgress'), sideAccuracy:$('sideAccuracy'),
    sideBookmarked:$('sideBookmarked'), metricTotal:$('metricTotal'), metricAttempted:$('metricAttempted'),
    metricRemaining:$('metricRemaining'), metricCorrect:$('metricCorrect'), metricAccuracy:$('metricAccuracy'),
    pdfDot:$('pdfStatusDot'), pdfTitle:$('pdfStatusTitle'), pdfText:$('pdfStatusText'), reset:$('resetProgress')
  };

  let bank = [], guides = {}, studyPlan = null, planById = new Map(), questionAuditById = new Map(), coverageByKey = new Map();
  let selectedTrack = 'curated', selectedDay = 'all';
  let pdfDoc = null, currentIndex = 0, selected = null, checked = false;
  let visible = [], renderToken = 0;
  let state = readState();

  function readState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { attempts:s.attempts || {}, bookmarks:s.bookmarks || [], selectedIndex:s.selectedIndex || 0, masteredPatterns:s.masteredPatterns || [] };
    } catch (_) { return { attempts:{}, bookmarks:[], selectedIndex:0, masteredPatterns:[] }; }
  }
  function saveState() {
    state.selectedIndex = currentIndex;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateStats();
    renderStudyPlan();
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function toast(message) {
    const n = document.createElement('div'); n.className = 'toast'; n.textContent = message;
    document.body.appendChild(n); setTimeout(() => n.remove(), 1800);
  }
  async function copyText(value) {
    try { await navigator.clipboard.writeText(value); toast('Copied to clipboard'); }
    catch (_) {
      const t = document.createElement('textarea'); t.value = value; document.body.appendChild(t);
      t.select(); document.execCommand('copy'); t.remove(); toast('Copied to clipboard');
    }
  }

  async function parseGzipJson(response) {
    if (!response.ok) throw new Error('Unable to load compressed study plan.');
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser does not support gzip decompression.');
    const compressed = await response.arrayBuffer();
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).json();
  }

  async function init() {
    try {
      const pair = await Promise.all([
        fetch('data/questions.json'),
        fetch('data/desmos-solutions.json'),
        fetch('data/sprint-core.json.gz'),
        fetch('data/sprint-patterns.json.gz'),
        fetch('data/sprint-audit.json.gz')
      ]);
      if (!pair[0].ok) throw new Error('data/questions.json tidak ditemukan. Jalankan scripts/build_bank.py.');
      const manifest = await pair[0].json();
      bank = manifest.questions || [];
      if (pair[1].ok) guides = await pair[1].json();
      if (pair[2].ok && pair[3].ok && pair[4].ok) {
        const parts = await Promise.all([parseGzipJson(pair[2]),parseGzipJson(pair[3]),parseGzipJson(pair[4])]);
        studyPlan = Object.assign({},parts[0],parts[1],parts[2]);
        studyPlan.days.forEach(day => day.ids.forEach((id,index) => {
          planById.set(id,{day:day.day,order:index+1,total:day.total});
        }));
        questionAuditById = new Map((studyPlan.questionAudit || []).map(item => [item.id,item]));
        coverageByKey = new Map((studyPlan.patternCoverage || []).map(item => [item.patternKey,item]));
      } else {
        selectedTrack = 'all';
        E.sprintPanel.hidden = true;
        E.studyTrack.disabled = true;
      }
      E.metricTotal.textContent = bank.length;
      renderStudyPlan();
      populateDomains(); buildVisible();
      currentIndex = Math.min(Number(state.selectedIndex || 0), Math.max(0, bank.length - 1));
      if (!bank.length) throw new Error('Bank soal kosong.');
      renderQuestion(); updateStats();
      if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      else setPdfStatus(false, 'PDF.js unavailable', 'Check the internet connection and reload.');
    } catch (error) {
      console.error(error);
      E.placeholder.innerHTML = '<div class="placeholder-icon">!</div><strong>Bank data belum siap</strong><p>' + esc(error.message) + '</p><p>Pastikan data/questions.json tersedia dan jalankan localhost dari folder proyek.</p>';
    }
  }
  function populateDomains() {
    Array.from(new Set(bank.map(q => q.domain).filter(Boolean))).sort().forEach(domain => {
      const option = document.createElement('option'); option.value = domain; option.textContent = domain; E.domain.appendChild(option);
    });
  }
  function buildVisible() {
    const domain = E.domain.value, mode = E.mode.value, query = E.search.value.trim().toLowerCase();
    let items = bank.map((q,i) => ({q:q,i:i}));
    if (selectedTrack === 'curated' && studyPlan) {
      items = items.filter(item => planById.has(item.q.id));
      if (selectedDay !== 'all') items = items.filter(item => planById.get(item.q.id).day === Number(selectedDay));
      items.sort((a,b) => {
        const pa = planById.get(a.q.id), pb = planById.get(b.q.id);
        return pa.day - pb.day || pa.order - pb.order;
      });
    } else if (selectedTrack === 'reserve' && studyPlan) {
      items = items.filter(item => !planById.has(item.q.id));
    }
    items = items.filter(item => {
      const q = item.q, attempt = state.attempts[q.id];
      if (domain !== 'all' && q.domain !== domain) return false;
      if (mode === 'unanswered' && attempt) return false;
      if (mode === 'incorrect' && (!attempt || attempt.correct)) return false;
      if (mode === 'bookmarked' && state.bookmarks.indexOf(q.id) < 0) return false;
      if (query && (q.id + ' ' + q.skill + ' ' + q.domain + ' ' + q.number).toLowerCase().indexOf(query) < 0) return false;
      return true;
    });
    visible = items.map(item => item.i);
    let label = 'Showing ' + visible.length + ' question' + (visible.length === 1 ? '' : 's');
    if (selectedTrack === 'curated' && selectedDay !== 'all') label += ' · Day ' + selectedDay;
    else if (selectedTrack === 'curated') label += ' · 3-day pattern sprint';
    else if (selectedTrack === 'reserve') label += ' · reserve set';
    E.filtered.textContent = label;
    if (visible.length && visible.indexOf(currentIndex) < 0) currentIndex = visible[0];
  }
  function normalizeSkill(value) {
    return String(value || '').replace('propor tional','proportional').split(' ').filter(Boolean).join(' ').toLowerCase();
  }

  function renderStudyPlan() {
    if (!studyPlan || !E.sprintDayTabs) return;
    E.sprintPanel.hidden = false;
    E.studyTrack.value = selectedTrack;
    const groups = studyPlan.patternGroups || [];
    const mastered = new Set(state.masteredPatterns || []);
    E.sprintSummary.textContent = studyPlan.selectedCount + ' selected questions · ' +
      studyPlan.coveredPatternFamilyCount + '/' + studyPlan.sourcePatternFamilyCount + ' source pattern families represented · ' + studyPlan.reserveCount + ' reserve';
    E.sprintSideNote.textContent = selectedTrack === 'curated'
      ? '40 questions/day · selection follows the source PDF distribution, not official SAT domain weights'
      : (selectedTrack === 'reserve' ? '490 unselected questions for unseen transfer checks' : 'Browse all 610 questions from the source PDF');
    if (E.sprintLegend) E.sprintLegend.innerHTML = '<span>' + studyPlan.typeSummary.MCQ.selected + ' multiple choice</span><span>' + studyPlan.typeSummary.SPR.selected + ' grid-in</span>';
    E.sprintDayTabs.innerHTML = '';
    E.sprintDayTabs.hidden = selectedTrack !== 'curated';
    E.sprintAudit.innerHTML = '';
    const audit = studyPlan.patternAudit || {};
    const repAudit = studyPlan.representationAudit || {};
    const contextAudit = repAudit.contextDistribution || {};
    const primaryAudit = repAudit.primaryRepresentationDistribution || {};
    const visualCount = repAudit.visualRepresentationCount || 0;
    const auditItems = [
      [studyPlan.selectedCount + '/' + studyPlan.sourceQuestions,'selected questions'],
      [(audit.coveredPatternFamilies || studyPlan.coveredPatternFamilyCount) + '/' + studyPlan.sourcePatternFamilyCount,'source pattern families covered'],
      [(studyPlan.skillSummary || []).length + '/19','source skills represented'],
      [studyPlan.typeSummary.MCQ.selected + ' / ' + studyPlan.typeSummary.SPR.selected,'MCQ / SPR · source format mix'],
      [visualCount + '/120','visual prompts · graphs, tables, diagrams'],
      [(contextAudit.contextual || 0) + ' / ' + (contextAudit.abstract || 0),'contextual / abstract · selected 120 only']
    ];
    if (E.sprintRepresentationNote) {
      E.sprintRepresentationNote.textContent =
        'Primary representation across the selected set: ' +
        (primaryAudit.contextual_text || 0) + ' contextual text/formula · ' +
        (primaryAudit.abstract_symbolic || 0) + ' abstract symbolic/geometric text · ' +
        (primaryAudit.graph || 0) + ' graphs · ' +
        (primaryAudit.table || 0) + ' tables · ' +
        (primaryAudit.geometry_diagram || 0) + ' geometry diagrams. ' +
        'Context is a separate rule-assisted label and describes only the 120 selected questions. The 89 family labels are custom groupings derived from prompts/rationales, not official College Board taxonomy. Every source question in this bank is marked Hard, so the bank does not represent the official SAT difficulty mix. Domain selection follows the PDF: Algebra 147/610, Advanced Math 198/610, PSDA 113/610, Geometry 152/610.';
    }
    auditItems.forEach(([value,label]) => {
      const card = document.createElement('div'); card.className = 'sprint-audit-item';
      const strong = document.createElement('strong'); strong.textContent = value;
      const span = document.createElement('span'); span.textContent = label;
      card.appendChild(strong); card.appendChild(span); E.sprintAudit.appendChild(card);
    });

    if (E.sprintCoverage) {
      const rows = (studyPlan.patternCoverage || []).map(item => {
        const parts = String(item.patternKey || '').split('::');
        const familyName = (parts[1] || parts[0] || '').replace(/_/g,' ');
        const skillName = parts[0] || '';
        const firstId = (item.selectedIds || [])[0];
        return '<tr><td><strong>' + esc(familyName) + '</strong><small>' + esc(skillName) + '</small></td>' +
          '<td>' + item.sourceCount + '</td><td>' + item.selectedCount + '</td><td>' + item.reserveCount + '</td>' +
          '<td>' + esc((item.selectedIds || []).join(', ')) + '</td>' +
          '<td>' + (firstId ? '<button type="button" class="coverage-open-btn" data-open-id="' + esc(firstId) + '">Open</button>' : '—') + '</td></tr>';
      }).join('');
      E.sprintCoverage.innerHTML = '<div class="sprint-coverage-scroll"><table class="sprint-coverage-table"><thead><tr><th>Pattern family</th><th>Source</th><th>Picked</th><th>Reserve</th><th>Selected IDs</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      E.sprintCoverage.querySelectorAll('[data-open-id]').forEach(button => button.addEventListener('click', () => {
        const id = button.dataset.openId;
        const index = bank.findIndex(item => item.id === id);
        if (index < 0) { toast('Question is not loaded in the local bank.'); return; }
        selectedTrack = 'curated'; selectedDay = 'all';
        E.studyTrack.value = 'curated'; E.domain.value = 'all'; E.mode.value = 'all'; E.search.value = '';
        buildVisible(); currentIndex = index; renderQuestion(); updateStats();
      }));
    }

    if (E.sprintPatterns) {
      E.sprintPatterns.innerHTML = '';
      groups.forEach(group => {
        const card = document.createElement('article');
        card.className = 'sprint-pattern-card' + (mastered.has(group.id) ? ' mastered' : '');
        const domain = document.createElement('div');
        domain.className = 'sprint-pattern-domain';
        domain.textContent = group.domain;
        const heading = document.createElement('h3');
        heading.textContent = group.skill;
        const tags = document.createElement('div');
        tags.className = 'sprint-pattern-tags';
        (group.patterns || []).forEach(pattern => {
          const tag = document.createElement('span');
          tag.textContent = pattern;
          tags.appendChild(tag);
        });
        const materialsTitle = document.createElement('strong');
        materialsTitle.className = 'sprint-pattern-label';
        materialsTitle.textContent = 'Materi inti';
        const materials = document.createElement('p');
        materials.className = 'sprint-pattern-materials';
        materials.textContent = (group.materials || []).join(' · ');
        const principleTitle = document.createElement('strong');
        principleTitle.className = 'sprint-pattern-label';
        principleTitle.textContent = 'Invarian yang harus dipahami';
        const principle = document.createElement('p');
        principle.className = 'sprint-pattern-principle';
        principle.textContent = group.principle || '';
        const transferTitle = document.createElement('strong');
        transferTitle.className = 'sprint-pattern-label';
        transferTitle.textContent = 'Tes transfer';
        const transfer = document.createElement('p');
        transfer.className = 'sprint-pattern-transfer';
        transfer.textContent = group.transferCheck || '';
        const representationAudit = group.representationAudit || {};
        const representationTitle = document.createElement('strong');
        representationTitle.className = 'sprint-pattern-label';
        representationTitle.textContent = 'Audit representasi & konteks';
        const representation = document.createElement('p');
        representation.className = 'sprint-pattern-representation';
        const modeLabels = {
          abstract_symbolic:'abstract/symbolic',
          contextual_text:'contextual text/formula',
          graph:'graph',
          table:'table',
          geometry_diagram:'geometry diagram'
        };
        representation.textContent = Object.entries(representationAudit.primaryCounts || {})
          .map(([mode,count]) => (modeLabels[mode] || mode) + ': ' + count)
          .join(' · ') || 'Belum ada klasifikasi';
        const contextLine = document.createElement('p');
        contextLine.className = 'sprint-pattern-context';
        contextLine.textContent = 'Contextual ' + (representationAudit.contextual || 0) +
          ' · Abstract ' + (representationAudit.abstract || 0);
        const auditNote = document.createElement('p');
        auditNote.className = 'sprint-pattern-audit-note';
        auditNote.textContent = representationAudit.note || '';
        const selected = bank.filter(q => planById.has(q.id) &&
          q.domain === group.domain && normalizeSkill(q.skill) === normalizeSkill(group.skill));
        const qids = document.createElement('small');
        qids.className = 'sprint-pattern-qids';
        qids.textContent = selected.length
          ? 'Question IDs: ' + selected.map(q => q.id).join(', ') + ' · PDF pages: ' + selected.map(q => q.page).join(', ')
          : 'Questions are available in the 3-day selected set.';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pattern-master-btn';
        button.dataset.patternId = group.id;
        button.textContent = mastered.has(group.id) ? 'Mastered ✓' : 'Mark mastered after a fresh transfer check';
        card.append(domain,heading,tags,representationTitle,representation,contextLine,auditNote,qids,button);
        E.sprintPatterns.appendChild(card);
      });
    }

    const addTab = (dayValue,title,sub,active) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sprint-day-tab' + (active ? ' active' : '');
      button.dataset.day = String(dayValue);
      const strong = document.createElement('strong');
      const span = document.createElement('span');
      strong.textContent = title; span.textContent = sub;
      button.appendChild(strong); button.appendChild(span);
      E.sprintDayTabs.appendChild(button);
    };
    addTab('all','All 3 days',studyPlan.selectedCount + ' questions',selectedDay === 'all');
    studyPlan.days.forEach(day => {
      const attempted = day.ids.filter(id => !!state.attempts[id]).length;
      const dateLabel = 'Dec ' + day.date.slice(8,10);
      const mix = day.domains || {};
      const mixLabel = 'A' + mix['Algebra'] + ' · AM' + mix['Advanced Math'] +
        ' · PSDA' + mix['Problem-Solving and Data Analysis'] + ' · G' + mix['Geometry and Trigonometry'];
      addTab(day.day,'Day ' + day.day,dateLabel + ' · ' + mixLabel + ' · ' + attempted + '/' + day.total + ' done',String(selectedDay) === String(day.day));
    });
    if (E.sprintDayGuide) {
      E.sprintDayGuide.innerHTML = '';
      const guideDays = selectedDay === 'all'
        ? studyPlan.days
        : studyPlan.days.filter(day => day.day === Number(selectedDay));
      guideDays.forEach(day => {
        const card = document.createElement('article');
        card.className = 'sprint-day-guide-card';
        const top = document.createElement('div');
        top.className = 'sprint-day-guide-top';
        const title = document.createElement('strong');
        title.textContent = 'DAY ' + day.day + ' · DEC ' + day.date.slice(8,10);
        const target = document.createElement('span');
        target.textContent = day.target;
        top.append(title,target);
        const heading = document.createElement('h3');
        heading.textContent = day.title;
        const focus = document.createElement('p');
        focus.className = 'sprint-day-guide-focus';
        focus.textContent = day.focus;
        const tasks = document.createElement('ul');
        (day.tasks || []).forEach(taskText => {
          const item = document.createElement('li');
          item.textContent = taskText;
          tasks.appendChild(item);
        });
        card.append(top,heading,focus,tasks);
        if (selectedDay !== 'all') {
          const reviewLabel = document.createElement('strong');
          reviewLabel.className = 'sprint-pattern-label';
          reviewLabel.textContent = 'Review wajib';
          const review = document.createElement('p');
          review.className = 'sprint-day-guide-review';
          review.textContent = day.review || '';
          card.append(reviewLabel,review);
        }
        E.sprintDayGuide.appendChild(card);
      });
    }
  }

  function updateStats() {
    const attempts = Object.values(state.attempts);
    const attempted = attempts.length, correct = attempts.filter(a => a.correct).length;
    const accuracy = attempted ? Math.round(correct / attempted * 100) : null;
    E.sideAttempted.textContent = attempted + ' / ' + bank.length;
    E.sideProgress.style.width = (bank.length ? attempted / bank.length * 100 : 0) + '%';
    E.sideAccuracy.textContent = accuracy == null ? '—' : accuracy + '%';
    E.sideBookmarked.textContent = state.bookmarks.length;
    E.metricAttempted.textContent = attempted;
    E.metricRemaining.textContent = Math.max(0, bank.length - attempted) + ' remaining';
    E.metricCorrect.textContent = correct;
    E.metricAccuracy.textContent = accuracy == null ? '—' : accuracy + '%';
  }
  function question() { return bank[currentIndex]; }
  function visiblePosition() { return Math.max(0, visible.indexOf(currentIndex)); }

  function renderQuestion() {
    if (!bank.length) return;
    if (!visible.length || !question()) {
      E.number.textContent = 'No matching questions';
      E.skill.textContent = 'Change the domain, practice mode, or search filter.';
      E.id.textContent = '';
      E.canvas.hidden = true; E.placeholder.hidden = false;
      E.placeholder.innerHTML = '<div class="placeholder-icon">⌕</div><strong>No questions in this view</strong><p>Change a filter or switch to another study set.</p>';
      E.solution.hidden = true;
      if (E.microPattern) E.microPattern.textContent = '';
      return;
    }
    const q = question(), pos = visiblePosition(), attempt = state.attempts[q.id];
    const planItem = planById.get(q.id);
    E.number.textContent = selectedTrack === 'curated' && planItem
      ? 'DAY ' + planItem.day + ' · ' + planItem.order + ' / ' + (planItem.total || 0)
      : 'Question ' + q.number + ' / ' + bank.length;
    E.domainTag.textContent = q.domain; E.difficulty.textContent = q.difficulty;
    E.skill.textContent = q.skill; E.id.textContent = 'ID: ' + q.id + ' · Bank #' + q.number;
    const qAudit = questionAuditById.get(q.id);
    const family = qAudit ? coverageByKey.get(qAudit.skill + '::' + qAudit.microPattern) : null;
    if (E.microPattern) E.microPattern.textContent = qAudit
      ? qAudit.microPattern.replace(/_/g,' ') + ' · source ' + (family ? family.sourceCount : '—') +
        ' · selected ' + (family ? family.selectedCount : '—') + ' · reserve ' + (family ? family.reserveCount : '—')
      : 'Not included in the 120-question representative set';
    E.page.textContent = 'PDF page ' + q.page;
    E.answerType.textContent = q.type === 'mcq' ? 'MULTIPLE CHOICE' : 'GRID-IN';
    E.mcq.hidden = q.type !== 'mcq'; E.spr.hidden = q.type === 'mcq';
    selected = null; checked = false; E.sprInput.value = '';
    E.sprInput.disabled = false; E.submit.disabled = false;
    E.feedback.textContent = ''; E.feedback.className = 'answer-feedback';
    document.querySelectorAll('.choice-button').forEach(b => { b.classList.remove('selected'); b.disabled = false; });
    if (attempt) {
      checked = true;
      if (q.type === 'mcq') {
        selected = attempt.response;
        const active = document.querySelector('.choice-button[data-choice="' + selected + '"]');
        if (active) active.classList.add('selected');
      } else E.sprInput.value = attempt.response;
      lockResponse(); showFeedback(attempt.correct, q); showSolution(q);
    } else E.solution.hidden = true;
    const bookmarked = state.bookmarks.indexOf(q.id) >= 0;
    E.bookmark.classList.toggle('active', bookmarked); E.bookmark.textContent = bookmarked ? '★' : '☆';
    E.prev.disabled = visible.length < 2 || pos <= 0;
    E.prevBottom.disabled = visible.length < 2 || pos <= 0;
    E.next.disabled = visible.length < 2 || pos >= visible.length - 1;
    E.nextBottom.disabled = visible.length < 2 || pos >= visible.length - 1;
    if (pdfDoc) renderPdfQuestion(q);
    else { E.canvas.hidden = true; E.placeholder.hidden = false; E.renderStatus.textContent = 'Load the source PDF to display this question'; }
  }
  async function renderPdfQuestion(q) {
    const token = ++renderToken; E.renderStatus.textContent = 'Rendering page…';
    try {
      const page = await pdfDoc.getPage(q.page);
      const baseViewport = page.getViewport({scale:1});
      const scale = Math.min(1.8, Math.max(1.2, 1100 / baseViewport.width));
      const viewport = page.getViewport({scale:scale});
      const full = document.createElement('canvas');
      full.width = Math.ceil(viewport.width); full.height = Math.ceil(viewport.height);
      await page.render({canvasContext:full.getContext('2d', {alpha:false}), viewport:viewport}).promise;
      if (token !== renderToken) return;
      const height = Math.min(full.height, Math.ceil(q.cropBottom * scale));
      E.canvas.width = full.width; E.canvas.height = height;
      const context = E.canvas.getContext('2d', {alpha:false});
      context.fillStyle = '#fff'; context.fillRect(0,0,E.canvas.width,E.canvas.height);
      context.drawImage(full, 0,0,full.width,height, 0,0,full.width,height);
      E.canvas.hidden = false; E.placeholder.hidden = true;
      E.renderStatus.textContent = 'Page ' + q.page + ' · question area only';
    } catch (error) { console.error(error); E.renderStatus.textContent = 'Could not render this PDF page'; }
  }
  function parseNumeric(value) {
    const s = String(value).trim().replace(/\s/g,'').replace(/,/g,'.');
    if (!s) return NaN;
    const m = s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\/([+-]?(?:\d+(?:\.\d*)?|\.\d+))$/);
    if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
    return Number(s);
  }
  function isCorrect(q, response) {
    if (q.type === 'mcq') return String(response).trim().toUpperCase() === String(q.answer).trim().toUpperCase();
    const entered = parseNumeric(response);
    if (!Number.isFinite(entered)) return false;
    return (q.acceptedAnswers || [q.answer]).some(a => {
      const expected = parseNumeric(a);
      return Number.isFinite(expected) && Math.abs(entered - expected) <= Math.max(.00055, Math.abs(expected) * .00001);
    });
  }
  function submitAnswer() {
    const q = question();
    if (checked) return;
    const response = q.type === 'mcq' ? selected : E.sprInput.value.trim();
    if (!response) { toast(q.type === 'mcq' ? 'Choose an option first.' : 'Enter an answer first.'); return; }
    const correct = isCorrect(q, response);
    state.attempts[q.id] = {response:String(response), correct:correct, submittedAt:new Date().toISOString()};
    checked = true; lockResponse(); showFeedback(correct,q); showSolution(q); saveState();
  }
  function lockResponse() {
    E.submit.disabled = true; E.sprInput.disabled = true;
    document.querySelectorAll('.choice-button').forEach(b => b.disabled = true);
  }
  function showFeedback(correct,q) {
    E.feedback.textContent = correct ? 'Correct — well done.' : 'Not quite. Correct answer: ' + q.answer;
    E.feedback.className = 'answer-feedback ' + (correct ? 'correct' : 'incorrect');
  }
  function showSolution(q) {
    const guide = guides[q.id]; E.solution.hidden = false;
    E.solutionTitle.textContent = guide ? guide.title : 'Pembahasan dan panduan Desmos';
    E.solutionStatus.textContent = guide ? 'GUIDE AVAILABLE' : 'GUIDE TO BE PREPARED';
    E.solutionBody.innerHTML = '';
    if (!guide) {
      const p = document.createElement('p'); p.className = 'solution-empty';
      p.textContent = 'Pembahasan terjemahan dan panduan Desmos khusus untuk Question ID ini belum dimasukkan. Gunakan tombol di bawah untuk menyiapkan permintaan yang merujuk tepat pada soal dan halaman sumbernya.';
      E.solutionBody.appendChild(p); return;
    }
    const wrap = document.createElement('div'); wrap.className = 'solution-content';
    const summary = document.createElement('p'); summary.className = 'solution-summary'; summary.textContent = guide.explanation; wrap.appendChild(summary);
    const steps = document.createElement('div'); steps.className = 'solution-steps';
    (guide.steps || []).forEach((step,i) => {
      const node = document.createElement('article'); node.className = 'solution-step';
      const title = document.createElement('div'); title.className = 'step-title'; title.textContent = (i+1) + '. ' + step.title; node.appendChild(title);
      const body = document.createElement('div'); body.className = 'step-body'; body.textContent = step.text; node.appendChild(body);
      (step.expressions || []).forEach(expression => {
        const row = document.createElement('div'); row.className = 'expression-row';
        const code = document.createElement('code'); code.textContent = expression;
        const copy = document.createElement('button'); copy.className = 'copy-expression'; copy.textContent = 'Copy';
        copy.addEventListener('click', () => copyText(expression)); row.appendChild(code); row.appendChild(copy); node.appendChild(row);
      });
      if (step.expected) {
        const expected = document.createElement('div'); expected.className = 'step-body'; expected.style.marginTop = '7px';
        expected.innerHTML = '<strong>Hasil yang dicari:</strong> ' + esc(step.expected); node.appendChild(expected);
      }
      steps.appendChild(node);
    });
    wrap.appendChild(steps);
    if (guide.final) {
      const final = document.createElement('div'); final.className = 'solution-final'; final.textContent = guide.final; wrap.appendChild(final);
    }
    E.solutionBody.appendChild(wrap);
  }
  function makePrompt(q) {
    return [
      'BAHAS SOAL SAT MATH — DESMOS ONLY',
      '',
      'Gunakan PDF bank soal SAT Math yang sudah saya lampirkan dalam percakapan ini. Temukan soal berdasarkan metadata berikut:',
      '- Question ID: ' + q.id,
      '- Nomor urut di bank: ' + q.number,
      '- Halaman PDF: ' + q.page,
      '- Domain: ' + q.domain,
      '- Skill: ' + q.skill,
      '- Difficulty: ' + q.difficulty,
      '- Kunci di manifest: ' + q.answer,
      '',
      'Tugas:',
      '1. Baca soal dan rationale yang tepat pada halaman sumber. Jangan menebak bagian persamaan, tabel, diagram, atau pilihan jawaban yang kurang terbaca.',
      '2. Susun pembahasan dalam bahasa Indonesia baku dan resmi. Alihbahasakan seluruh alur penalaran secara setia dengan kalimat sendiri; jangan menyalin rationale panjang secara verbatim dan jangan menghilangkan langkah penting.',
      '3. Berikan panduan penyelesaian yang benar-benar menggunakan Desmos Graphing Calculator dari awal sampai akhir. Jangan mengganti dengan eliminasi, substitusi, faktorisasi, atau hitungan manual sebagai metode utama.',
      '4. Setiap langkah Desmos harus menyebutkan ekspresi persis yang diketik, tombol/aksi yang dilakukan, hasil visual atau numerik yang seharusnya muncul, serta cara membaca hasil tersebut.',
      '5. Jika soal perlu tabel, titik, regresi, slider, persamaan implisit, irisan grafik, statistik, atau fungsi, tunjukkan cara menyiapkannya di Desmos.',
      '6. Verifikasi jawaban akhir dan jelaskan jebakan yang paling mungkin.',
      '7. Jika suatu bagian memang tidak dapat diselesaikan secara andal hanya dengan Desmos, nyatakan batasannya secara jujur.',
      '',
      'Format: (A) Inti soal, (B) Pembahasan bahasa Indonesia, (C) Langkah Desmos dengan ekspresi siap salin, (D) Interpretasi hasil, (E) Verifikasi dan jawaban akhir, (F) Jebakan soal.',
      'Pastikan pembahasan mengacu pada Question ID dan halaman yang disebutkan.'
    ].join('\n');
  }

  function move(delta) {
    if (!visible.length) return;
    const pos = visiblePosition(), next = Math.min(visible.length-1, Math.max(0,pos+delta));
    currentIndex = visible[next]; saveState(); renderQuestion();
  }
  function selectChoice(choice) {
    if (checked) return; selected = choice;
    document.querySelectorAll('.choice-button').forEach(b => b.classList.toggle('selected', b.dataset.choice === choice));
  }
  function toggleBookmark() {
    const id = question().id, index = state.bookmarks.indexOf(id);
    if (index >= 0) state.bookmarks.splice(index,1); else state.bookmarks.push(id);
    saveState(); renderQuestion();
  }
  async function loadPdf(file) {
    if (!file) return;
    if (!window.pdfjsLib) { toast('PDF renderer unavailable. Check the internet connection.'); return; }
    try {
      setPdfStatus(false,'Loading PDF…',file.name);
      pdfDoc = await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
      const maxPage = Math.max.apply(null,bank.map(q => q.page));
      if (pdfDoc.numPages < maxPage) {
        setPdfStatus(false,'PDF page count mismatch',pdfDoc.numPages + ' pages loaded; expected at least ' + maxPage + '.');
        pdfDoc = null; return;
      }
      setPdfStatus(true,'PDF ready',file.name + ' · ' + pdfDoc.numPages + ' pages');
      renderQuestion();
    } catch (error) {
      console.error(error); pdfDoc = null; setPdfStatus(false,'Could not open PDF','Select the original PDF again.'); toast('PDF could not be opened.');
    }
  }
  function setPdfStatus(ready,title,text) {
    E.pdfDot.classList.toggle('ready',ready); E.pdfTitle.textContent = title; E.pdfText.textContent = text;
  }

  E.pdfFile.addEventListener('change',e => loadPdf(e.target.files && e.target.files[0]));
  E.studyTrack.addEventListener('change',() => {
    selectedTrack = E.studyTrack.value;
    selectedDay = 'all';
    buildVisible(); renderStudyPlan(); renderQuestion();
  });
  E.sprintDayTabs.addEventListener('click',e => {
    const button = e.target.closest('[data-day]');
    if (!button) return;
    selectedDay = button.dataset.day;
    buildVisible(); renderStudyPlan(); renderQuestion();
  });
  E.sprintPatterns.addEventListener('click',e => {
    const button = e.target.closest('[data-pattern-id]');
    if (!button) return;
    const id = button.dataset.patternId;
    const mastered = new Set(state.masteredPatterns || []);
    if (mastered.has(id)) mastered.delete(id); else mastered.add(id);
    state.masteredPatterns = Array.from(mastered);
    saveState();
  });
  E.domain.addEventListener('change',() => {buildVisible();renderQuestion();});
  E.mode.addEventListener('change',() => {buildVisible();renderQuestion();});
  E.search.addEventListener('input',() => {buildVisible();renderQuestion();});
  document.querySelectorAll('.choice-button').forEach(b => b.addEventListener('click',() => selectChoice(b.dataset.choice)));
  E.submit.addEventListener('click',submitAnswer);
  E.sprInput.addEventListener('keydown',e => {if(e.key === 'Enter') submitAnswer();});
  E.clear.addEventListener('click',() => {
    if (checked) return; selected = null; E.sprInput.value = '';
    document.querySelectorAll('.choice-button').forEach(b => b.classList.remove('selected'));
  });
  E.prev.addEventListener('click',() => move(-1)); E.prevBottom.addEventListener('click',() => move(-1));
  E.next.addEventListener('click',() => move(1)); E.nextBottom.addEventListener('click',() => move(1));
  E.random.addEventListener('click',() => {
    if (!visible.length) return;
    currentIndex = visible[Math.floor(Math.random()*visible.length)]; saveState(); renderQuestion();
  });
  E.bookmark.addEventListener('click',toggleBookmark);
  E.copyPrompt.addEventListener('click',() => copyText(makePrompt(question())));
  E.reset.addEventListener('click',() => {
    if (!confirm('Reset all saved answers and bookmarks in this browser?')) return;
    state = {attempts:{},bookmarks:[],selectedIndex:0,masteredPatterns:[]}; currentIndex = visible[0] || 0;
    saveState(); buildVisible(); renderStudyPlan(); renderQuestion(); toast('Progress reset.');
  });
  init();
})();