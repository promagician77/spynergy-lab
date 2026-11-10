import { DEFAULTS, run, GBP_CHECKLIST, PLAN_WEEKS, METRICS } from '../site/lib/model.js';
let passed=0, failed=0, assertions=0;
function assert(c,m,d=''){assertions++;if(c){passed++;console.log(`  ✓ ${m} ${d?'('+d+')':''}`)}else{failed++;console.log(`  ✗ ${m} ${d?'('+d+')':''}`)}}

console.log('Model tests');
const r = run(DEFAULTS);
assert(r.total_bookings > 0, 'Positive total bookings', r.total_bookings);
assert(r.channels.length === 3, 'Three channels', r.channels.length);
assert(r.channels.every(c => c.bookings >= 0), 'No negative bookings');
assert(r.google.roas > 0.4, 'Google ROAS reasonable', r.google.roas);
assert(r.blended_cpa < 60, 'Blended CPA < $60', '$'+r.blended_cpa);
assert(r.total_spend === (DEFAULTS.google_monthly_budget + DEFAULTS.meta_monthly_budget)*3, 'Spend matches budget×3', '$'+r.total_spend);
assert(r.google.clicks > 0, 'Google produces clicks', r.google.clicks);
assert(r.meta.impressions > 0, 'Meta produces impressions', r.meta.impressions);
assert(r.seo.lift >= 0, 'SEO lift non-negative', r.seo.lift);
assert(r.total_revenue > 0, 'Revenue is positive', '$'+r.total_revenue);

console.log('\nEdge cases');
const z = run({...DEFAULTS, google_monthly_budget:0, meta_monthly_budget:0, seo_target_map_ctr:DEFAULTS.seo_current_map_ctr});
assert(z.google.bookings===0, 'Zero Google budget = 0 bookings');
assert(z.meta.bookings===0, 'Zero Meta budget = 0 bookings');
assert(z.seo.lift===0, 'No SEO improvement = 0 lift');
assert(z.total_bookings===0, 'All zero = 0 total', z.total_bookings);
const high = run({...DEFAULTS, google_monthly_budget:3000, meta_monthly_budget:2000});
assert(high.total_bookings > r.total_bookings, 'Higher budget → more bookings');

console.log('\nGBP checklist');
assert(GBP_CHECKLIST.length === 12, 'Twelve items', GBP_CHECKLIST.length);
assert(GBP_CHECKLIST.every(c => c.priority), 'All have priority');
assert(GBP_CHECKLIST.every(c => c.notes.length > 0), 'All have notes');
assert(GBP_CHECKLIST.filter(c => c.priority==='Critical').length >= 3, 'At least 3 critical items');

console.log('\n90-day plan');
assert(PLAN_WEEKS.length === 13, 'Thirteen weeks', PLAN_WEEKS.length);
assert(PLAN_WEEKS.every(w => w.tasks.length >= 4), '≥4 tasks per week');
assert(new Set(PLAN_WEEKS.map(w=>w.phase)).size === 3, 'Three phases');
assert(PLAN_WEEKS[0].phase==='Audit', 'Starts with Audit');
assert(PLAN_WEEKS[12].phase==='Scale', 'Ends with Scale');

console.log('\nMetrics');
assert(METRICS.length === 10, 'Ten KPIs', METRICS.length);
assert(METRICS.every(m => m.target.length > 0), 'All have targets');
assert(METRICS.every(m => m.source.length > 0), 'All have sources');
assert(METRICS.some(m => m.name.includes('ROAS')), 'ROAS metric exists');
assert(METRICS.some(m => m.name.includes('Momence')), 'Momence tracking metric exists');

console.log(`\n${'═'.repeat(50)}`);
console.log(`${passed}/${passed+failed} tests passing · ${assertions} assertions`);
if(failed>0)process.exit(1);

import{writeFileSync}from'fs';import{dirname,join}from'path';import{fileURLToPath}from'url';
const __dirname=dirname(fileURLToPath(import.meta.url));
writeFileSync(join(__dirname,'..','site','data','tests.json'),JSON.stringify({passed,failed,assertions,timestamp:new Date().toISOString()},null,2));
