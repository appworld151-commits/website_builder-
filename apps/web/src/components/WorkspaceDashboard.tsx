"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, Check, ChevronDown, CircleHelp, Clock3, Command,
  Copy, Download, ExternalLink, FilePlus2, FolderKanban, Globe2, LayoutTemplate,
  LifeBuoy, Moon, MoreHorizontal, Plus, Search, Settings2, Sparkles, Sun,
  WandSparkles, Layers3, PanelLeftClose, Trash2, Pencil, Save, Monitor,
  Smartphone, X, GripVertical, Undo2, Redo2
} from "lucide-react";
import AiBuilder from "@/components/AiBuilder";

type Section = { id: string; type: string; heading: string; body: string; button_text?: string | null };
type Project = {
  id: number; name: string; type: string; updated: string;
  status: "Draft" | "Published"; color: string; sections: Section[];
};
type Settings = { workspaceName: string; language: string; autosave: boolean; notifications: boolean };

const STORAGE_KEY = "sorix-projects-v1";
const SETTINGS_KEY = "sorix-settings-v1";
const THEME_KEY = "sorix-dark-v1";
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8000"
    : "https://websitebuilder-production-f80a9ce9.up.railway.app")
).replace(/\/+$/, "");

const starterProjects: Project[] = [
  { id: 1, name: "Studio Atelier", type: "Portfolio", updated: "Starter project", status: "Draft", color: "from-violet-500 to-indigo-500", sections: [{ id: "s1", type: "hero", heading: "Welcome to Studio Atelier", body: "A creative portfolio for remarkable work.", button_text: "Explore" }, { id: "s2", type: "about", heading: "About us", body: "Tell visitors about your studio and your work." }, { id: "s3", type: "contact", heading: "Get in touch", body: "Contact us to start a conversation.", button_text: "Contact" }] },
  { id: 2, name: "Northstar Coffee", type: "Business", updated: "Starter project", status: "Published", color: "from-amber-500 to-orange-500", sections: [{ id: "s4", type: "hero", heading: "Coffee for every day", body: "Fresh coffee, thoughtfully made.", button_text: "View menu" }, { id: "s5", type: "features", heading: "Our coffee", body: "Discover our drinks and seasonal favourites." }] },
  { id: 3, name: "Forma Interiors", type: "Storefront", updated: "Starter project", status: "Draft", color: "from-cyan-500 to-blue-500", sections: [{ id: "s6", type: "hero", heading: "Spaces that inspire", body: "Interior design for modern living.", button_text: "See projects" }, { id: "s7", type: "about", heading: "Our approach", body: "Thoughtful details make meaningful spaces." }] },
];

const templates = [
  { name: "Creative portfolio", category: "Portfolio", tone: "from-violet-500/30 to-fuchsia-500/10" },
  { name: "Modern agency", category: "Business", tone: "from-cyan-500/30 to-blue-500/10" },
  { name: "Digital storefront", category: "Commerce", tone: "from-amber-500/30 to-rose-500/10" },
];

const sectionTypes = ["hero", "features", "about", "services", "gallery", "testimonials", "pricing", "contact", "faq", "footer"];

function makeProject(name: string, type = "Blank website", color = "from-indigo-500 to-cyan-500"): Project {
  return {
    id: Date.now() + Math.floor(Math.random() * 10000), name, type,
    updated: "Created just now", status: "Draft", color,
    sections: [
      { id: "hero-" + Date.now(), type: "hero", heading: "Welcome to " + name, body: "Describe what makes your website special.", button_text: "Get started" },
      { id: "about-" + (Date.now() + 1), type: "about", heading: "About", body: "Add information about your project here." },
      { id: "contact-" + (Date.now() + 2), type: "contact", heading: "Contact us", body: "Tell visitors how to reach you.", button_text: "Contact" },
    ],
  };
}

export default function WorkspaceDashboard() {
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("Overview");
  const [projects, setProjects] = useState<Project[]>(starterProjects);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("Blank website");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({ workspaceName: "App World", language: "English", autosave: true, notifications: true });
  const [domain, setDomain] = useState("");
  const [domains, setDomains] = useState<string[]>([]);
  const [editor, setEditor] = useState<Project | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<Section[][]>([]);
  const [future, setFuture] = useState<Section[][]>([]);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [renameId, setRenameId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");

  useEffect(() => {
    try {
      const savedProjects = localStorage.getItem(STORAGE_KEY);
      if (savedProjects) {
        const parsed = JSON.parse(savedProjects);
        if (Array.isArray(parsed)) setProjects(parsed);
      }
      const savedSettings = localStorage.getItem(SETTINGS_KEY);
      if (savedSettings) setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme !== null) setDark(savedTheme === "true");
      const savedDomains = localStorage.getItem("sorix-domains-v1");
      if (savedDomains) setDomains(JSON.parse(savedDomains));
    } catch {
      setNotice("Some locally saved workspace data could not be read.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects, loaded]);
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      localStorage.setItem(THEME_KEY, String(dark));
      localStorage.setItem("sorix-domains-v1", JSON.stringify(domains));
    }
  }, [settings, dark, domains, loaded]);

  // Keep the open project in browser storage whenever autosave is enabled.
  useEffect(() => {
    if (!loaded || !editor || !settings.autosave) return;
    const autoSaved = { ...editor, updated: "Auto-saved just now" };
    setProjects(prev => prev.map(project => project.id === autoSaved.id ? autoSaved : project));
  }, [editor, settings.autosave, loaded]);

  const filtered = useMemo(() => projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase())), [projects, query]);
  const shell = dark ? "bg-[#090b14] text-slate-100" : "bg-slate-50 text-slate-900";
  const panel = dark ? "border-white/[.08] bg-white/[.035]" : "border-slate-200 bg-white";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const field = dark ? "border-white/10 bg-white/[.04] text-white placeholder:text-slate-500" : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400";

  function notify(message: string) {
    if (settings.notifications) setNotice(message);
    else setNotice("");
    setNotificationsOpen(false);
  }
  async function checkSystemStatus() {
    try {
      const response = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(10_000) });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(`Backend returned HTTP ${response.status}`);
      notify(payload?.gemini_configured
        ? "Backend is healthy and Gemini is configured."
        : "Backend is healthy, but Gemini is not configured.");
    } catch {
      notify("The backend could not be reached. Check NEXT_PUBLIC_API_URL and Railway health.");
    }
  }
  function createProject(name = newName.trim(), type = newType) {
    if (!name) return;
    const project = makeProject(name, type);
    setProjects(prev => [project, ...prev]);
    setNewName("");
    setShowCreate(false);
    setActive("Projects");
    setEditor(project);
    setHistory([]);
    setFuture([]);
    notify("Project created. Changes are saved in this browser.");
  }
  function openEditor(project: Project) {
    setEditor(JSON.parse(JSON.stringify(project)));
    setHistory([]);
    setFuture([]);
    setActive("Editor");
  }
  function saveEditor() {
    if (!editor) return;
    const updated = { ...editor, updated: "Saved just now" };
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    setEditor(updated);
    notify("Project saved in this browser.");
  }
  function updateSection(index: number, patch: Partial<Section>) {
    if (!editor) return;
    const next = editor.sections.map((section, i) => i === index ? { ...section, ...patch } : section);
    setHistory(prev => [...prev.slice(-29), editor.sections]);
    setFuture([]);
    setEditor({ ...editor, sections: next });
  }
  function reorderSection(from: number, to: number) {
    if (!editor || from === to || to < 0 || to >= editor.sections.length) return;
    const next = [...editor.sections];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setHistory(prev => [...prev.slice(-29), editor.sections]);
    setFuture([]);
    setEditor({ ...editor, sections: next });
  }
  function addSection(type: string) {
    if (!editor) return;
    const section = { id: "section-" + Date.now(), type, heading: type.charAt(0).toUpperCase() + type.slice(1), body: "Add your content here.", button_text: null };
    setHistory(prev => [...prev.slice(-29), editor.sections]);
    setFuture([]);
    setEditor({ ...editor, sections: [...editor.sections, section] });
  }
  function deleteSection(index: number) {
    if (!editor) return;
    setHistory(prev => [...prev.slice(-29), editor.sections]);
    setFuture([]);
    setEditor({ ...editor, sections: editor.sections.filter((_, i) => i !== index) });
  }
  function undo() {
    if (!editor || !history.length) return;
    const previous = history[history.length - 1];
    setFuture(prev => [editor.sections, ...prev]);
    setHistory(prev => prev.slice(0, -1));
    setEditor({ ...editor, sections: previous });
  }
  function redo() {
    if (!editor || !future.length) return;
    const next = future[0];
    setHistory(prev => [...prev, editor.sections]);
    setFuture(prev => prev.slice(1));
    setEditor({ ...editor, sections: next });
  }
  function duplicateProject(project: Project) {
    const copy = { ...JSON.parse(JSON.stringify(project)), id: Date.now(), name: project.name + " copy", status: "Draft" as const, updated: "Duplicated just now" };
    setProjects(prev => [copy, ...prev]);
    notify("Project duplicated.");
  }
  function deleteProject(id: number) {
    if (!window.confirm("Delete this project from this browser?")) return;
    setProjects(prev => prev.filter(p => p.id !== id));
    if (editor?.id === id) setEditor(null);
    notify("Project deleted.");
  }
  function togglePublished(project: Project) {
    const status = project.status === "Published" ? "Draft" : "Published";
    const updated = { ...project, status: status as "Draft" | "Published", updated: status === "Published" ? "Published locally" : "Moved to draft" };
    setProjects(prev => prev.map(p => p.id === project.id ? updated : p));
    if (editor?.id === project.id) setEditor(updated);
    notify(status === "Published" ? "Project marked as published in this browser." : "Project moved back to draft.");
  }
  function exportProject() {
    if (!editor) return;
    const htmlSections = editor.sections.map(section =>
      `<section class="${escapeHtml(section.type)}"><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.body)}</p>${section.button_text ? `<a href="#contact">${escapeHtml(section.button_text)}</a>` : ""}</section>`
    ).join("\n");
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(editor.name)}</title>
<style>
body{margin:0;font:16px system-ui;color:#172033}
header,section,footer{padding:3rem max(1.5rem,calc((100% - 900px)/2))}
header{background:#111827;color:white}
section:nth-child(even){background:#f3f4f6}
h1,h2{line-height:1.2}
p{line-height:1.7;color:#536078}
a{display:inline-block;background:#4f46e5;color:white;padding:.8rem 1.2rem;border-radius:.6rem;text-decoration:none}
</style>
</head>
<body>
<header><h1>${escapeHtml(editor.name)}</h1></header>
${htmlSections}
<footer>Created with App World Sorix</footer>
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = editor.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
    if (link.download === ".html") link.download = "sorix-website.html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("HTML export downloaded. ZIP export is not available yet.");
  }

  const nav = [
    { label: "Overview", icon: LayoutTemplate },
    { label: "Projects", icon: FolderKanban },
    { label: "Templates", icon: Layers3 },
    { label: "AI Website", icon: Sparkles },
  ];

  return (
    <main className={"min-h-screen " + shell + " transition-colors duration-300"}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden"><div className="absolute -top-48 right-[-5rem] h-[34rem] w-[34rem] rounded-full bg-indigo-600/10 blur-[120px]" /><div className="absolute bottom-[-18rem] left-[25%] h-[30rem] w-[30rem] rounded-full bg-cyan-500/[.07] blur-[120px]" /></div>
      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        {mobileNav && <button aria-label="Close menu" onClick={() => setMobileNav(false)} className="fixed inset-0 z-[25] bg-black/60 lg:hidden" />}
        <aside className={"fixed inset-y-0 left-0 z-30 flex w-[250px] flex-col border-r p-5 transition-transform lg:static lg:translate-x-0 " + (dark ? "border-white/[.08] bg-[#0e111c] lg:bg-white/[.035]" : "border-slate-200 bg-white") + (mobileNav ? " translate-x-0" : " -translate-x-full")}>
          <div className="flex items-center gap-3 px-1"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-glow"><Command size={20} /></div><div><div className="text-[15px] font-bold tracking-wide">APP WORLD <span className="text-indigo-400">SORIX</span></div><div className={"text-[10px] tracking-[.22em] " + muted}>WEBSITE STUDIO</div></div></div>
          <button onClick={() => { setNewName(""); setNewType("Blank website"); setShowCreate(true); }} className="mt-9 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"><Plus size={17} /> Create new website</button>
          <div className={"mb-3 mt-9 px-2 text-[10px] font-bold uppercase tracking-[.2em] " + muted}>Workspace</div>
          <nav className="space-y-1">{nav.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setActive(label); setEditor(null); setMobileNav(false); }} className={"flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition " + (active === label ? (dark ? "bg-indigo-500/15 text-indigo-300" : "bg-indigo-50 text-indigo-700") : muted + " hover:bg-white/[.06] hover:text-current")}><Icon size={17} />{label}{label === "AI Website" && <span className="ml-auto rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-300">AI</span>}</button>)}</nav>
          <div className={"mb-3 mt-9 px-2 text-[10px] font-bold uppercase tracking-[.2em] " + muted}>Manage</div>
          <nav className="space-y-1">
            {[["Domains", Globe2], ["Analytics", Activity], ["Settings", Settings2]].map(([label, Icon]) => {
              const I = Icon as typeof Globe2;
              return <button key={label as string} onClick={() => { setActive(label as string); setEditor(null); setMobileNav(false); }} className={"flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition " + (active === label ? "bg-indigo-500/15 text-indigo-300" : muted + " hover:bg-white/[.06] hover:text-current")}><I size={17} />{label as string}</button>;
            })}
          </nav>
          <div className="mt-auto rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-cyan-500/[.06] p-4"><div className="mb-2 flex items-center gap-2 text-xs font-semibold"><WandSparkles size={15} className="text-indigo-400" /> Sorix AI</div><p className={"text-xs leading-5 " + muted}>Turn your idea into a website. Describe what you want to create.</p><button onClick={() => { setActive("AI Website"); setEditor(null); }} className="mt-3 text-xs font-semibold text-indigo-400">Explore AI builder <ArrowUpRight size={13} className="inline" /></button></div>
          <div className={"mt-5 flex items-center gap-3 border-t pt-4 " + (dark ? "border-white/10" : "border-slate-200")}><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-xs font-bold text-white">AW</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{settings.workspaceName}</div><div className={"text-[10px] " + muted}>Local workspace</div></div><button aria-label="Workspace settings" onClick={() => setActive("Settings")}><Settings2 size={17} className={muted} /></button></div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className={"sticky top-0 z-20 flex h-[72px] items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 " + (dark ? "border-white/[.07] bg-[#090b14]/80" : "border-slate-200 bg-white/80")}>
            <div className="flex items-center gap-3"><button aria-label="Open menu" onClick={() => setMobileNav(!mobileNav)} className="rounded-lg p-2 hover:bg-white/10 lg:hidden"><PanelLeftClose size={18} /></button><div className={"hidden items-center gap-2 text-xs sm:flex " + muted}>Workspace <span>/</span><span className="font-semibold text-current">{editor ? "Editor" : active}</span></div><div className="text-sm font-semibold sm:hidden">{editor ? "Editor" : active}</div></div>
            <div className="flex items-center gap-2 sm:gap-3"><div className={"hidden items-center gap-2 rounded-xl border px-3 py-2 md:flex " + field}><Search size={15} className={muted} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects..." className="w-36 bg-transparent text-xs outline-none" /></div><button onClick={() => setDark(v => !v)} title="Toggle theme" className={"rounded-xl border p-2.5 transition hover:scale-105 " + field}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button><div className="relative"><button title="Notifications" onClick={() => setNotificationsOpen(v => !v)} className={"rounded-xl border p-2.5 " + field}><Bell size={16} /></button>{notificationsOpen && <div className={"absolute right-0 top-12 z-40 w-64 rounded-xl border p-4 shadow-xl " + panel}><div className="flex items-center justify-between text-sm font-semibold">Notifications<button onClick={() => setNotificationsOpen(false)}><X size={15}/></button></div><p className={"mt-3 text-xs " + muted}>You are all caught up. New project and save notices appear here.</p></div>}</div><button onClick={() => { setActive("Settings"); setEditor(null); }} className={"flex items-center gap-2 rounded-xl border px-3 py-2 " + field}><div className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">A</div><span className="hidden text-xs sm:inline">Workspace</span><ChevronDown size={13} /></button></div>
          </header>

          <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10">
            {notice && <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-400">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}

            {editor ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><button onClick={() => { setEditor(null); setActive("Projects"); }} className={"mb-2 text-xs " + muted}>← Back to projects</button><h1 className="text-2xl font-semibold">Edit website</h1><input value={editor.name} onChange={e => setEditor({ ...editor, name: e.target.value })} className={"mt-2 rounded-lg border px-3 py-2 text-sm " + field} /></div><div className="flex flex-wrap gap-2"><button onClick={undo} disabled={!history.length} className={"rounded-lg border p-2 disabled:opacity-40 " + field} title="Undo"><Undo2 size={16}/></button><button onClick={redo} disabled={!future.length} className={"rounded-lg border p-2 disabled:opacity-40 " + field} title="Redo"><Redo2 size={16}/></button><button onClick={saveEditor} className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white"><Save size={15}/> Save</button>                <button onClick={() => editor && togglePublished(editor)} className={"flex items-center gap-2 rounded-lg border px-3 py-2 text-sm " + (editor.status === "Published" ? "border-emerald-500/30 text-emerald-400" : field)}><Globe2 size={15}/> {editor.status === "Published" ? "Unpublish" : "Publish"}</button>
                <button onClick={exportProject} className={"flex items-center gap-2 rounded-lg border px-3 py-2 text-sm " + field}><Download size={15}/> Export HTML</button></div></div>
                <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
                  <div className={"rounded-2xl border p-4 " + panel}><h2 className="mb-3 text-sm font-semibold">Add a section</h2><div className="grid grid-cols-2 gap-2">{sectionTypes.map(type => <button key={type} onClick={() => addSection(type)} className={"rounded-lg border px-2 py-2 text-xs capitalize " + field}><Plus size={12} className="mr-1 inline"/>{type}</button>)}</div><div className="mt-6 border-t border-white/10 pt-4"><h2 className="mb-3 text-sm font-semibold">Page sections</h2>{editor.sections.map((s,i) => <div key={s.id} draggable onDragStart={() => setDragIndex(i)} onDragOver={e => e.preventDefault()} onDrop={() => { if (dragIndex !== null) reorderSection(dragIndex,i); setDragIndex(null); }} className={"mb-2 flex items-center gap-2 rounded-lg border p-2 text-xs " + field}><GripVertical size={14} className={muted}/><span className="flex-1 truncate capitalize">{s.type}: {s.heading}</span><button onClick={() => reorderSection(i,i-1)} title="Move up" disabled={i===0}>↑</button><button onClick={() => reorderSection(i,i+1)} title="Move down" disabled={i===editor.sections.length-1}>↓</button><button onClick={() => deleteSection(i)} title="Delete section" className="text-rose-400"><Trash2 size={13}/></button></div>)}</div></div>
                  <div className={"rounded-2xl border p-4 sm:p-6 " + panel}><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Live preview and content editor</h2><div className="flex gap-1"><button onClick={() => setPreviewDevice("desktop")} className={"rounded-lg border p-2 " + (previewDevice==="desktop" ? "border-indigo-400 text-indigo-400" : field)}><Monitor size={15}/></button><button onClick={() => setPreviewDevice("mobile")} className={"rounded-lg border p-2 " + (previewDevice==="mobile" ? "border-indigo-400 text-indigo-400" : field)}><Smartphone size={15}/></button></div></div><div className={"mx-auto space-y-3 " + (previewDevice==="mobile" ? "max-w-[390px]" : "max-w-full")}>{editor.sections.map((s,i) => <div key={s.id} className="rounded-xl border border-indigo-500/20 bg-white p-4 text-slate-900"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">{s.type}</span><span className="text-[10px] text-slate-400">Section {i+1}</span></div><input aria-label="Section heading" value={s.heading} onChange={e => updateSection(i,{heading:e.target.value})} className="mb-2 w-full rounded border border-slate-200 px-2 py-2 text-lg font-semibold"/><textarea aria-label="Section body" value={s.body} onChange={e => updateSection(i,{body:e.target.value})} className="min-h-20 w-full rounded border border-slate-200 px-2 py-2 text-sm"/><input aria-label="Button text" value={s.button_text || ""} onChange={e => updateSection(i,{button_text:e.target.value})} placeholder="Button text (optional)" className="mt-2 w-full rounded border border-slate-200 px-2 py-2 text-xs"/></div>)}</div><p className={"mt-3 text-[11px] " + muted}>Drag sections in the left panel to reorder them. Save stores this project in this browser.</p></div>
                </div>
              </div>
            ) : active === "AI Website" ? <AiBuilder dark={dark} panel={panel} muted={muted} field={field} preferredLanguage={settings.language} /> :
            active === "Settings" ? (
              <div className="max-w-3xl space-y-5"><div><h1 className="text-3xl font-semibold">Settings</h1><p className={"mt-2 text-sm " + muted}>Manage your local App World Sorix workspace preferences.</p></div><div className={"rounded-2xl border p-6 " + panel}><h2 className="mb-4 font-semibold">Workspace</h2><label className={"block text-xs " + muted}>Workspace name<input value={settings.workspaceName} onChange={e => setSettings({...settings,workspaceName:e.target.value})} className={"mt-2 w-full rounded-xl border px-3 py-3 text-sm " + field}/></label><label className={"mt-4 block text-xs " + muted}>Preferred AI content language<select value={settings.language} onChange={e => setSettings({...settings,language:e.target.value})} className={"mt-2 w-full rounded-xl border px-3 py-3 text-sm " + field}><option>English</option><option>Sorani Kurdish</option><option>Arabic</option><option>Japanese</option></select></label></div><div className={"rounded-2xl border p-6 " + panel}><h2 className="mb-4 font-semibold">Preferences</h2><label className="flex items-center justify-between py-3 text-sm">Automatic local saving<input type="checkbox" checked={settings.autosave} onChange={e => setSettings({...settings,autosave:e.target.checked})}/></label><label className="flex items-center justify-between border-t border-white/10 py-3 text-sm">Notifications<input type="checkbox" checked={settings.notifications} onChange={e => setSettings({...settings,notifications:e.target.checked})}/></label><label className="flex items-center justify-between border-t border-white/10 py-3 text-sm">Dark theme<input type="checkbox" checked={dark} onChange={e => setDark(e.target.checked)}/></label><p className={"mt-3 text-xs " + muted}>Preferences are stored in this browser. Account login and cloud sync are not configured yet.</p></div><button onClick={() => notify("Settings saved in this browser.")} className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white"><Check size={15} className="mr-2 inline"/>Save settings</button></div>
            ) : active === "Domains" ? (
              <div className="max-w-3xl"><h1 className="text-3xl font-semibold">Domains</h1><p className={"mt-2 text-sm " + muted}>Keep track of domains you want to connect to your websites.</p><div className={"mt-6 rounded-2xl border p-6 " + panel}><label className="text-xs">Domain name<input value={domain} onChange={e => setDomain(e.target.value)} placeholder="example.com" className={"mt-2 w-full rounded-xl border px-3 py-3 text-sm " + field}/></label><button onClick={() => { const d=domain.trim().toLowerCase(); if(!d || !d.includes(".")) { notify("Enter a valid domain name."); return; } setDomains(prev => prev.includes(d)?prev:[...prev,d]); setDomain(""); notify("Domain saved to your local list. DNS connection is not configured."); }} className="mt-4 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white">Add domain</button>              {domains.map(d => <div key={d} className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm"><span className="truncate">{d}</span><div className="flex items-center gap-3"><span className="text-xs text-amber-400">DNS setup pending</span><button onClick={()=>{setDomains(prev=>prev.filter(item=>item!==d));notify("Domain removed from the local list.");}} title={`Remove ${d}`} className="text-rose-400"><Trash2 size={14}/></button></div></div>)}</div></div>
            ) : active === "Analytics" ? (
              <div><h1 className="text-3xl font-semibold">Analytics</h1><p className={"mt-2 text-sm " + muted}>Workspace overview based on your saved projects.</p><div className="mt-6 grid gap-4 sm:grid-cols-3">{[{label:"Saved projects",value:projects.length},{label:"Published projects",value:projects.filter(p=>p.status==="Published").length},{label:"Draft projects",value:projects.filter(p=>p.status==="Draft").length}].map(x=><div key={x.label} className={"rounded-2xl border p-5 " + panel}><div className={"text-xs "+muted}>{x.label}</div><div className="mt-3 text-3xl font-semibold">{x.value}</div></div>)}</div><p className={"mt-4 text-xs "+muted}>Visitor traffic analytics will be available after website publishing and tracking are connected.</p></div>
            ) : active === "Templates" ? (
              <div><div className="mb-4"><h1 className="text-2xl font-semibold">Start with a template</h1><p className={"mt-1 text-xs " + muted}>Choose a starter project to edit.</p></div><div className="grid gap-4 md:grid-cols-3">{templates.map(t=><button key={t.name} onClick={()=>createProject(t.name,t.category)} className={"overflow-hidden rounded-2xl border text-left transition hover:-translate-y-1 "+panel}><div className={"sorix-grid h-36 bg-gradient-to-br "+t.tone+" p-4"}><div className="h-full rounded-xl border border-white/20 bg-slate-950/30 p-3"><div className="h-2 w-16 rounded bg-white/70"/><div className="mt-5 h-3 w-3/4 rounded bg-white/70"/><div className="mt-2 h-2 w-1/2 rounded bg-white/30"/></div></div><div className="p-4"><div className="font-semibold">{t.name}</div><div className={"mt-1 text-xs "+muted}>{t.category} · Create project</div></div></button>)}</div></div>
            ) : (
              <div><div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div className={"mb-2 flex items-center gap-2 text-xs "+muted}><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/>YOUR CREATIVE WORKSPACE</div><h1 className="text-3xl font-semibold tracking-tight sm:text-[38px]">{active==="Projects"?"Your projects":"Good to see you"}<span className="text-indigo-400">.</span></h1><p className={"mt-2 text-sm "+muted}>Build something remarkable. Your next idea starts here.</p></div><button onClick={()=>{setNewName("");setShowCreate(true)}} className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950"><FilePlus2 size={16}/>New project</button></div><div className="mb-8 grid gap-4 sm:grid-cols-3">{[{label:"Total projects",value:projects.length,icon:FolderKanban},{label:"Published websites",value:projects.filter(p=>p.status==="Published").length,icon:Globe2},{label:"Draft websites",value:projects.filter(p=>p.status==="Draft").length,icon:Activity}].map(({label,value,icon:Icon})=><div key={label} className={"rounded-2xl border p-5 "+panel}><div className="flex items-center justify-between"><span className={"text-xs "+muted}>{label}</span><Icon size={17} className="text-indigo-400"/></div><div className="mt-4 text-2xl font-semibold">{value}</div></div>)}</div><div className="mb-4 flex items-end justify-between"><h2 className="text-lg font-semibold">{active==="Projects"?"All projects":"Recent projects"}</h2><span className={"text-xs "+muted}>{filtered.length} projects</span></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(p=><article key={p.id} className={"overflow-hidden rounded-2xl border "+panel}><div className={"sorix-grid relative h-36 bg-gradient-to-br "+p.color+" p-5"}><div className="absolute inset-5 rounded-xl border border-white/20 bg-slate-950/25 p-4"><div className="h-2 w-20 rounded bg-white/80"/><div className="mt-5 h-4 w-3/4 rounded bg-white/80"/><div className="mt-2 h-2 w-1/2 rounded bg-white/40"/></div></div><div className="p-4"><div className="flex items-start justify-between gap-2"><div><h3 className="text-sm font-semibold">{p.name}</h3><p className={"mt-1 text-[11px] "+muted}>{p.type} · {p.updated}</p></div>              <button onClick={()=>togglePublished(p)} title={p.status === "Published" ? "Move to draft" : "Publish locally"} className={"rounded-full px-2 py-1 text-[10px] "+(p.status==="Published"?"bg-emerald-500/10 text-emerald-400":"bg-amber-500/10 text-amber-400")}>{p.status}</button></div><div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3"><button onClick={()=>openEditor(p)} className="flex-1 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white">Open editor</button><button onClick={()=>duplicateProject(p)} title="Duplicate" className={"rounded-lg border p-2 "+field}><Copy size={14}/></button><button onClick={()=>{setRenameId(p.id);setRenameValue(p.name)}} title="Rename" className={"rounded-lg border p-2 "+field}><Pencil size={14}/></button><button onClick={()=>deleteProject(p.id)} title="Delete" className="rounded-lg border border-rose-500/20 p-2 text-rose-400"><Trash2 size={14}/></button></div></div></article>)}</div>{filtered.length===0&&<div className={"rounded-2xl border p-10 text-center text-sm "+panel+" "+muted}>No projects match your search.</div>}</div>
            )}

            <div className={"mt-10 flex flex-col justify-between gap-3 border-t pt-5 text-[11px] sm:flex-row "+(dark?"border-white/[.07]":"border-slate-200")+" "+muted}><span>© 2026 App World Sorix. Crafted for your next idea.</span><div className="flex gap-5"><button onClick={()=>setHelpOpen(true)} className="flex items-center gap-1"><CircleHelp size={13}/>Help center</button><button onClick={checkSystemStatus} className="flex items-center gap-1"><LifeBuoy size={13}/>System status</button><span className="flex items-center gap-1"><Clock3 size={13}/>Workspace</span></div></div>
          </div>
        </section>
      </div>

      {showCreate&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm" onClick={()=>setShowCreate(false)}><div onClick={e=>e.stopPropagation()} className={"w-full max-w-md rounded-2xl border p-6 shadow-2xl "+(dark?"border-white/10 bg-[#111522]":"border-slate-200 bg-white")}><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Create a website</h2><button onClick={()=>setShowCreate(false)} className={"rounded-lg p-2 "+muted}><X size={17}/></button></div><p className={"mt-2 text-xs "+muted}>Give your project a name.</p><input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&createProject()} placeholder="e.g. My creative portfolio" className={"mt-5 w-full rounded-xl border px-4 py-3 text-sm outline-none "+field}/>
      <label className={"mt-4 block text-xs "+muted}>Website type
        <select value={newType} onChange={e=>setNewType(e.target.value)} className={"mt-2 w-full rounded-xl border px-3 py-3 text-sm "+field}>
          <option>Blank website</option><option>Portfolio</option><option>Business</option><option>Storefront</option><option>Blog</option><option>Landing page</option>
        </select>
      </label><div className="mt-5 flex justify-end gap-2"><button onClick={()=>setShowCreate(false)} className={"rounded-xl px-4 py-2.5 text-sm "+muted}>Cancel</button><button onClick={()=>createProject()} disabled={!newName.trim()} className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Create project</button></div></div></div>}
      {renameId!==null&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4" onClick={()=>setRenameId(null)}><div onClick={e=>e.stopPropagation()} className={"w-full max-w-sm rounded-2xl border p-5 "+panel}><h2 className="font-semibold">Rename project</h2><input value={renameValue} onChange={e=>setRenameValue(e.target.value)} className={"mt-4 w-full rounded-lg border p-3 text-sm "+field}/><div className="mt-4 flex justify-end gap-2"><button onClick={()=>setRenameId(null)} className="px-3 py-2 text-sm">Cancel</button><button onClick={()=>{setProjects(prev=>prev.map(p=>p.id===renameId?{...p,name:renameValue.trim()||p.name}:p));if(editor?.id===renameId)setEditor({...editor,name:renameValue.trim()||editor.name});setRenameId(null);notify("Project renamed.");}} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white">Save</button></div></div></div>}
      {helpOpen&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4" onClick={()=>setHelpOpen(false)}><div onClick={e=>e.stopPropagation()} className={"w-full max-w-md rounded-2xl border p-6 "+panel}><div className="flex items-center justify-between"><h2 className="font-semibold">App World Sorix help</h2><button onClick={()=>setHelpOpen(false)}><X size={16}/></button></div><p className={"mt-3 text-sm "+muted}>Create a project, open its editor, add and reorder sections, edit text, then save or export the page as HTML. Use AI Website to generate structured website content.</p><button onClick={()=>{setHelpOpen(false);setActive("AI Website")}} className="mt-5 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white">Open AI Builder</button></div></div>}
    </main>
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
}
