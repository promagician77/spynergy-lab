import { DEFAULTS, run, GBP_CHECKLIST, PLAN_WEEKS, METRICS } from './lib/model.js';

/* Tabs */
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');
function activate(hash) {
  const id = (hash || '#overview').replace('#','');
  panels.forEach(p => p.hidden = p.id !== id);
  tabs.forEach(t => t.classList.toggle('active', t.getAttribute('href') === '#' + id));
  const a = document.querySelector('.tab.active');
  if (a) a.scrollIntoView({ behavior:'smooth', inline:'center', block:'nearest' });
}
tabs.forEach(t => t.addEventListener('click', e => { e.preventDefault(); history.replaceState(null,'',t.getAttribute('href')); activate(t.getAttribute('href')); }));
window.addEventListener('hashchange', () => activate(location.hash));
activate(location.hash);

/* GBP Checklist */
const cl = document.getElementById('gbp-checklist');
if (cl) cl.innerHTML = GBP_CHECKLIST.map(c => `
  <div class="checklist-item">
    <div><strong>${c.item}</strong><div class="ci-notes">${c.notes}</div></div>
    <span class="ci-priority ${c.priority}">${c.priority}</span>
  </div>`).join('');

/* Tracking steps */
const ts = document.getElementById('tracking-steps');
if (ts) ts.innerHTML = [
  { n:1, title:'Install GTM on spynergychicago.com', desc:'Google Tag Manager container on all pages. This is the foundation for all tracking.' },
  { n:2, title:'Configure GA4 cross-domain tracking', desc:'In GA4 → Admin → Data Streams → Configure your domains → add momence.com as a cross-domain. This keeps sessions intact across checkout.' },
  { n:3, title:'Set up Google Ads conversion action', desc:'Create a "Purchase" conversion in Google Ads. Get the Conversion ID (AW-XXXXXXXXXX) and Conversion Label. Fire via GTM on Momence confirmation page.' },
  { n:4, title:'Add Meta Pixel to Momence', desc:'In Momence: Settings → General → Social advertising tracking → paste your Meta Dataset ID. Momence fires Purchase events automatically.' },
  { n:5, title:'Verify with test bookings', desc:'Make a test booking from each ad platform. Confirm conversions appear in Google Ads, GA4, and Meta within 24 hours.' },
  { n:6, title:'Build Looker Studio dashboard', desc:'Connect GA4 + Google Ads + Meta data. Single view of bookings, CPA, and ROAS across all channels.' },
].map(s => `<div class="step-card"><span class="step-num">${s.n}</span><strong>${s.title}</strong><p style="margin:4px 0 0;font-size:.83rem;color:var(--muted)">${s.desc}</p></div>`).join('');

/* Plan */
const pg = document.getElementById('plan-gantt');
if (pg) pg.innerHTML = PLAN_WEEKS.map(w => `
  <div class="plan-week ${w.phase}">
    <div class="pw-head"><span class="pw-num">Week ${w.week}</span><span class="pw-phase">${w.phase}</span></div>
    <ul class="pw-tasks">${w.tasks.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>`).join('');

/* Model */
const mc = document.getElementById('model-controls');
const mo = document.getElementById('model-output');
if (mc) {
  const sliders = [
    { key:'google_monthly_budget', label:'Google Ads $/month', min:500, max:3000, step:100, fmt:'$' },
    { key:'google_cpc', label:'Google CPC', min:2, max:8, step:0.25, fmt:'$', dec:2 },
    { key:'google_cvr', label:'Google CVR', min:0.02, max:0.12, step:0.005, pct:true },
    { key:'meta_monthly_budget', label:'Meta Ads $/month', min:300, max:2000, step:100, fmt:'$' },
    { key:'meta_ctr', label:'Meta CTR', min:0.005, max:0.03, step:0.001, pct:true },
    { key:'meta_cvr', label:'Meta landing CVR', min:0.01, max:0.08, step:0.005, pct:true },
    { key:'seo_target_map_ctr', label:'SEO Map CTR (target)', min:0.04, max:0.20, step:0.01, pct:true },
  ];
  const state = { ...DEFAULTS };

  function render() {
    const r = run(state);
    const max = Math.max(...r.channels.map(c => c.bookings), 1);
    const colors = ['#2c3e50','#c0392b','#27ae60'];
    mo.innerHTML = `
      <div style="margin:24px 0">
        ${r.channels.map((c, i) => `<div class="bar-row">
          <span>${c.name}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${(c.bookings/max)*100}%;background:${['#2c3e50','#c0392b','#27ae60'][i]}"></div></div>
          <span style="font-family:var(--mono);font-weight:600">${c.bookings} bookings</span>
        </div>`).join('')}
      </div>
      <div class="model-total">${r.total_bookings} new bookings in 90 days</div>
      <div style="margin-top:12px;font-size:.85rem;color:var(--muted)">
        Total ad spend: $${r.total_spend.toLocaleString()} · Blended CPA: $${r.blended_cpa} ·
        Google ROAS: ${r.google.roas}× · Revenue: $${r.total_revenue.toLocaleString()}
      </div>`;
  }

  mc.innerHTML = sliders.map(s => {
    const v = state[s.key];
    const disp = s.pct ? (v*100).toFixed(1)+'%' : (s.fmt||'')+((s.dec)?v.toFixed(s.dec):v);
    return `<div class="slider-row"><label>${s.label}</label>
      <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" data-key="${s.key}" data-pct="${!!s.pct}" data-fmt="${s.fmt||''}" data-dec="${s.dec||0}">
      <span class="val" id="v-${s.key}">${disp}</span></div>`;
  }).join('');

  mc.querySelectorAll('input[type=range]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.key;
      state[k] = parseFloat(inp.value);
      const v = state[k];
      document.getElementById('v-'+k).textContent = inp.dataset.pct==='true' ? (v*100).toFixed(1)+'%' : (inp.dataset.fmt||'')+(parseInt(inp.dataset.dec)?v.toFixed(parseInt(inp.dataset.dec)):v);
      render();
    });
  });
  render();
}

/* Tests */
const tr = document.getElementById('test-results');
if (tr) {
  const tests = [];
  const r = run(DEFAULTS);
  tests.push({ name:'Model produces positive bookings', pass: r.total_bookings > 0, d: r.total_bookings });
  tests.push({ name:'Three channels present', pass: r.channels.length === 3, d: r.channels.length });
  tests.push({ name:'No negative bookings', pass: r.channels.every(c => c.bookings >= 0), d:'All ≥ 0' });
  tests.push({ name:'Google ROAS > 1', pass: r.google.roas > 1, d: r.google.roas+'×' });
  tests.push({ name:'Blended CPA < $50', pass: r.blended_cpa < 50, d: '$'+r.blended_cpa });
  tests.push({ name:'Total spend matches budgets × 3', pass: r.total_spend === (DEFAULTS.google_monthly_budget + DEFAULTS.meta_monthly_budget) * 3, d: '$'+r.total_spend });
  tests.push({ name:'GBP checklist has 12 items', pass: GBP_CHECKLIST.length === 12, d: GBP_CHECKLIST.length });
  tests.push({ name:'All checklist items have priority', pass: GBP_CHECKLIST.every(c => c.priority), d:'All set' });
  tests.push({ name:'Plan covers 13 weeks', pass: PLAN_WEEKS.length === 13, d: PLAN_WEEKS.length });
  tests.push({ name:'Every week has ≥4 tasks', pass: PLAN_WEEKS.every(w => w.tasks.length >= 4), d:'Min 4' });
  tests.push({ name:'Three phases', pass: new Set(PLAN_WEEKS.map(w => w.phase)).size === 3, d:[...new Set(PLAN_WEEKS.map(w => w.phase))].join(', ') });
  tests.push({ name:'Ten KPIs defined', pass: METRICS.length === 10, d: METRICS.length });
  const z = run({ ...DEFAULTS, google_monthly_budget:0, meta_monthly_budget:0, seo_target_map_ctr: DEFAULTS.seo_current_map_ctr });
  tests.push({ name:'Zero budget = zero paid bookings', pass: z.google.bookings === 0 && z.meta.bookings === 0, d:'Google:'+z.google.bookings+' Meta:'+z.meta.bookings });
  tests.push({ name:'SEO lift is zero when target = current', pass: z.seo.lift === 0, d: z.seo.lift });
  const passed = tests.filter(t => t.pass).length;
  tr.innerHTML = `<div class="test-summary"><strong class="${passed===tests.length?'test-pass':'test-fail'}">${passed}/${tests.length} tests passing</strong></div>` +
    tests.map(t => `<div class="test-item"><span>${t.name}</span><span><span class="${t.pass?'test-pass':'test-fail'}">${t.pass?'✓':'✗'}</span> <span style="font-size:.75rem;color:var(--muted);margin-left:8px">${t.d}</span></span></div>`).join('');
}
