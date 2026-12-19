import { useCallback, useEffect, useRef, useState } from "react";

/* ================================================================
   ProjectDiary.jsx  -  one file, two exports:

     export default ProjectDiary        -> the public "My projects" diary
     export { ProjectDiaryAdmin }       -> your private admin page (/admin)

   It talks to your own server (/api/projects ...). No Supabase needed.
   ================================================================ */
const API = "/api";
const FLIP_MS = 900;

/* ---------------- helpers ---------------- */
const pad = (n) => String(n).padStart(2, "0");
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);
/* images may also be files uploaded to your own server */
const safeImg = (u) => (safeUrl(u) || (/^\/api\/uploads\/[\w.-]+$/.test(u || "") ? u : null));
function formatDate(value, options) {
  if (!value) return "";
  return new Date(value + "T00:00:00Z")
    .toLocaleDateString("en-GB", { ...options, timeZone: "UTC" })
    .toUpperCase();
}
const monthYear = (d) => formatDate(d, { month: "long", year: "numeric" });

function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

function useProjects() {
  const [state, setState] = useState({ status: "loading", projects: [] });
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/projects`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((rows) => setState({ status: rows.length ? "ready" : "empty", projects: rows }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("ProjectDiary: could not load projects.", err);
        setState({ status: "error", projects: [] });
      });
    return () => controller.abort();
  }, []);
  return state;
}

/* ================================================================
   PUBLIC DIARY
   ================================================================ */
function Preview({ project, number }) {
  const [broken, setBroken] = useState(false);
  const src = safeImg(project.image_url);
  const dark = ["#282b50"].includes((project.preview_color || "").toLowerCase());
  return (
    <figure className="pd-figure">
      <div className="pd-preview" style={{ background: project.preview_color || "#d8e1cf" }}>
        {src && !broken ? (
          <img src={src} alt={`${project.title} preview`} onError={() => setBroken(true)} />
        ) : (
          <span style={{ color: dark ? "#f4eedc" : "#24302c" }}>{project.title}</span>
        )}
      </div>
      <figcaption className="pd-mono">FIG. {pad(number)} / PROJECT PREVIEW</figcaption>
    </figure>
  );
}

function LeftContent({ p, n }) {
  return (
    <>
      <span className="pd-ribbon" />
      <p className="pd-label pd-mono">ENTRY {pad(n)} / {(p.category || "Project").toUpperCase()}</p>
      <p className="pd-month">{monthYear(p.project_date)}</p>
      <p className="pd-mono pd-dated">
        DATED {formatDate(p.project_date, { day: "2-digit", month: "short", year: "numeric" })}
      </p>
      <Preview key={p.id} project={p} number={n} />
    </>
  );
}

function RightContent({ p, n, total }) {
  const demo = safeUrl(p.demo_url);
  const repo = safeUrl(p.repo_url);
  const tools = (p.tools || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 6);
  return (
    <>
      <p className="pd-label pd-journal pd-mono">FROM THE PROJECT JOURNAL</p>
      <h3>{p.title}</h3>
      {p.summary && <p className="pd-summary">{p.summary}</p>}
      {p.notes && (
        <>
          <p className="pd-notes-label pd-mono">PROJECT NOTES</p>
          <p className="pd-notes">{p.notes}</p>
        </>
      )}
      {tools.length > 0 && (
        <ul className="pd-tools" aria-label="Built with">
          {tools.map((t) => <li key={t} className="pd-mono">{t.toUpperCase()}</li>)}
        </ul>
      )}
      <div className="pd-demo">
        {demo && <a href={demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
        {repo && <a className="pd-alt" href={repo} target="_blank" rel="noreferrer">Source ↗</a>}
        {!demo && !repo && (
          <>
            <span>Live demo ↗</span>
            <small className="pd-mono">URL NOT ADDED</small>
          </>
        )}
      </div>
      <p className="pd-folio pd-mono">PAGE {pad(n)} OF {pad(total)}</p>
    </>
  );
}

function Corner({ cls }) {
  return (
    <svg className={`pd-orn pd-corner ${cls}`} viewBox="0 0 60 60" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 58V14C2 7.4 7.4 2 14 2h44" strokeWidth="1.7" />
      <path d="M9 52V18c0-5.5 3.5-9 9-9h34" strokeWidth="1" />
      <path d="M17 17h14c6 0 9 4 9 8s-3 7-7 7-6-3-5-6" strokeWidth="1.400" />
      <path d="M17 17v14c0 6 4 9 8 9s7-3 7-7-3-6-6-5" strokeWidth="1.400" />
      <circle cx="14" cy="14" r="2" fill="currentColor" stroke="none" />
      <circle cx="47" cy="9" r="1.200" fill="currentColor" stroke="none" />
      <circle cx="9" cy="47" r="1.200" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CoverArt({ year, image }) {
  if (image) {
    return (
      <div className="pd-cover pd-photo" style={{ backgroundImage: `url("${image}")` }} role="img" aria-label="Project diary cover" />
    );
  }
  return (
    <div className="pd-cover">
      <span className="pd-pages" />
      <span className="pd-groove" />
      <span className="pd-stitch" />
      <span className="pd-frame" />
      <Corner cls="tl" /><Corner cls="tr" /><Corner cls="bl" /><Corner cls="br" />

      <svg className="pd-orn pd-crest" viewBox="0 0 220 64" fill="none" stroke="currentColor"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M110 6l8 10-8 10-8-10z" fill="currentColor" strokeWidth="1" />
        <g id="pdc"><path d="M102 16C92 16 86 9 76 9c-8 0-12 6-8 11 3.500 4 9.500 2 9-2" strokeWidth="1.500" />
          <path d="M76 9C62 9 58 25 42 25H10" strokeWidth="1.400" />
          <path d="M92 24c-8 2-12 8-22 8-6 0-10-3-9-7" strokeWidth="1.200" /></g>
        <g transform="translate(220 0) scale(-1 1)"><path d="M102 16C92 16 86 9 76 9c-8 0-12 6-8 11 3.500 4 9.500 2 9-2" strokeWidth="1.500" />
          <path d="M76 9C62 9 58 25 42 25H10" strokeWidth="1.400" />
          <path d="M92 24c-8 2-12 8-22 8-6 0-10-3-9-7" strokeWidth="1.200" /></g>
        <path d="M104 31h12" strokeWidth="1" />
      </svg>

      <span className="pd-series pd-deboss pd-mono">PORTFOLIO / 02</span>
      <span className="pd-name pd-deboss">Project Diary</span>
      <svg className="pd-orn pd-rule" viewBox="0 0 200 20" fill="none" stroke="currentColor"
        strokeLinecap="round" aria-hidden="true">
        <path d="M6 10h82M112 10h82" strokeWidth="1" />
        <path d="M100 3l7 7-7 7-7-7z" fill="currentColor" strokeWidth="1" />
        <path d="M88 10c-4-5-9-5-11 0M112 10c4-5 9-5 11 0" strokeWidth="1.200" />
      </svg>

      <span className="pd-strap">
        <span className="pd-strapedge" />
        <span className="pd-lock">
          <i className="pd-knob" />
          <span className="pd-wheels">{String(year).slice(-3).split("").map((d, i) => <b key={i}>{d}</b>)}</span>
        </span>
      </span>

      <span className="pd-motto pd-deboss">Things I’ve designed<br />&amp; built, kept close</span>
      <span className="pd-imprint pd-deboss pd-mono">VOL. 01 &nbsp;/&nbsp; {year}</span>
      <svg className="pd-orn pd-rule pd-rule2" viewBox="0 0 200 20" fill="none" stroke="currentColor"
        strokeLinecap="round" aria-hidden="true">
        <path d="M30 10h56M114 10h56" strokeWidth="1" />
        <path d="M100 5l5 5-5 5-5-5z" fill="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}

/* theme: "dark" (default) or "light" - pass your portfolio's current theme */
export default function ProjectDiary({ theme = "dark", coverImage = null }) {
  const { status, projects } = useProjects();
  const mobile = useMedia("(max-width: 700px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [page, setPage] = useState(0); // 0 = closed cover, 1..n = entries
  const [anim, setAnim] = useState(null); // { kind, from, to, id }

  const total = projects.length;
  const year = (projects[total - 1]?.project_date || "").slice(0, 4) || new Date().getFullYear();
  const shown = anim ? anim.to : page;
  const project = shown > 0 ? projects[shown - 1] : null;

  useEffect(() => {
    if (!anim) return;
    const t = setTimeout(() => { setPage(anim.to); setAnim(null); }, FLIP_MS + 60);
    return () => clearTimeout(t);
  }, [anim]);

  const go = useCallback((to) => {
    if (anim || to < 0 || to > total || to === page) return;
    if (reduced) { setPage(to); return; }
    const kind = page === 0 ? "open" : to === 0 ? "close" : to > page ? "next" : "prev";
    setAnim({ kind, from: page, to, id: Date.now() });
  }, [anim, page, total, reduced]);

  function onKeyDown(e) {
    if (e.key === "ArrowRight") go(page === total ? 0 : page + 1);
    if (e.key === "ArrowLeft") go(page - 1);
    if (e.key === "Escape") go(0);
  }

  const L = (i) => <div className="pd-leaf pd-left"><LeftContent p={projects[i - 1]} n={i} /></div>;
  const R = (i) => <div className="pd-leaf pd-right"><RightContent p={projects[i - 1]} n={i} total={total} /></div>;
  const S = (i) => (
    <div className="pd-solo">
      <div className="pd-left"><LeftContent p={projects[i - 1]} n={i} /></div>
      <div className="pd-right"><RightContent p={projects[i - 1]} n={i} total={total} /></div>
    </div>
  );
  const cover = <CoverArt year={year} image={coverImage} />;

  let scene;
  if (!mobile) {
    let baseL = null, baseR = null, front = null, back = null, flipCls = "is-idle";
    if (!anim) {
      if (page === 0) front = cover; else { baseL = L(page); baseR = R(page); flipCls = ""; }
    } else if (anim.kind === "next") {
      baseL = L(anim.from); baseR = R(anim.to); front = R(anim.from); back = L(anim.to); flipCls = "is-next";
    } else if (anim.kind === "prev") {
      baseL = L(anim.to); baseR = R(anim.from); front = R(anim.to); back = L(anim.from); flipCls = "is-prev";
    } else if (anim.kind === "open") {
      baseR = R(anim.to); front = cover; back = L(anim.to); flipCls = "is-open";
    } else {
      baseR = R(anim.from); front = cover; back = L(anim.from); flipCls = "is-close";
    }
    const closedIdle = !anim && page === 0;
    const bookCls = ["pd-book", closedIdle || anim?.kind === "open" || anim?.kind === "close" ? "has-shift" : "",
      closedIdle ? "is-closed" : "", anim ? `anim-${anim.kind}` : ""].join(" ");
    scene = (
      <div className={bookCls}>
        <div className="pd-binding" />
        <div className="pd-cell pd-cellL">{baseL}</div>
        <div className="pd-cell pd-cellR">{baseR}</div>
        {(front || back) && (
          <div
            key={anim ? anim.id : "idle"}
            className={`pd-flip ${flipCls}`}
            {...(closedIdle && total ? {
              role: "button", tabIndex: 0, "aria-label": "Open project diary",
              onClick: () => go(1),
              onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(1); } },
            } : {})}
          >
            <div className="pd-face pd-front">{front}<i className="pd-shade" /></div>
            <div className="pd-face pd-back">{back}<i className="pd-shade" /></div>
          </div>
        )}
      </div>
    );
  } else {
    const mcover = (cls) => <div className={`pd-mcover ${cls || ""}`}>{cover}</div>;
    if (!anim) {
      scene = page === 0
        ? <div className="pd-mbook" onClick={() => total && go(1)} role="button" tabIndex={0}
            aria-label="Open project diary" onKeyDown={(e) => { if (e.key === "Enter") go(1); }}>{mcover()}</div>
        : <div className="pd-mbook">{S(page)}</div>;
    } else if (anim.kind === "open" || anim.kind === "close") {
      const o = anim.kind === "open";
      scene = (
        <div className="pd-mbook">
          <div className={o ? "pd-fade-in" : "pd-fade-out"}>{S(o ? anim.to : anim.from)}</div>
          {mcover(o ? "m-open" : "m-close")}
        </div>
      );
    } else {
      const n = anim.kind === "next";
      scene = (
        <div className="pd-mbook">
          {S(n ? anim.to : anim.from)}
          <div className={`pd-mflip ${n ? "is-next" : "is-prev"}`}>
            <div className="pd-face pd-front">{S(n ? anim.from : anim.to)}<i className="pd-shade" /></div>
            <div className="pd-face pd-back pd-blank"><i className="pd-shade" /></div>
          </div>
        </div>
      );
    }
  }

  const message = {
    loading: "LOADING PROJECTS…",
    empty: "NO PROJECTS ADDED YET",
    error: "PROJECTS COULD NOT BE LOADED. PLEASE REFRESH.",
    ready: "",
  }[status];

  return (
    <section id="work" className="pd" data-theme={theme} onKeyDown={onKeyDown} aria-labelledby="pd-title">
      <style>{CSS}</style>
      <div className="pd-wrap">
        <header className="pd-header">
          <div>
            {/* <p className="pd-eyebrow pd-mono">02 / THE PROJECT ARCHIVE</p> */}
            <h2 id="pd-title"><i>My projects :-</i></h2>
          </div>
          <div className="pd-intro">
            {/* <p className="pd-mono">PORTFOLIO / VOL. 01</p> */}
            <p>A diary of things I’ve designed and built.</p>
          </div>
        </header>

        <div className="pd-stage">
          {/* <div className="pd-bar pd-top pd-mono"><span>VOL. 01 / WORK DIARY</span><span>{year}</span></div> */}
          <div className="pd-scene" aria-live="polite">{scene}</div>
          {/* <div className="pd-bar pd-bottom pd-mono">
            <span>{project ? `OPEN / ${monthYear(project.project_date)}` : "CLOSED / LEATHER BINDING"}</span>
            <span>{project ? `${pad(shown)} / ${pad(total)}` : `${total} ENTRIES`}</span>
          </div> */}
        </div>

        <nav className="pd-nav" aria-label="Diary pages">
          {page === 0 && !anim ? (
            <button className="pd-primary" onClick={() => go(1)} disabled={!total}>Open diary ↗</button>
          ) : (
            <>
              <button onClick={() => go(page - 1)} disabled={!!anim}>{page === 1 ? "← Cover" : "← Previous"}</button>
              <span className="pd-mono">{pad(shown)} / {pad(total)}</span>
              <button className="pd-primary" onClick={() => go(page === total ? 0 : page + 1)} disabled={!!anim}>
                {page === total ? "Close diary" : "Next page →"}
              </button>
            </>
          )}
           
        </nav>
        {message && <p className="pd-status pd-mono" role="status">{message}</p>}
      </div>
    </section>
  );
}

/* ================================================================
   ADMIN PAGE  (sign in, add / edit / hide / delete projects, upload images)
   Show it on any route, e.g.  <ProjectDiaryAdmin />
   ================================================================ */
const SK = "pd_admin_session";
const loadSession = () => { try { return JSON.parse(sessionStorage.getItem(SK) || "null"); } catch { return null; } };
const saveSession = (s) => { try { s ? sessionStorage.setItem(SK, JSON.stringify(s)) : sessionStorage.removeItem(SK); } catch {} };

async function request(method, path, { token, body, raw, type } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (raw) headers["Content-Type"] = type;
  let r;
  try {
    r = await fetch(`${API}/${path}`, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  } catch {
    throw new Error("Could not reach the server.");
  }
  const j = r.status === 204 ? null : await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.error || `Request failed (${r.status})`), { status: r.status });
  return j;
}
const toSession = (j) => ({
  access_token: j.access_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000 - 30000, email: j.email || "",
});

const EMPTY = () => ({
  title: "", category: "", project_date: new Date().toISOString().slice(0, 10), summary: "", notes: "",
  tools: "", image_url: "", demo_url: "", repo_url: "", preview_color: "#d8e1cf", published: true,
});

export function ProjectDiaryAdmin({ homeHref = "/" }) {
  const [session, setSession] = useState(loadSession);
  const sessionRef = useRef(session);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY());
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null); // { type, text }
  const [login, setLogin] = useState({ email: "", password: "" });

  const persist = (s) => { sessionRef.current = s; setSession(s); saveSession(s); };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function token() {
    const s = sessionRef.current;
    if (!s || Date.now() > s.expires_at) { persist(null); throw new Error("Session expired. Please sign in again."); }
    return s.access_token;
  }
  async function db(method, path, body) {
    try {
      return await request(method, path, { token: await token(), body });
    } catch (err) {
      if (err.status === 401) { persist(null); throw new Error("Session expired. Please sign in again."); }
      throw err;
    }
  }

  const load = useCallback(async () => {
    try { setRows(await db("GET", "admin/projects")); }
    catch (e) { setNote({ type: "err", text: e.message }); }
    // eslint-disable-next-line
  }, []);
  useEffect(() => { if (session) load(); }, [session ? "in" : "out"]); // eslint-disable-line

  async function signIn(e) {
    e.preventDefault(); setBusy(true); setNote(null);
    try { persist(toSession(await request("POST", "admin/login", { body: login }))); setLogin({ email: "", password: "" }); }
    catch (err) { setNote({ type: "err", text: err.message }); }
    setBusy(false);
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setNote({ type: "err", text: "Use a PNG, JPG or WebP image." });
    if (file.size > 3 * 1024 * 1024) return setNote({ type: "err", text: "Image must be under 3 MB." });
    setBusy(true); setNote(null);
    try {
      const j = await request("POST", "admin/upload", { token: await token(), raw: file, type: file.type });
      setForm((f) => ({ ...f, image_url: j.url }));
      setNote({ type: "ok", text: "Image uploaded. Now save the project." });
    } catch (err) { setNote({ type: "err", text: err.message }); }
    setBusy(false);
  }

  async function save(e) {
    e.preventDefault(); setNote(null);
    const f = form;
    if (!f.title.trim()) return setNote({ type: "err", text: "Title is required." });
    if (!f.project_date) return setNote({ type: "err", text: "Date is required." });
    for (const k of ["image_url", "demo_url", "repo_url"])
      if (f[k].trim() && !(k === "image_url" ? safeImg : safeUrl)(f[k].trim())) return setNote({ type: "err", text: "Links must start with https://" });
    const clean = (v) => (v.trim() ? v.trim() : null);
    const payload = {
      title: f.title.trim(), category: clean(f.category), project_date: f.project_date, summary: clean(f.summary),
      notes: clean(f.notes), tools: clean(f.tools), image_url: clean(f.image_url), demo_url: clean(f.demo_url),
      repo_url: clean(f.repo_url), preview_color: f.preview_color || "#d8e1cf", published: f.published,
    };
    setBusy(true);
    try {
      if (editId) await db("PATCH", `admin/projects/${editId}`, payload);
      else await db("POST", "admin/projects", payload);
      setNote({ type: "ok", text: editId ? "Project updated." : "Project added to the diary." });
      setForm(EMPTY()); setEditId(null); await load();
    } catch (err) { setNote({ type: "err", text: err.message }); }
    setBusy(false);
  }

  async function remove(row) {
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
    try { await db("DELETE", `admin/projects/${row.id}`); if (editId === row.id) { setForm(EMPTY()); setEditId(null); } await load(); }
    catch (err) { setNote({ type: "err", text: err.message }); }
  }
  async function toggle(row) {
    try { await db("PATCH", `admin/projects/${row.id}`, { published: !row.published }); await load(); }
    catch (err) { setNote({ type: "err", text: err.message }); }
  }
  function edit(row) {
    setEditId(row.id); setNote(null);
    setForm({ ...EMPTY(), ...Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v ?? (k === "published" ? true : "")])) });
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  }

  const shell = (children) => (<main className="pda"><style>{ADMIN_CSS}</style><div className="pda-wrap">{children}</div></main>);

  if (!session) {
    return shell(
      <form className="pda-card pda-login" onSubmit={signIn}>
        <p className="pda-mono">PROJECT DIARY / ADMIN</p>
        <h1>Sign in</h1>
        <label>Email<input type="email" required autoComplete="username" value={login.email}
          onChange={(e) => setLogin({ ...login, email: e.target.value })} /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={login.password}
          onChange={(e) => setLogin({ ...login, password: e.target.value })} /></label>
        {note && <p className={`pda-note ${note.type}`} role="alert">{note.text}</p>}
        <button className="pda-btn pda-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <a className="pda-link" href={homeHref}>← Back to site</a>
      </form>
    );
  }

  return shell(
    <>
      <header className="pda-head">
        <div>
          <p className="pda-mono">PROJECT DIARY / ADMIN</p>
          <h1>Manage projects</h1>
        </div>
        <div className="pda-who">
          <span className="pda-mono">{session.email}</span>
          <a className="pda-link" href={homeHref}>View site</a>
          <button className="pda-btn" onClick={() => { persist(null); setRows([]); }}>Sign out</button>
        </div>
      </header>

      {note && <p className={`pda-note ${note.type}`} role="status">{note.text}</p>}

      <div className="pda-grid">
        <form className="pda-card" onSubmit={save}>
          <h2>{editId ? "Edit project" : "Add a project"}</h2>
          <p className="pda-help">Everything here appears on a page of the diary. The date becomes the page heading, and pages are ordered by date.</p>

          <label>Title *<input value={form.title} onChange={set("title")} maxLength={80} placeholder="Fieldnotes" /></label>
          <div className="pda-row">
            <label>Category<input value={form.category} onChange={set("category")} maxLength={40} placeholder="Product design" /></label>
            <label>Date *<input type="date" value={form.project_date} onChange={set("project_date")} /></label>
          </div>
          <label>One-line summary<input value={form.summary} onChange={set("summary")} maxLength={120} placeholder="A weekly planner that makes room for focused work." /></label>
          <label>Project notes <small>{form.notes.length}/500</small>
            <textarea rows={5} value={form.notes} onChange={set("notes")} maxLength={500} placeholder="What it is, what you did, what you learned." /></label>
          <label>Tools used <small>comma separated, max 6</small><input value={form.tools} onChange={set("tools")} maxLength={100} placeholder="Figma, React, Supabase" /></label>

          <div className="pda-upload">
            <label>Preview image
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={busy} /></label>
            <small>PNG, JPG or WebP, under 3 MB. Wide images (about 16:9) look best.</small>
            <label>…or paste an image link<input value={form.image_url} onChange={set("image_url")} placeholder="https://" /></label>
            {safeImg(form.image_url) && <img className="pda-thumb" src={form.image_url} alt="Preview" />}
          </div>

          <div className="pda-row">
            <label>Live demo link<input value={form.demo_url} onChange={set("demo_url")} placeholder="https://" /></label>
            <label>Source code link<input value={form.repo_url} onChange={set("repo_url")} placeholder="https://github.com/…" /></label>
          </div>
          <div className="pda-row">
            <label>Placeholder colour <small>shown if there is no image</small>
              <input type="color" value={form.preview_color} onChange={set("preview_color")} /></label>
            <label className="pda-check"><input type="checkbox" checked={form.published} onChange={set("published")} />
              Published (untick to keep as a draft)</label>
          </div>

          <div className="pda-actions">
            <button className="pda-btn pda-primary" disabled={busy}>{busy ? "Saving…" : editId ? "Save changes" : "Add to diary"}</button>
            {editId && <button type="button" className="pda-btn" onClick={() => { setForm(EMPTY()); setEditId(null); setNote(null); }}>Cancel edit</button>}
          </div>
        </form>

        <section className="pda-card">
          <h2>Your projects <small>{rows.length}</small></h2>
          {rows.length === 0 && <p className="pda-help">Nothing yet. Add your first project.</p>}
          <ul className="pda-list">
            {rows.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>{r.title}</strong>
                  <span className="pda-mono">{formatDate(r.project_date, { day: "2-digit", month: "short", year: "numeric" })}{r.category ? ` / ${r.category.toUpperCase()}` : ""}</span>
                  {!r.published && <em>DRAFT</em>}
                </div>
                <div className="pda-rowbtns">
                  <button className="pda-btn" onClick={() => edit(r)}>Edit</button>
                  <button className="pda-btn" onClick={() => toggle(r)}>{r.published ? "Hide" : "Publish"}</button>
                  <button className="pda-btn pda-danger" onClick={() => remove(r)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/* ================================================================
   STYLES
   ================================================================ */
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=Inter:wght@400;600&family=Playfair+Display:ital@0;1&display=swap');`;

const CSS = `${FONTS}
.pd{
  --bg:#12120f; --glow:#352b22; --text:#f4eedc; --muted:#c9c0ae; --accent:#f0cc85;
  --stage-a:#322a21; --stage-b:#1b1d19; --line:rgba(240,204,133,.2);
  --leather:radial-gradient(ellipse 80% 55% at 32% 22%,rgba(255,255,255,.17),rgba(255,255,255,0) 70%),linear-gradient(100deg,#561323 0%,#7a2135 16%,#8d2a3f 46%,#76202f 78%,#4c101c 100%);
  --bind:linear-gradient(90deg,#3f0f1b,#661a2c 50%,#3a0d18);
  --foil:#cc9d6f; --cw:324px; --dur:${FLIP_MS}ms; --ease:cubic-bezier(.645,.045,.355,1);
  --paper:#fff4dc; --paper-shade:#d9bd98; --ink:#302221; --ink-soft:#674a48; --ink-accent:#601f36;
  background:linear-gradient(105deg,var(--bg) 40%,var(--glow) 100%);
  color:var(--text); padding:64px 24px; font-family:Inter,system-ui,sans-serif;
}
.pd[data-theme="light"]{
  --bg:#faf6ea; --glow:#f0e2c6; --text:#25221c; --muted:#615a4d; --accent:#8a5a12;
  --stage-a:#f6ead0; --stage-b:#e6dcc4; --line:rgba(90,70,30,.2);
}
.pd *{box-sizing:border-box;margin:0;padding:0}
.pd-wrap{max-width:1312px;margin:0 auto}
.pd-mono{font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.07em;line-height:1.5}
.pd h2,.pd h3,.pd-month,.pd-name{font-family:'Playfair Display',Georgia,serif;font-weight:400}

.pd-header{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:36px}
.pd-eyebrow{color:var(--accent);font-size:11px}
.pd-eyebrow::before{content:"";display:inline-block;width:28px;height:2px;background:var(--accent);vertical-align:middle;margin-right:12px}
.pd h2{font-size:clamp(44px,6vw,78px);line-height:1.1;color:var(--text)}
.pd-intro{text-align:right;color:var(--muted);display:grid;gap:36px}
.pd-intro .pd-mono{color:var(--accent)}

.pd-stage{padding:0 16px;
  background:radial-gradient(ellipse at top left,var(--stage-a),var(--stage-b) 75%)}
.pd-bar{display:flex;justify-content:space-between;gap:12px;padding:14px 0 12px;color:var(--muted)}
.pd-top{border-bottom:1px solid var(--line)}
.pd-bottom{border-top:1px solid var(--line)}
.pd-scene{min-height:560px;display:flex;align-items:center;justify-content:center;padding:30px 0;overflow-x:clip}

/* ---- open book ---- */
.pd-book{position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(826px,100%);padding:6px 7px 12px;
  border-radius:13px;perspective:2400px}
.pd-binding{position:absolute;inset:0;border-radius:13px;background:var(--bind);box-shadow:4px 18px 30px rgba(0,0,0,.5)}
.pd-cell{position:relative;display:flex;min-height:480px;min-width:0}
.pd-cell>.pd-leaf{flex:1}
.pd-leaf{position:relative;display:flex;flex-direction:column;min-width:0;color:var(--ink);
  border-radius:8px;box-shadow:0 4px 0 #b99a6c;overflow-wrap:anywhere}
.pd-left{padding:23px 29px;background:linear-gradient(90deg,var(--paper),#fff6e1 84%,var(--paper-shade))}
.pd-right{padding:25px 29px 14px 34px;background:linear-gradient(90deg,var(--paper-shade),#faedd2 11%,#fff6e0 44%,#f9e9ca)}
.pd-left .pd-mono,.pd-right .pd-mono{color:var(--ink-soft);font-size:9px}
.pd-label{color:var(--ink-accent)!important;padding-bottom:9px;border-bottom:1px solid #c9af91}
.pd-ribbon{position:absolute;top:-4px;right:22px;width:19px;height:37px;border-radius:2px;
  background:linear-gradient(90deg,#7b2c41,#9a3a4f 70%,#68243c);box-shadow:4px 2px 3px rgba(62,27,33,.25)}
.pd-month{font-size:30px;margin-top:11px;line-height:1.15;text-transform:uppercase}
.pd-dated{margin-top:2px}
.pd-figure{margin-top:14px}
.pd-preview{aspect-ratio:348/196;border-radius:4px;border:1px solid rgba(127,85,83,.25);display:grid;place-items:center;overflow:hidden}
.pd-preview img{width:100%;height:100%;object-fit:contain}
.pd-preview span{font-family:'Playfair Display',serif;font-size:30px;text-align:center}
.pd-figure figcaption{margin-top:9px}
.pd-right h3{font-size:clamp(34px,4.5vw,49px);line-height:1.1;margin-top:16px}
.pd-summary{font-weight:600;font-size:15px;line-height:1.4;margin-top:12px;padding-bottom:14px;border-bottom:1px solid #d2b79a}
.pd-notes-label{color:var(--ink-accent)!important;margin-top:11px}
.pd-notes{font-size:14px;line-height:1.45;color:var(--ink-soft);margin-top:7px}
.pd-tools{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.pd-tools li{border:1px solid #cdb08f;border-radius:999px;padding:2px 9px;background:rgba(255,255,255,.35)}
.pd-demo{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin-top:auto;padding-top:16px}
.pd-demo a,.pd-demo span{height:44px;display:inline-flex;align-items:center;padding:0 22px;border-radius:5px;
  font-size:12px;font-weight:600;border:1px solid #d8c3ab;text-decoration:none}
.pd-demo a{background:var(--ink-accent);color:#fff6e8;border-color:var(--ink-accent)}
.pd-demo a.pd-alt{background:#f9f0e3;color:var(--ink-accent);border-color:#d8c3ab}
.pd-demo span{color:#765c53;background:#f9f0e3}
.pd-folio{text-align:right;border-top:1px solid #c9af91;margin-top:14px;padding-top:7px}

/* ---- the turning page ---- */
.pd-flip{position:absolute;top:6px;bottom:12px;left:50%;right:7px;z-index:3;
  transform-style:preserve-3d;transform-origin:left center}
.pd-face{position:absolute;inset:0;display:flex;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.pd-face>.pd-leaf{flex:1}
.pd-back{transform:rotateY(180deg)}
.pd-shade{position:absolute;inset:0;border-radius:8px;pointer-events:none;opacity:0;
  background:linear-gradient(90deg,rgba(35,12,8,.6),rgba(35,12,8,0) 75%)}
.pd-back .pd-shade{background:linear-gradient(270deg,rgba(35,12,8,.6),rgba(35,12,8,0) 75%)}
.pd-flip.is-idle{transform:rotateX(2deg) rotateY(-10deg);cursor:pointer;transition:transform .35s var(--ease)}
.pd-flip.is-idle:hover{transform:rotateX(2deg) rotateY(-16deg)}
.pd-flip.is-next{animation:pd-flipnext var(--dur) var(--ease) forwards}
.pd-flip.is-prev{animation:pd-flipprev var(--dur) var(--ease) forwards}
.pd-flip.is-open{animation:pd-flipopen var(--dur) var(--ease) forwards}
.pd-flip.is-close{animation:pd-flipclose var(--dur) var(--ease) forwards}
.pd-flip:not(.is-idle) .pd-shade{animation:pd-shade var(--dur) ease-in-out}
.pd-flip:focus-visible{outline:2px solid var(--accent);outline-offset:6px;border-radius:13px}
@keyframes pd-flipnext{from{transform:rotateY(0)}to{transform:rotateY(-180deg)}}
@keyframes pd-flipprev{from{transform:rotateY(-180deg)}to{transform:rotateY(0)}}
@keyframes pd-flipopen{from{transform:rotateX(2deg) rotateY(-10deg)}to{transform:rotateY(-180deg)}}
@keyframes pd-flipclose{from{transform:rotateY(-180deg)}to{transform:rotateX(2deg) rotateY(-10deg)}}
@keyframes pd-shade{0%,100%{opacity:0}50%{opacity:.7}}

/* closed / opening / closing: slide the book so the cover sits centred */
.pd-book{--shift:calc(var(--cw) / -2)}
.pd-book.is-closed{transform:translateX(var(--shift))}
.pd-book.is-closed .pd-binding{opacity:0}
.pd-book.anim-open{animation:pd-unshift var(--dur) var(--ease) forwards}
.pd-book.anim-close{animation:pd-shift var(--dur) var(--ease) forwards}
.pd-book.anim-open .pd-binding,.pd-book.anim-open .pd-cellR>.pd-leaf{animation:pd-late var(--dur) linear both}
.pd-book.anim-close .pd-binding,.pd-book.anim-close .pd-cellR>.pd-leaf{animation:pd-early var(--dur) linear both}
@keyframes pd-unshift{from{transform:translateX(var(--shift))}to{transform:none}}
@keyframes pd-shift{from{transform:none}to{transform:translateX(var(--shift))}}
@keyframes pd-late{0%,18%{opacity:0}45%,100%{opacity:1}}
@keyframes pd-early{0%,55%{opacity:1}82%,100%{opacity:0}}

/* ---- vintage wine-red leather cover with pressed ornaments and a combination lock ---- */
.pd-cover{position:absolute;left:0;top:0;bottom:0;width:var(--cw);isolation:isolate;color:#37091a;
  border-radius:7px 10px 10px 7px;background:var(--leather);
  border:1px solid rgba(255,170,170,.14);
  box-shadow:inset 1px 0 0 rgba(255,255,255,.1),inset 5px 0 8px -3px rgba(255,255,255,.14),
    inset -7px 0 12px -4px rgba(0,0,0,.45),inset 0 -10px 16px -6px rgba(0,0,0,.4),inset 0 8px 12px -6px rgba(255,255,255,.12),
    16px 24px 30px -4px rgba(0,0,0,.6),4px 6px 8px rgba(0,0,0,.3)}
.pd-cover::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='l' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.62' numOctaves='3' seed='4' stitchTiles='stitch' result='t'/><feDiffuseLighting in='t' lighting-color='%23ffffff' surfaceScale='2.2'><feDistantLight azimuth='225' elevation='56'/></feDiffuseLighting></filter><rect width='100%' height='100%' filter='url(%23l)'/></svg>");background-size:260px 260px;mix-blend-mode:multiply;opacity:.62}
.pd-cover::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,0) 28%,rgba(0,0,0,0) 64%,rgba(0,0,0,.3) 100%)}
.pd-cover.pd-photo{background-size:cover;background-position:center}
.pd-cover.pd-photo::before,.pd-cover.pd-photo::after{display:none}
.pd-pages{position:absolute;right:-9px;top:5px;bottom:5px;width:9px;z-index:-1;border-radius:0 3px 3px 0;
  background:repeating-linear-gradient(90deg,#f6ecd0 0 1px,#d9c8a0 1px 2px);
  box-shadow:inset -2px 0 3px rgba(80,50,20,.35),3px 5px 7px rgba(0,0,0,.4)}
.pd-groove{position:absolute;left:19px;top:0;bottom:0;width:4px;
  background:linear-gradient(90deg,rgba(0,0,0,.42),rgba(0,0,0,.1) 55%,rgba(255,255,255,.12))}
.pd-stitch{position:absolute;inset:11px 11px 11px 30px;border:1.5px dashed rgba(236,205,178,.5);border-radius:5px;
  filter:drop-shadow(0 1px 0 rgba(0,0,0,.35))}
.pd-frame{position:absolute;inset:20px 20px 20px 38px;border:1.5px solid rgba(35,5,14,.55);border-radius:3px;
  box-shadow:0 1px 0 rgba(255,150,150,.2),inset 0 1px 0 rgba(255,150,150,.12)}
.pd-orn{position:absolute;color:#34081a;filter:drop-shadow(0 1px 0 rgba(255,160,160,.28));opacity:.92}
.pd-corner{width:46px;height:46px}
.pd-corner.tl{top:21px;left:39px}
.pd-corner.tr{top:21px;right:21px;transform:scaleX(-1)}
.pd-corner.bl{bottom:21px;left:39px;transform:scaleY(-1)}
.pd-corner.br{bottom:21px;right:21px;transform:scale(-1,-1)}
.pd-crest{left:50%;margin-left:-73px;top:9%;width:164px;height:auto}
.pd-deboss{position:absolute;left:19px;right:0;text-align:center;color:#34081a;
  text-shadow:0 1px 0 rgba(255,160,160,.3),0 -1px 0 rgba(0,0,0,.3);opacity:.94}
.pd-series{top:calc(9% + 66px);letter-spacing:.4em;font-size:9px}
.pd-name{top:calc(9% + 86px);font-size:34px;line-height:1.1;margin-top:0}
.pd-rule{left:calc(50% - 66px);top:calc(9% + 138px);width:150px;height:auto}
.pd-rule2{top:auto;bottom:calc(14% + 2px);width:130px;left:calc(50% - 56px)}
.pd-motto{top:auto;bottom:calc(14% + 30px);font:italic 400 13px/1.35 'Playfair Display',Georgia,serif}
.pd-imprint{top:auto;bottom:calc(14% + 80px);font-size:10px;letter-spacing:.14em}
.pd-footer{display:none}

.pd-strap{position:absolute;right:-24px;top:47%;width:226px;height:58px;border-radius:3px 12px 12px 3px;
  background:var(--leather);box-shadow:0 7px 9px -2px rgba(0,0,0,.55),0 1px 0 rgba(255,255,255,.1) inset,0 -2px 3px rgba(0,0,0,.3) inset;
  border:1px solid rgba(0,0,0,.28);overflow:visible;transform-origin:right center;z-index:2}
.pd-strap::before{content:"";position:absolute;inset:0;border-radius:inherit;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='l' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.62' numOctaves='3' seed='4' stitchTiles='stitch' result='t'/><feDiffuseLighting in='t' lighting-color='%23ffffff' surfaceScale='2.2'><feDistantLight azimuth='225' elevation='56'/></feDiffuseLighting></filter><rect width='100%' height='100%' filter='url(%23l)'/></svg>");background-size:260px 260px;mix-blend-mode:multiply;opacity:.6;pointer-events:none}
.pd-strap::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 35%,rgba(0,0,0,.28))}
.pd-strapedge{position:absolute;inset:5px 8px 5px 60px;border-top:1.5px dashed rgba(236,205,178,.5);border-bottom:1.5px dashed rgba(236,205,178,.5);pointer-events:none}
.pd-lock{position:absolute;left:-6px;top:50%;width:128px;height:52px;margin-top:-26px;border-radius:5px;z-index:3;
  background:linear-gradient(180deg,#fcfcfc 0%,#d6d6d6 28%,#a8a8a8 52%,#e7e7e7 74%,#b3b3b3 100%);
  border:1px solid #8a8a8a;box-shadow:0 4px 6px rgba(0,0,0,.55),inset 0 1px 0 #fff,inset 0 -1px 0 #7a7a7a}
.pd-knob{position:absolute;left:9px;top:9px;width:34px;height:34px;border-radius:50%;
  background:radial-gradient(circle at 50% 50%,#f4f4f4 0 28%,#9d9d9d 29% 32%,transparent 33%),
    repeating-conic-gradient(#f1f1f1 0 8deg,#8b8b8b 8deg 16deg);
  box-shadow:0 2px 3px rgba(0,0,0,.5),inset 0 0 0 1px #777}
.pd-wheels{position:absolute;left:54px;top:7px;display:flex;gap:3px}
.pd-wheels b{width:21px;height:38px;display:grid;place-items:center;border-radius:3px;
  font:700 17px 'IBM Plex Mono',monospace;color:#161616;
  background:linear-gradient(90deg,#7d7d7d,#f2ecdc 22%,#fffaf0 50%,#dcd5c2 78%,#6f6f6f);
  box-shadow:inset 0 9px 8px -5px rgba(0,0,0,.6),inset 0 -9px 8px -5px rgba(0,0,0,.6),0 0 0 1px #5c5c5c}
.pd-flip.is-open .pd-strap{animation:pd-unlatch var(--dur) var(--ease) forwards}
.pd-flip.is-close .pd-strap{animation:pd-latch var(--dur) var(--ease) forwards}
@keyframes pd-unlatch{0%{transform:none;opacity:1}28%,100%{transform:translateX(26px) rotate(5deg);opacity:0}}
@keyframes pd-latch{0%,72%{transform:translateX(26px) rotate(5deg);opacity:0}100%{transform:none;opacity:1}}

/* ---- navigation ---- */
.pd-nav{display:flex;justify-content:center;align-items:center;gap:20px;margin-top:20px}
.pd-nav span{color:var(--accent);font-size:11px;white-space:nowrap}
.pd .pd-nav button{min-width:135px;height:44px;padding:0 18px;border-radius:999px;cursor:pointer;
  font:600 12px Inter,sans-serif;background:transparent;color:var(--text);border:1px solid var(--line)}
.pd .pd-nav .pd-primary{background:#f0cc85;border-color:#f0cc85;color:#201b12}
.pd .pd-nav button:disabled{opacity:.55;cursor:default}
.pd button:focus-visible,.pd a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.pd-status{text-align:center;color:var(--muted);margin-top:18px}

/* ---- phones: one page at a time ---- */
.pd-mbook{position:relative;width:min(420px,100%);perspective:1600px}
.pd-mcover{position:relative;width:min(290px,calc(100% - 64px));height:462px;margin:0 auto;cursor:pointer}
.pd-mcover .pd-cover{inset:0;width:100%}
.pd-mbook>.pd-mcover.m-open,.pd-mbook>.pd-mcover.m-close{position:absolute;top:0;left:0;right:0;transform-origin:left center;z-index:3}
.pd-mcover.m-open{animation:pd-mopen var(--dur) var(--ease) forwards}
.pd-mcover.m-close{animation:pd-mclose var(--dur) var(--ease) forwards}
@keyframes pd-mopen{from{transform:rotateY(0);opacity:1}60%{opacity:1}to{transform:rotateY(-110deg);opacity:0}}
@keyframes pd-mclose{from{transform:rotateY(-110deg);opacity:0}40%{opacity:1}to{transform:rotateY(0);opacity:1}}
.pd-fade-in{animation:pd-late var(--dur) linear both}
.pd-fade-out{animation:pd-early var(--dur) linear both}
.pd-solo{border-radius:8px;overflow:hidden;box-shadow:0 4px 0 #b99a6c,0 10px 24px rgba(0,0,0,.4);
  border:5px solid #4d142a;background:var(--paper);color:var(--ink);overflow-wrap:anywhere}
.pd-solo .pd-left,.pd-solo .pd-right{position:relative;background:var(--paper);padding:23px 19px 8px;display:flex;flex-direction:column}
.pd-solo .pd-right{padding-top:6px;padding-bottom:12px}
.pd-solo .pd-journal{display:none}
.pd-solo .pd-right h3{margin-top:8px;font-size:35px}
.pd-solo .pd-ribbon{right:18px;top:-4px}
.pd-solo .pd-left .pd-mono,.pd-solo .pd-right .pd-mono{color:var(--ink-soft);font-size:9px}
.pd-mflip{position:absolute;inset:0;z-index:3;transform-style:preserve-3d;transform-origin:left center}
.pd-mflip .pd-face{overflow:hidden;border-radius:8px}
.pd-mflip .pd-face>.pd-solo{flex:1}
.pd-blank{background:var(--paper-shade)}
.pd-mflip.is-next{animation:pd-flipnext var(--dur) var(--ease) forwards}
.pd-mflip.is-prev{animation:pd-flipprev var(--dur) var(--ease) forwards}
.pd-mflip .pd-shade{animation:pd-shade var(--dur) ease-in-out}

@media (max-width:700px){
  .pd{padding:40px 16px}
  .pd-header{display:block}
  .pd-intro{text-align:left;display:block;margin-top:10px;font-size:13px}
  .pd-intro .pd-mono{display:none}
  .pd-stage{padding:0 12px}
  .pd-scene{min-height:0;padding:24px 0}
  .pd-nav{gap:10px}
  .pd .pd-nav button{min-width:0;padding:0 15px}
}
@media (prefers-reduced-motion:reduce){
  .pd-flip,.pd-book,.pd-mcover{animation:none!important}
  .pd-flip.is-idle{transition:none}
}
`;

const ADMIN_CSS = `${FONTS}
.pda{--bg:#12120f;--card:#1d1b17;--text:#f4eedc;--muted:#b9b09c;--accent:#f0cc85;--line:rgba(240,204,133,.22);
  min-height:100vh;background:linear-gradient(105deg,var(--bg) 40%,#352b22);color:var(--text);
  font-family:Inter,system-ui,sans-serif;padding:40px 20px}
.pda *{box-sizing:border-box}
.pda-wrap{max-width:1180px;margin:0 auto}
.pda h1,.pda h2{font-family:'Playfair Display',Georgia,serif;font-weight:400;margin:0}
.pda h1{font-size:clamp(32px,5vw,52px);line-height:1.1}
.pda h2{font-size:26px;margin-bottom:6px}
.pda h2 small{font:500 12px 'IBM Plex Mono',monospace;color:var(--accent);margin-left:8px}
.pda-mono{font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.07em;color:var(--accent);margin:0}
.pda-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.pda-who{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.pda-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:20px;align-items:start}
.pda-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:24px}
.pda-card label{display:block;font-size:13px;color:var(--muted);margin-top:14px}
.pda-card label small{color:var(--muted);opacity:.8;margin-left:6px}
.pda input,.pda textarea{display:block;width:100%;margin-top:6px;padding:10px 12px;border-radius:8px;
  border:1px solid var(--line);background:#12120f;color:var(--text);font:400 14px Inter,sans-serif}
.pda input[type=color]{height:42px;padding:4px;width:90px}
.pda input[type=file]{padding:8px}
.pda input:focus,.pda textarea:focus,.pda button:focus-visible,.pda a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.pda-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pda-check{display:flex!important;align-items:center;gap:10px;align-self:end;margin-top:34px!important}
.pda-check input{width:auto;margin:0}
.pda-help{font-size:13px;color:var(--muted);margin:0 0 4px}
.pda-upload{margin-top:6px}
.pda-upload>small{display:block;color:var(--muted);font-size:12px;margin-top:6px}
.pda-thumb{max-width:220px;border-radius:6px;margin-top:10px;border:1px solid var(--line)}
.pda-actions{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}
.pda-btn{height:40px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:transparent;
  color:var(--text);font:600 12px Inter,sans-serif;cursor:pointer}
.pda-btn:disabled{opacity:.55;cursor:default}
.pda-primary{background:var(--accent);border-color:var(--accent);color:#201b12}
.pda-danger{color:#f2a591;border-color:rgba(242,165,145,.4)}
.pda-link{color:var(--accent);font-size:13px}
.pda-note{margin:0 0 16px;padding:10px 14px;border-radius:8px;font-size:14px}
.pda-note.ok{background:rgba(120,190,140,.14);border:1px solid rgba(120,190,140,.4)}
.pda-note.err{background:rgba(242,120,100,.14);border:1px solid rgba(242,120,100,.45)}
.pda-list{list-style:none;margin:12px 0 0;padding:0}
.pda-list li{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 0;border-top:1px solid var(--line)}
.pda-list strong{display:block;font-size:15px}
.pda-list .pda-mono{display:block;color:var(--muted);margin-top:2px}
.pda-list em{font:500 10px 'IBM Plex Mono',monospace;color:#201b12;background:var(--accent);border-radius:99px;padding:2px 8px;font-style:normal}
.pda-rowbtns{display:flex;gap:8px}
.pda-rowbtns .pda-btn{height:34px;padding:0 14px}
.pda-login{max-width:420px;margin:12vh auto 0;display:flex;flex-direction:column;gap:2px}
.pda-login .pda-btn{margin-top:20px}
.pda-login .pda-link{margin-top:14px}
@media (max-width:860px){.pda-grid{grid-template-columns:1fr}.pda-row{grid-template-columns:1fr}.pda-check{margin-top:14px!important}}
`;
