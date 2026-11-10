// Local SEO + Paid Ads model for two boutique cycling studios
// 90-day forecast, two locations: Wicker Park + Winnetka

export const DEFAULTS = {
  // Google Ads
  google_monthly_budget: 1500,   // split across 2 locations
  google_cpc: 4.50,              // fitness CPC in Chicago ~$2.77–6.17
  google_ctr: 0.065,             // 6.5% CTR (fitness benchmark 5.8–7.2%)
  google_cvr: 0.055,             // 5.5% CVR (fitness benchmark 4.1–6.9%)
  google_avg_booking: 40,         // New Spynner 3-ride intro pack (primary ad offer)

  // Meta Ads
  meta_monthly_budget: 1000,
  meta_cpm: 12,                  // CPM for local fitness
  meta_ctr: 0.012,               // 1.2% CTR
  meta_cvr: 0.035,               // 3.5% landing page CVR

  // Local SEO (organic growth over 90 days)
  seo_current_monthly_searches: 800,  // "indoor cycling [area]" etc.
  seo_current_map_ctr: 0.04,          // 4% if not in 3-pack
  seo_target_map_ctr: 0.12,           // 12% if in 3-pack (126% more traffic)
  seo_organic_cvr: 0.08,              // 8% organic visitor → booking

  months: 3,
};

export function run(d = DEFAULTS) {
  // Google Ads — 3 months
  const google_total = d.google_monthly_budget * d.months;
  const google_clicks = Math.round(google_total / d.google_cpc);
  const google_bookings = Math.round(google_clicks * d.google_cvr);
  const google_revenue = google_bookings * d.google_avg_booking;
  const google_roas = google_revenue / google_total;
  const google_cpa = google_total / (google_bookings || 1);

  // Meta Ads — 3 months
  const meta_total = d.meta_monthly_budget * d.months;
  const meta_impressions = Math.round((meta_total / d.meta_cpm) * 1000);
  const meta_clicks = Math.round(meta_impressions * d.meta_ctr);
  const meta_bookings = Math.round(meta_clicks * d.meta_cvr);
  const meta_revenue = meta_bookings * d.google_avg_booking;
  const meta_cpa = meta_total / (meta_bookings || 1);

  // Local SEO — compare current vs. optimized
  const seo_current_clicks = Math.round(d.seo_current_monthly_searches * d.seo_current_map_ctr * d.months);
  const seo_target_clicks = Math.round(d.seo_current_monthly_searches * d.seo_target_map_ctr * d.months);
  const seo_current_bookings = Math.round(seo_current_clicks * d.seo_organic_cvr);
  const seo_target_bookings = Math.round(seo_target_clicks * d.seo_organic_cvr);
  const seo_lift = seo_target_bookings - seo_current_bookings;

  const total_bookings = google_bookings + meta_bookings + seo_lift;
  const total_spend = google_total + meta_total;
  const total_revenue = total_bookings * d.google_avg_booking;
  const blended_cpa = total_spend / (total_bookings || 1);

  return {
    google: { total: google_total, clicks: google_clicks, bookings: google_bookings, revenue: google_revenue, roas: +google_roas.toFixed(2), cpa: +google_cpa.toFixed(0) },
    meta: { total: meta_total, impressions: meta_impressions, clicks: meta_clicks, bookings: meta_bookings, revenue: meta_revenue, cpa: +meta_cpa.toFixed(0) },
    seo: { current_bookings: seo_current_bookings, target_bookings: seo_target_bookings, lift: seo_lift, current_clicks: seo_current_clicks, target_clicks: seo_target_clicks },
    total_bookings,
    total_spend,
    total_revenue,
    blended_cpa: +blended_cpa.toFixed(0),
    channels: [
      { name: 'Google Ads', bookings: google_bookings, spend: google_total },
      { name: 'Meta Ads', bookings: meta_bookings, spend: meta_total },
      { name: 'Local SEO lift', bookings: seo_lift, spend: 0 },
    ],
  };
}

export const GBP_CHECKLIST = [
  { item: 'Claim and verify both profiles', priority: 'Critical', notes: 'Wicker Park + Winnetka must be separate verified profiles' },
  { item: 'Primary category: "Indoor Cycling Studio"', priority: 'Critical', notes: 'Not "Gym" or "Fitness Center" — category drives Map Pack placement' },
  { item: 'Secondary categories', priority: 'High', notes: '"Fitness Center", "Cycling Studio", "Exercise Class"' },
  { item: 'NAP consistency audit', priority: 'Critical', notes: 'Name, Address, Phone identical across GBP, website, Yelp, ClassPass, Wellhub' },
  { item: 'Business description with keywords', priority: 'High', notes: '"Indoor cycling classes in Wicker Park / Winnetka" within first sentence' },
  { item: 'Services listed with descriptions', priority: 'High', notes: 'The Ride, intro offers, monthly unlimited — each as a GBP service' },
  { item: 'Photos: 20+ high-quality per location', priority: 'High', notes: 'Studio interior (bright, sunroof), bikes, classes in action, instructors' },
  { item: 'Google Posts: weekly', priority: 'Medium', notes: 'Class specials, instructor spotlights, community events' },
  { item: 'Review response strategy', priority: 'High', notes: 'Respond to every review within 24h; mention location name in response' },
  { item: 'Q&A section pre-populated', priority: 'Medium', notes: 'Seed 5–10 FAQs: pricing, first-timer info, parking, what to bring' },
  { item: 'Booking link → Momence', priority: 'Critical', notes: 'Direct booking link in GBP appointments, not just website URL' },
  { item: 'Attributes: women-led, LGBTQ-friendly', priority: 'Medium', notes: 'Community-driven brand — these attributes match and improve visibility' },
];

export const PLAN_WEEKS = [
  // Phase 1: Audit & Setup (Weeks 1–3)
  { week: 1, phase: 'Audit', tasks: ['GBP audit: both locations, categories, NAP, photos, reviews', 'Website SEO audit: title tags, meta descriptions, schema markup', 'Competitor keyword research: indoor cycling Chicago, spin class Wicker Park, etc.', 'Momence tracking audit: cross-domain setup, Meta Pixel, GA4'] },
  { week: 2, phase: 'Audit', tasks: ['Set up Google Ads account structure (2 campaigns, location-specific)', 'Set up Meta Ads: Business Manager, Pixel verified on Momence', 'Configure cross-domain tracking: GA4 + Momence + Google Ads', 'GBP optimization: categories, descriptions, photos, services for both'] },
  { week: 3, phase: 'Audit', tasks: ['Build location-specific landing pages (Wicker Park + Winnetka)', 'Launch Google Ads: high-intent keywords, $750/location/month', 'Launch Meta Ads: local awareness + retargeting, $500/location/month', 'Set up monthly reporting dashboard in Looker Studio'] },

  // Phase 2: Optimize & Scale (Weeks 4–8)
  { week: 4, phase: 'Optimize', tasks: ['First week ad data: pause underperformers, adjust bids', 'Citation building: Yelp, ClassPass, Wellhub, Mindbody directory', 'Start weekly Google Posts for both locations', 'Review generation campaign: post-class email with review link'] },
  { week: 5, phase: 'Optimize', tasks: ['Google Ads: add negative keywords, test ad copy variants', 'Meta: test 3 audience segments (lookalike, interest, radius)', 'Website: publish location pages with schema LocalBusiness markup', 'Monitor search rankings for target keywords'] },
  { week: 6, phase: 'Optimize', tasks: ['Google Ads: add Performance Max for local actions', 'Meta: retargeting campaign for site visitors who didn\'t book', 'GBP: respond to all reviews, add new photos from recent classes', 'First monthly report: bookings, CPA, ROAS by channel'] },
  { week: 7, phase: 'Optimize', tasks: ['Mid-point review: reallocate budget to winning channels', 'A/B test landing pages (headline, CTA, offer)', 'Local backlink outreach: Wicker Park/Winnetka blogs, Chicago fitness roundups', 'Google Ads: seasonal keyword additions if needed'] },
  { week: 8, phase: 'Optimize', tasks: ['Second monthly report with trend analysis', 'Meta: refresh creative with new class footage/testimonials', 'Google Ads: Quality Score audit, landing page experience check', 'Citation consistency re-check across all directories'] },

  // Phase 3: Scale & Report (Weeks 9–13)
  { week: 9, phase: 'Scale', tasks: ['Scale winning campaigns: increase budget on best ROAS channels', 'Launch seasonal promotion campaign (New Year, summer, etc.)', 'Content: blog post for each location targeting long-tail keywords', 'Google Ads: test call extensions and location extensions'] },
  { week: 10, phase: 'Scale', tasks: ['Meta: test video ads (class clips, instructor intros)', 'Review velocity check: are we on track for rating goals?', 'Local SEO: check Map Pack positions, adjust strategy', 'Momence data: analyze booking-to-member conversion by source'] },
  { week: 11, phase: 'Scale', tasks: ['Third monthly report: full funnel from impression → booking → repeat', 'Identify top 3 performing keywords and audiences', 'Test expanded geographic targeting (adjacent neighborhoods)', 'GBP: update seasonal hours, holiday specials'] },
  { week: 12, phase: 'Scale', tasks: ['90-day performance summary and recommendations', 'Budget reallocation plan for next quarter', 'Document all campaigns, audiences, keywords for continuity', 'Handoff meeting: results, learnings, next steps'] },
  { week: 13, phase: 'Scale', tasks: ['Buffer week: final optimizations', 'Campaign documentation and access handoff', 'Set up automated weekly reports for ongoing monitoring', 'Proposal for continuation if results warrant'] },
];

export const METRICS = [
  { name: 'New first-time bookings', target: '50+/month by month 3', source: 'Momence' },
  { name: 'Google Ads ROAS', target: '2.5×+', source: 'Google Ads' },
  { name: 'Cost per booking (blended)', target: '<$30', source: 'All channels' },
  { name: 'Google Map Pack position', target: 'Top 3 for 5+ keywords', source: 'Local rank tracker' },
  { name: 'GBP profile views', target: '2× current baseline', source: 'GBP Insights' },
  { name: 'Google Ads Quality Score', target: '7+ average', source: 'Google Ads' },
  { name: 'Meta CPM', target: '<$15', source: 'Meta Ads Manager' },
  { name: 'Website organic sessions', target: '+40% over baseline', source: 'GA4' },
  { name: 'Review count (each location)', target: '+15 new reviews', source: 'GBP' },
  { name: 'Momence conversion tracking', target: '95%+ attribution', source: 'GA4 + Ads' },
];
