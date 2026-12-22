// Free-plan watch on Cloudflare (replaces the GitHub workflows busy.yml and limits.yml, so they no longer use the private
// repo's Actions minutes). Two Cron Triggers (wrangler.toml):
//  - every 10 minutes, "busy": people using the app at once (signed-in accounts that reported to Ranks, were reading /
//    listening or synced in the last 5 minutes) and database calls a second (pg_stat_statements, 60 s apart). At LINE
//    (500) an issue "Busy: …" (label `busy`) is opened and assigned to the owner; it closes itself under 80 % of LINE.
//    The same run checks that the app is up (uptime): the web app, the files worker, the edge proxy and Supabase
//    Auth, each tried twice 20 s apart; a check failing both times opens an issue "Down: …" (label `down`), closed
//    when it answers again. (uptime.yml did this on GitHub until the workflows went manual.)
//  - Saturday 06:29 UTC, "report": the week's launch numbers from the anonymous usage counts (views usage_funnel and
//    usage_retention): installs, how many got through onboarding, a first page / lesson, and day-1 / 7 / 30 return
//    rates; posted as one issue "Week report: …" (label `report`), last week's closed.
//  - every hour, "limits": Supabase free plan (database 500 MB, stored files 1 GB, connections, egress pace from the last
//    24 h of gateway logs) and Cloudflare Workers requests today (100,000 a day). One issue per limit (label `limit`) at
//    70 %, a mention at 90 %, closed under 60 %.
// GitHub emails the owner and notifies his phone for an assigned issue or a mention. Read only on Supabase and Cloudflare;
// the readings never leave Cloudflare except in those issues. Secrets (set by .github/workflows/watch.yml):
// SUPABASE_ACCESS_TOKEN, optional SUPABASE_LOGS_TOKEN ("Analytics logs: read", for egress), CF_TOKEN + CF_ACCOUNT_ID
// (analytics), GITHUB_TOKEN (fine-grained, this repo only, Issues: read and write). The same code runs in Node for a
// dry run (watch/run.mjs).

const MB = 1048576;

/** One SQL query through the Supabase Management API; rows as objects. */
export async function sql(env, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${env.PROJECT_REF}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`Supabase query ${r.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- busy ----------

export async function readBusy(env, gapMs = 60000) {
  const calls = async () => {
    try { return Number((await sql(env, 'select coalesce(sum(calls), 0)::bigint as n from extensions.pg_stat_statements'))[0].n); } catch { return NaN; }
  };
  const c1 = await calls(), t1 = Date.now();
  const [p] = await sql(env, `select count(*)::int as people from (
      select user_id from public.rank_players
        where last_report > now() - interval '5 minutes' or live_at > now() - interval '5 minutes'
      union
      select user_id from public.user_docs where updated_at > now() - interval '5 minutes'
    ) s`);
  const [c] = await sql(env, 'select count(*)::int as n from pg_stat_activity where datname = current_database()');
  await sleep(gapMs);
  const c2 = await calls(), t2 = Date.now();
  const rate = Number.isFinite(c1) && Number.isFinite(c2) ? Math.max(0, Math.round((c2 - c1) / ((t2 - t1) / 1000))) : '?';
  return { people: Number(p.people), rate, conns: Number(c.n) };
}

export async function tellBusy(gh, env, { people, rate, conns }) {
  const line = Number(env.LINE || 500);
  const open = await gh.openIssues('busy');
  const now = `${people} people at once, ${rate} database calls a second, ${conns} connections`;
  const actions = [];
  if (people >= line && !open.length) {
    actions.push(['create', `Busy: ${people} people at once`]);
    await gh.create(`Busy: ${people} people at once`, ['busy'],
      `The app is getting busy: ${now}.\n\nThe launch test showed the free Supabase server slows down at about 700 people at once. Nothing is slow yet. To stay ahead of it: Supabase dashboard → project → Settings → Billing → Pro ($25/month), then Settings → Compute and Disk → Small or Medium. Or ask Claude to do the checks with you.\n\nCounted: signed-in accounts that reported progress, were reading or listening, or synced in the last 5 minutes (people not signed in are not counted).\n\nChecked by the Cloudflare worker ayah-studio-watch (watch/watch.js). This issue closes itself once it is back under ${Math.round(line * 0.8)}.`);
  }
  for (const i of open) {
    if (people < line * 0.8) {
      actions.push(['close', i.number]);
      await gh.comment(i.number, `Quieter again: ${now}.`);
      await gh.close(i.number);
    } else if (people >= line * 1.2 && !i.title.includes(`${people}`)) {
      actions.push(['retitle', i.number]);
      await gh.retitle(i.number, `Busy: ${people} people at once`);
    }
  }
  return { summary: `People at once (signed in, last 5 min): ${now}`, actions };
}

// ---------- limits ----------

export async function readLimits(env) {
  const rows = [], notes = [];
  try {
    const [d] = await sql(env, `select pg_database_size(current_database())::bigint as db,
        coalesce((select sum((metadata ->> 'size')::bigint) from storage.objects), 0)::bigint as files,
        (select count(*) from pg_stat_activity)::int as conns,
        current_setting('max_connections')::int as maxc`);
    rows.push(
      { key: 'supabase-db', name: 'Supabase database', used: Number(d.db) / MB, limit: 500, unit: 'MB' },
      { key: 'supabase-files', name: 'Supabase stored files', used: Number(d.files) / MB, limit: 1024, unit: 'MB' },
      { key: 'supabase-conns', name: 'Supabase database connections', used: Number(d.conns), limit: Number(d.maxc), unit: 'connections' },
    );
  } catch (e) { notes.push(`Database: ${e.message}`); }

  try {
    // The Management API has no egress figure: add up the bytes the API gateway sent in the last 24 hours and read it
    // as the month's pace (last day × days in the month). The free plan keeps logs for one day.
    const end = new Date(), start = new Date(end.getTime() - 86400000);
    const q = 'select count(*) as n, sum(cast(h.content_length as int64)) as b from edge_logs cross join unnest(metadata) as m cross join unnest(m.response) as r cross join unnest(r.headers) as h';
    const u = new URL(`https://api.supabase.com/v1/projects/${env.PROJECT_REF}/analytics/endpoints/logs.all`);
    u.searchParams.set('sql', q);
    u.searchParams.set('iso_timestamp_start', start.toISOString());
    u.searchParams.set('iso_timestamp_end', end.toISOString());
    const r = await fetch(u, { headers: { Authorization: `Bearer ${env.SUPABASE_LOGS_TOKEN || env.SUPABASE_ACCESS_TOKEN}` } });
    const d = await r.json().catch(() => ({}));
    const res = d.result || [];
    if (!r.ok || d.error || !res.length) throw new Error(`HTTP ${r.status} ${JSON.stringify(d.error || d.message || '').slice(0, 200)}`);
    const day = (Number(res[0].b) || 0) / 1e9;
    const days = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
    rows.push({ key: 'supabase-egress', name: 'Supabase egress pace this month', used: day * days, limit: 5, unit: 'GB',
      note: `${day.toFixed(2)} GB in the last 24 h, ${res[0].n || 0} requests` });
  } catch (e) { notes.push(`Egress estimate not available (needs SUPABASE_LOGS_TOKEN with "Analytics logs: read"): ${e.message}`); }

  if (env.CF_TOKEN && env.CF_ACCOUNT_ID) {
    try {
      const now = new Date();
      const s = `${now.toISOString().slice(0, 10)}T00:00:00Z`, e = `${now.toISOString().slice(0, 19)}Z`;
      const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.CF_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: 'query($a:String!,$s:Time!,$e:Time!){viewer{accounts(filter:{accountTag:$a}){workersInvocationsAdaptive(limit:1000,filter:{datetime_geq:$s,datetime_leq:$e}){sum{requests} dimensions{scriptName}}}}}',
          variables: { a: env.CF_ACCOUNT_ID, s, e },
        }),
      });
      const d = await r.json();
      if (d.errors?.length) throw new Error(d.errors.map((x) => x.message).join('; ').slice(0, 300));
      const per = {};
      for (const x of d.data.viewer.accounts[0].workersInvocationsAdaptive) per[x.dimensions.scriptName] = (per[x.dimensions.scriptName] || 0) + x.sum.requests;
      rows.push({ key: 'cf-workers', name: 'Cloudflare Workers requests today', used: Object.values(per).reduce((a, b) => a + b, 0), limit: 100000, unit: 'requests',
        note: Object.entries(per).sort().map(([k, v]) => `${k} ${v}`).join(', ') });
    } catch (e) { notes.push(`Cloudflare analytics: ${e.message}`); }
  }
  return { rows, notes };
}

const UPGRADE = {
  'supabase-db': 'Supabase Pro ($25/month) gives an 8 GB database.',
  'supabase-files': 'Supabase Pro ($25/month) gives 100 GB of files.',
  'supabase-egress': 'Supabase Pro ($25/month) gives 250 GB of egress a month. Past 5 GB the free project is limited until the month ends.',
  'supabase-conns': 'Supabase Pro with Small compute or larger gives more connections.',
  'cf-workers': 'Cloudflare Workers Paid ($5/month) gives 10 million requests a month. Past 100,000 a day the proxy answers errors until 00:00 UTC (the app falls back where it can).',
};
const fmt = (n) => (n >= 100 ? Math.round(n).toLocaleString('en') : n.toFixed(1));

export async function tellLimits(gh, env, rows, scale = 1) {
  const lines = ['| Limit | Used | Free plan | % |', '|---|---|---|---|'];
  const open = await gh.openIssues('limit');
  const actions = [];
  for (const r of rows) {
    const used = r.used * scale, pct = Math.round((used / r.limit) * 100);
    lines.push(`| ${r.name} | ${fmt(used)} ${r.unit} | ${fmt(r.limit)} ${r.unit} | ${pct} % |`);
    const tag = `Limit: ${r.name}`;
    const issue = open.find((i) => i.title.startsWith(tag));
    const now = `${fmt(used)} of ${fmt(r.limit)} ${r.unit} (${pct} %)${r.note ? ` · ${r.note}` : ''}`;
    if (pct >= 70 && !issue) {
      actions.push(['create', tag]);
      await gh.create(`${tag} ${pct} %`, ['limit'],
        `${r.name} is at ${now}.\n\nNothing has stopped yet. ${UPGRADE[r.key] || ''}\n\nChecked by the Cloudflare worker ayah-studio-watch (watch/watch.js), every hour.\n\nThis issue says so again at 90 % and closes itself once back under 60 %.`);
    } else if (issue) {
      const was = Number((issue.title.match(/(\d+) %$/) || [])[1] || 0);
      if (pct < 60) {
        actions.push(['close', issue.number]);
        await gh.comment(issue.number, `Back under: ${now}.`);
        await gh.close(issue.number);
      } else if (pct >= 90 && was < 90) {
        actions.push(['mention', issue.number]);
        await gh.retitle(issue.number, `${tag} ${pct} %`);
        await gh.comment(issue.number, `@${env.OWNER} now ${now}: time to upgrade. ${UPGRADE[r.key] || ''}`);
      } else if (Math.abs(pct - was) >= 5) {
        actions.push(['retitle', issue.number]);
        await gh.retitle(issue.number, `${tag} ${pct} %`);
      }
    }
  }
  return { summary: lines.join('\n'), actions };
}

// ---------- uptime ----------

/** What must answer, and how it should look. The proxy only answers allowed origins, so it is asked as the app. */
export function upChecks(env) {
  const app = env.APP_URL || 'https://ayah-studio.brandlift-888.workers.dev/';
  const sb = `https://${env.PROJECT_REF}.supabase.co`;
  return [
    { name: 'Web app', url: app, ok: (r, t) => r.ok && t.includes('<html') },
    { name: 'Files', url: `${env.FILES_URL || 'https://ayah-studio-files.brandlift-888.workers.dev'}/version.json`, ok: (r) => r.ok },
    { name: 'Edge proxy', url: `${env.PROXY_URL || 'https://ayah-studio-pixabay.brandlift-888.workers.dev'}/config`, headers: { Origin: app.replace(/\/$/, '') }, ok: (r) => r.ok },
    { name: 'Sign-in (Supabase Auth)', url: `${sb}/auth/v1/health`, headers: env.SUPABASE_ANON ? { apikey: env.SUPABASE_ANON } : {}, ok: (r) => r.status < 500 },
  ];
}

async function probe(c, ms = 10000) {
  try {
    const r = await fetch(c.url, { headers: { 'User-Agent': 'ayah-studio-watch', ...(c.headers || {}) }, signal: AbortSignal.timeout(ms) });
    const t = await r.text();
    return c.ok(r, t) ? null : `HTTP ${r.status}`;
  } catch (e) { return e.name === 'TimeoutError' ? 'no answer in 10 s' : e.message; }
}

export async function readUp(env, gapMs = 20000) {
  const checks = upChecks(env);
  let errs = await Promise.all(checks.map((c) => probe(c)));
  if (errs.some(Boolean)) {
    await sleep(gapMs);
    errs = await Promise.all(checks.map((c, i) => (errs[i] ? probe(c) : null)));
  }
  return checks.map((c, i) => ({ name: c.name, url: c.url, err: errs[i] }));
}

export async function tellUp(gh, results) {
  const open = await gh.openIssues('down');
  const actions = [];
  for (const r of results) {
    const title = `Down: ${r.name}`;
    const issue = open.find((i) => i.title === title);
    if (r.err && !issue) {
      actions.push(['create', title]);
      await gh.create(title, ['down'], `${r.name} did not answer properly twice, 20 s apart: ${r.err}.\n\n${r.url}\n\nChecked every 10 minutes by the Cloudflare worker ayah-studio-watch (watch/watch.js). This issue closes itself when it answers again.`);
    } else if (!r.err && issue) {
      actions.push(['close', issue.number]);
      await gh.comment(issue.number, 'Answering again.');
      await gh.close(issue.number);
    }
  }
  const down = results.filter((r) => r.err).map((r) => `${r.name} (${r.err})`);
  return { summary: down.length ? `Down: ${down.join(', ')}` : 'Everything answers', actions };
}

// ---------- weekly report ----------

export async function readReport(env) {
  const funnel = await sql(env, `select step, ord, sum(phones)::int as phones from public.usage_funnel
      where install_day between current_date - 7 and current_date - 1 group by step, ord order by ord`);
  const ret = await sql(env, `select
      sum(installs) filter (where install_day between current_date - 8 and current_date - 2)::int as i1,
      sum(day1) filter (where install_day between current_date - 8 and current_date - 2)::int as d1,
      sum(installs) filter (where install_day between current_date - 14 and current_date - 8)::int as i7,
      sum(day7) filter (where install_day between current_date - 14 and current_date - 8)::int as d7,
      sum(installs) filter (where install_day between current_date - 37 and current_date - 31)::int as i30,
      sum(day30) filter (where install_day between current_date - 37 and current_date - 31)::int as d30
    from public.usage_retention`);
  return { funnel, ret: ret[0] || {} };
}

const pct = (a, b) => (b ? `${Math.round((100 * (a || 0)) / b)} %` : '–');

export function reportText({ funnel, ret }) {
  const installs = funnel.find((f) => f.ord === 1)?.phones || 0;
  const rows = funnel.map((f) => `| ${f.step} | ${f.phones} | ${pct(f.phones, installs)} |`);
  return [
    'New phones in the last 7 days, what they did on their first day (anonymous usage counts, no ids):', '',
    '| Step | Phones | Of installs |', '|---|---|---|', ...rows, '',
    'Came back (phones installed in the matching week):', '',
    `- Day 1: ${ret.d1 || 0} of ${ret.i1 || 0} (${pct(ret.d1, ret.i1)})`,
    `- Day 7: ${ret.d7 || 0} of ${ret.i7 || 0} (${pct(ret.d7, ret.i7)})`,
    `- Day 30: ${ret.d30 || 0} of ${ret.i30 || 0} (${pct(ret.d30, ret.i30)})`, '',
    'Only phones with Anonymous usage counts on (the default) are counted; the Kids space is never counted. More detail: the views usage_funnel and usage_retention in the Supabase SQL editor.',
  ].join('\n');
}

export async function tellReport(gh, data, today = new Date()) {
  const actions = [];
  for (const i of await gh.openIssues('report')) { actions.push(['close', i.number]); await gh.close(i.number); }
  const installs = data.funnel.find((f) => f.ord === 1)?.phones || 0;
  const title = `Week report: ${installs} new phones (week to ${today.toISOString().slice(0, 10)})`;
  actions.push(['create', title]);
  await gh.create(title, ['report'], reportText(data));
  return { summary: title, actions };
}

// ---------- GitHub issues ----------

/** Issues on env.REPO with env.GITHUB_TOKEN. `dry` only reads (and logs what it would write). */
export function github(env, dry = false) {
  const api = (path, init = {}) => fetch(`https://api.github.com/repos/${env.REPO}${path}`, {
    ...init,
    headers: { ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}), Accept: 'application/vnd.github+json', 'User-Agent': 'ayah-studio-watch', 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
  }).then(async (r) => {
    if (!r.ok) throw new Error(`GitHub ${init.method || 'GET'} ${path}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.status === 204 ? null : r.json();
  });
  const write = (path, method, body) => (dry ? (console.log('[dry]', method, path, JSON.stringify(body).slice(0, 160)), null) : api(path, { method, body: JSON.stringify(body) }));
  return {
    openIssues: async (label) => (await api(`/issues?state=open&labels=${label}&per_page=50`)).filter((i) => !i.pull_request),
    create: (title, labels, body) => write('/issues', 'POST', { title, labels, body, assignees: [env.OWNER] }),
    comment: (n, body) => write(`/issues/${n}/comments`, 'POST', { body }),
    close: (n) => write(`/issues/${n}`, 'PATCH', { state: 'closed', state_reason: 'completed' }),
    retitle: (n, title) => write(`/issues/${n}`, 'PATCH', { title }),
  };
}

export async function runBusy(env, dry = false) {
  return tellBusy(github(env, dry), env, await readBusy(env, dry ? 5000 : 60000));
}

export async function runUp(env, dry = false) {
  return tellUp(github(env, dry), await readUp(env, dry ? 2000 : 20000));
}

export async function runReport(env, dry = false) {
  return tellReport(github(env, dry), await readReport(env));
}

export async function runLimits(env, dry = false, scale = 1) {
  const { rows, notes } = await readLimits(env);
  const out = await tellLimits(github(env, dry), env, rows, scale);
  return { ...out, notes };
}

export default {
  async scheduled(event, env, ctx) {
    const jobs = event.cron.startsWith('17 ') ? [runLimits(env)]
      : event.cron.startsWith('29 6') ? [runReport(env)]
      : [runBusy(env), runUp(env)];
    for (const job of jobs) ctx.waitUntil(job.then((r) => console.log(r.summary, r.notes || '', JSON.stringify(r.actions)), (e) => console.error('watch failed', e.message)));
  },
  // No public page: the worker only runs on its schedule.
  fetch: () => new Response('Not found', { status: 404 }),
};
