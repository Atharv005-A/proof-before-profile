CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_code text NOT NULL UNIQUE,
  task_id text NOT NULL DEFAULT 'order-summary',
  language text NOT NULL DEFAULT 'en',
  code text NOT NULL,
  explanation text NOT NULL DEFAULT '',
  tests_passed integer NOT NULL DEFAULT 0,
  tests_total integer NOT NULL DEFAULT 8,
  test_results jsonb NOT NULL DEFAULT '[]'::jsonb,
  ai_score integer,
  rubric jsonb,
  reviewer_score integer,
  reviewer_notes text NOT NULL DEFAULT '',
  reviewed_at timestamptz,
  final_score integer NOT NULL DEFAULT 0,
  integrity jsonb NOT NULL DEFAULT '{}'::jsonb,
  integrity_flagged boolean NOT NULL DEFAULT false,
  review_decision text NOT NULL DEFAULT 'none' CHECK (review_decision IN ('none','cleared','confirmed')),
  shortlisted boolean NOT NULL DEFAULT false,
  shortlisted_at timestamptz,
  identity_revealed_at timestamptz,
  content_hash text NOT NULL DEFAULT '',
  is_synthetic boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX submissions_final_score_idx ON public.submissions (final_score DESC);

CREATE TABLE public.candidate_identities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL UNIQUE REFERENCES public.submissions(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  college text NOT NULL,
  college_tier smallint NOT NULL CHECK (college_tier BETWEEN 1 AND 3),
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.submissions TO authenticated;
GRANT ALL ON public.submissions TO service_role;
GRANT ALL ON public.candidate_identities TO service_role;

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_identities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in employers can read anonymous submissions"
  ON public.submissions FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.get_proof_record(_code text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'public_code', s.public_code,
    'task_id', s.task_id,
    'language', s.language,
    'tests_passed', s.tests_passed,
    'tests_total', s.tests_total,
    'test_results', s.test_results,
    'final_score', s.final_score,
    'rubric_score', COALESCE(s.reviewer_score, s.ai_score),
    'human_reviewed', s.reviewed_at IS NOT NULL,
    'integrity_flagged', s.integrity_flagged,
    'review_decision', s.review_decision,
    'integrity_metrics', s.integrity -> 'metrics',
    'content_hash', s.content_hash,
    'is_synthetic', s.is_synthetic,
    'created_at', s.created_at
  )
  FROM public.submissions s
  WHERE s.public_code = _code
$$;
REVOKE EXECUTE ON FUNCTION public.get_proof_record(text) FROM public;
GRANT EXECUTE ON FUNCTION public.get_proof_record(text) TO anon, authenticated, service_role;

-- Demo candidates (all synthetic)
INSERT INTO public.submissions (id, public_code, code, explanation, tests_passed, test_results, ai_score, rubric, final_score, integrity, integrity_flagged, is_synthetic, created_at) VALUES
('00000000-0000-4000-8000-000000000001', 'SP-7K2M4Q', $c$function summarizeOrders(orders) {
  const totals = new Map();
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const amount = Number(order.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const name = String(order.customer).trim();
    const entry = totals.get(name) ?? { customer: name, total: 0, orders: 0 };
    entry.total += amount;
    entry.orders += 1;
    totals.set(name, entry);
  }
  return [...totals.values()]
    .map((e) => ({ ...e, total: Math.round(e.total * 100) / 100 }))
    .sort((a, b) => b.total - a.total || a.customer.localeCompare(b.customer));
}$c$,
 'I first group by customer in a Map, skip cancelled and bad amounts, then round and sort. I got the tie-break wrong the first time and fixed it after the test failed.',
 8, (SELECT jsonb_agg(jsonb_build_object('id','t'||g,'passed',true)) FROM generate_series(1,8) g),
 35, $j${"model":"synthetic","summary":"Correct, compact and defensive. Handles every edge case in the brief; naming is clear. Minor: no comment explaining the rounding step.","criteria":[{"id":"correctness","label":"Correctness of logic","score":10,"max":10,"comment":"Grouping, filtering and sorting all match the brief."},{"id":"edge_cases","label":"Edge-case handling","score":9,"max":10,"comment":"Invalid, negative and string amounts handled."},{"id":"readability","label":"Readability","score":8,"max":10,"comment":"Clear names; one dense chained expression."},{"id":"efficiency","label":"Efficiency","score":8,"max":10,"comment":"Single pass with a Map, then one sort."}]}$j$::jsonb,
 95, $j${"flagged":false,"metrics":{"durationSec":1124,"keystrokes":812,"backspaces":96,"pastes":0,"pastedChars":0,"pastedShare":0,"peakCps":9,"iatCv":1.42,"focusLosses":1,"finalLength":611},"flags":[],"cadence":[18,42,55,31,0,12,48,60,22,9,51,44,38,0,0,27,58,49,33,41,19,62,54,39],"timeline":[{"t":0,"kind":"start","label":"Started the task"},{"t":212,"kind":"run","label":"Ran tests: 3 of 8 passed"},{"t":498,"kind":"run","label":"Ran tests: 6 of 8 passed"},{"t":655,"kind":"blur","label":"Left the test window"},{"t":671,"kind":"focus","label":"Returned to the test window"},{"t":902,"kind":"run","label":"Ran tests: 7 of 8 passed"},{"t":1088,"kind":"run","label":"Ran tests: 8 of 8 passed"},{"t":1124,"kind":"submit","label":"Submitted"}]}$j$::jsonb,
 false, true, now() - interval '3 days'),

('00000000-0000-4000-8000-000000000002', 'SP-3XW9RD', $c$function summarizeOrders(orders) {
  var result = [];
  for (var i = 0; i < orders.length; i++) {
    var found = false;
    for (var j = 0; j < result.length; j++) {
      if (result[j].customer == orders[i].customer) {
        result[j].total = result[j].total + orders[i].amount;
        result[j].orders++;
        found = true;
      }
    }
    if (!found) {
      result.push({ customer: orders[i].customer, total: orders[i].amount, orders: 1 });
    }
  }
  return result.sort(function (a, b) { return b.total - a.total; });
}$c$,
 'Loop and add totals then sort.',
 3, (SELECT jsonb_agg(jsonb_build_object('id','t'||g,'passed', g IN (1,3,5))) FROM generate_series(1,8) g),
 17, $j${"model":"synthetic","summary":"Only the happy path works. Cancelled orders are counted, invalid and text amounts break the totals, and ties are not ordered.","criteria":[{"id":"correctness","label":"Correctness of logic","score":5,"max":10,"comment":"Sums and sorts simple input only."},{"id":"edge_cases","label":"Edge-case handling","score":1,"max":10,"comment":"No handling of cancelled, invalid or text amounts."},{"id":"readability","label":"Readability","score":6,"max":10,"comment":"Readable but dated style."},{"id":"efficiency","label":"Efficiency","score":5,"max":10,"comment":"Nested loop is quadratic."}]}$j$::jsonb,
 40, $j${"flagged":false,"metrics":{"durationSec":742,"keystrokes":604,"backspaces":41,"pastes":0,"pastedChars":0,"pastedShare":0,"peakCps":8,"iatCv":1.18,"focusLosses":0,"finalLength":560},"flags":[],"cadence":[22,40,37,45,12,0,33,48,51,29,44,36,18,40,27,31,22,0,14,26,19,8,2,0],"timeline":[{"t":0,"kind":"start","label":"Started the task"},{"t":531,"kind":"run","label":"Ran tests: 3 of 8 passed"},{"t":742,"kind":"submit","label":"Submitted"}]}$j$::jsonb,
 false, true, now() - interval '2 days'),

('00000000-0000-4000-8000-000000000003', 'SP-9BT5HV', $c$/**
 * Summarizes orders per customer.
 * @param {Array<{customer: string, amount: number|string, status: string}>} orders
 * @returns {Array<{customer: string, total: number, orders: number}>}
 */
function summarizeOrders(orders) {
  // Aggregate valid, non-cancelled orders by customer
  const summary = orders.reduce((acc, { customer, amount, status }) => {
    if (status === "cancelled") return acc;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return acc;
    const key = String(customer).trim();
    acc[key] = acc[key] || { customer: key, total: 0, orders: 0 };
    acc[key].total += value;
    acc[key].orders += 1;
    return acc;
  }, {});

  // Round totals and sort by total (desc), then customer (asc)
  return Object.values(summary)
    .map((entry) => ({ ...entry, total: Math.round(entry.total * 100) / 100 }))
    .sort((a, b) => b.total - a.total || a.customer.localeCompare(b.customer));
}$c$,
 'Used reduce to aggregate, then sorted.',
 8, (SELECT jsonb_agg(jsonb_build_object('id','t'||g,'passed',true)) FROM generate_series(1,8) g),
 38, $j${"model":"synthetic","summary":"Polished and fully correct, with documentation comments. The work itself is excellent; whether the candidate wrote it is a separate question for the integrity review.","criteria":[{"id":"correctness","label":"Correctness of logic","score":10,"max":10,"comment":"Matches the brief exactly."},{"id":"edge_cases","label":"Edge-case handling","score":10,"max":10,"comment":"All edge cases covered."},{"id":"readability","label":"Readability","score":10,"max":10,"comment":"Documented and well structured."},{"id":"efficiency","label":"Efficiency","score":8,"max":10,"comment":"Single pass plus one sort."}]}$j$::jsonb,
 98, $j${"flagged":true,"metrics":{"durationSec":187,"keystrokes":64,"backspaces":0,"pastes":1,"pastedChars":912,"pastedShare":0.93,"peakCps":21,"iatCv":0.11,"focusLosses":4,"finalLength":968},"flags":[{"id":"paste-heavy","severity":"high","title":"Most of the answer was pasted","detail":"93% of the submitted code arrived in a single 912-character paste."},{"id":"inhuman-burst","severity":"high","title":"Inhuman typing burst","detail":"21 characters typed within one second. Fast human typing peaks near 12 to 14."},{"id":"no-revisions","severity":"high","title":"No corrections at all","detail":"Zero backspaces or deletions across the whole session."},{"id":"uniform-cadence","severity":"medium","title":"Machine-like rhythm","detail":"Gaps between keystrokes were almost identical (variation 0.11; people usually exceed 0.6)."},{"id":"focus-loss","severity":"medium","title":"Left the test window repeatedly","detail":"The test window lost focus 4 times."}],"cadence":[4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,912,21,22,17,0,0,0],"timeline":[{"t":0,"kind":"start","label":"Started the task"},{"t":9,"kind":"blur","label":"Left the test window"},{"t":58,"kind":"focus","label":"Returned to the test window"},{"t":61,"kind":"blur","label":"Left the test window"},{"t":133,"kind":"focus","label":"Returned to the test window"},{"t":136,"kind":"paste","label":"Pasted 912 characters"},{"t":141,"kind":"burst","label":"Typed 21 characters in one second"},{"t":150,"kind":"blur","label":"Left the test window"},{"t":162,"kind":"blur","label":"Left the test window"},{"t":171,"kind":"run","label":"Ran tests: 8 of 8 passed"},{"t":187,"kind":"submit","label":"Submitted"}]}$j$::jsonb,
 true, true, now() - interval '1 day');

INSERT INTO public.submissions (id, public_code, code, explanation, tests_passed, test_results, ai_score, rubric, final_score, integrity, integrity_flagged, is_synthetic, created_at)
SELECT v.id::uuid, v.code_id,
 $c$function summarizeOrders(orders) {
  const byCustomer = {};
  orders.forEach((o) => {
    if (o.status === "cancelled") return;
    const amount = parseFloat(o.amount);
    if (isNaN(amount)) return;
    if (!byCustomer[o.customer]) byCustomer[o.customer] = { customer: o.customer, total: 0, orders: 0 };
    byCustomer[o.customer].total += amount;
    byCustomer[o.customer].orders += 1;
  });
  return Object.values(byCustomer).sort((a, b) => b.total - a.total);
}$c$,
 v.note, v.passed,
 (SELECT jsonb_agg(jsonb_build_object('id','t'||g,'passed', g <= v.passed)) FROM generate_series(1,8) g),
 v.ai,
 jsonb_build_object('model','synthetic','summary', v.summary, 'criteria', jsonb_build_array(
   jsonb_build_object('id','correctness','label','Correctness of logic','score', v.c1,'max',10,'comment',''),
   jsonb_build_object('id','edge_cases','label','Edge-case handling','score', v.c2,'max',10,'comment',''),
   jsonb_build_object('id','readability','label','Readability','score', v.c3,'max',10,'comment',''),
   jsonb_build_object('id','efficiency','label','Efficiency','score', v.c4,'max',10,'comment',''))),
 v.final,
 jsonb_build_object('flagged', false, 'flags', '[]'::jsonb,
   'metrics', jsonb_build_object('durationSec', v.dur, 'keystrokes', v.keys, 'backspaces', v.dels, 'pastes', 0, 'pastedChars', 0, 'pastedShare', 0, 'peakCps', v.peak, 'iatCv', v.cv, 'focusLosses', 0, 'finalLength', 520),
   'cadence', '[20,35,44,28,10,39,52,41,30,0,25,47,36,29,40,22,31,45,18,27,33,12,6,0]'::jsonb,
   'timeline', jsonb_build_array(
     jsonb_build_object('t',0,'kind','start','label','Started the task'),
     jsonb_build_object('t', v.dur - 90,'kind','run','label','Ran tests: ' || v.passed || ' of 8 passed'),
     jsonb_build_object('t', v.dur,'kind','submit','label','Submitted'))),
 false, true, now() - (v.age || ' hours')::interval
FROM (VALUES
 ('00000000-0000-4000-8000-000000000004','SP-2MQ8LA',8,26,86,8,7,6,5,'Correct on every test; style is plain but sound.','Grouped with an object, filtered bad rows, sorted at the end.',980,760,88,9,1.31,'90'),
 ('00000000-0000-4000-8000-000000000005','SP-6RN1ZE',7,21,74,7,5,5,4,'Solid core logic; misses the rounding case.','Used forEach and an object map.',860,640,52,8,1.07,'80'),
 ('00000000-0000-4000-8000-000000000006','SP-4HD7PC',7,27,80,8,6,7,6,'Clean and readable; one tie-break case fails.','Handled cancelled orders first, then totals.',1040,702,77,10,1.25,'70'),
 ('00000000-0000-4000-8000-000000000007','SP-8YF3KT',5,20,58,5,4,6,5,'Works for simple input; several edge cases fail.','Did the basic version, ran out of time for edge cases.',1310,588,64,7,0.98,'60'),
 ('00000000-0000-4000-8000-000000000008','SP-5GJ2WN',7,24,77,7,6,6,5,'Good logic with small gaps in edge handling.','Wrote the loop first then fixed failing tests one by one.',1195,731,102,9,1.36,'50'),
 ('00000000-0000-4000-8000-000000000009','SP-1VC6SB',6,19,64,6,4,5,4,'Mostly correct; text amounts and ties not handled.','Summed per customer and sorted by total.',905,611,58,8,1.12,'40')
) AS v(id, code_id, passed, ai, final, c1, c2, c3, c4, summary, note, dur, keys, dels, peak, cv, age);

UPDATE public.submissions SET content_hash = encode(sha256(convert_to(code, 'UTF8')), 'hex') WHERE content_hash = '';

INSERT INTO public.candidate_identities (submission_id, full_name, college, college_tier, email) VALUES
('00000000-0000-4000-8000-000000000001','Asha Kumbhar','Shri Vitthal Institute of Technology, Pandharpur',3,'asha.demo@example.com'),
('00000000-0000-4000-8000-000000000002','Rohan Malhotra','IIT Bombay',1,'rohan.demo@example.com'),
('00000000-0000-4000-8000-000000000003','Karan Shetty','Pune Institute of Computer Technology',2,'karan.demo@example.com'),
('00000000-0000-4000-8000-000000000004','Ishita Rao','NIT Trichy',1,'ishita.demo@example.com'),
('00000000-0000-4000-8000-000000000005','Vikram Sethi','BITS Pilani',1,'vikram.demo@example.com'),
('00000000-0000-4000-8000-000000000006','Sneha Patil','Walchand College of Engineering, Sangli',2,'sneha.demo@example.com'),
('00000000-0000-4000-8000-000000000007','Arjun Nair','Government Engineering College, Thrissur',2,'arjun.demo@example.com'),
('00000000-0000-4000-8000-000000000008','Pooja Yadav','Rajkiya Engineering College, Azamgarh',3,'pooja.demo@example.com'),
('00000000-0000-4000-8000-000000000009','Manoj Kumar','Sri Balaji Polytechnic College, Salem',3,'manoj.demo@example.com');