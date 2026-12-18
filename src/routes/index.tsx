import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, AudioLines, BookOpen, Check, Clock3, Copy, Download, Film, Grid2X2, ImagePlus, Maximize, MonitorPlay, Pencil, Play, Plus, Presentation, Save, Search, Settings2, Sparkles, Trophy, Trash2, Type, X } from 'lucide-react';
import { SlideImage } from '@/components/SlideImage';
import { slides as vimSlides } from '@/data/deck';
import { addSlide, createProject, duplicateSlide, instantiateSlides, moveSlide, normalizeProjectName, PROJECT_TYPE_INFO, readableTextColor, removeSlide, renameProject, setAnswer, slideCountLabel, updateSlide, type ProjectType, type SlideKind, type StudioProject, type StudioSlide } from '@/lib/studio/model';
import { VIM_PROJECT } from '@/lib/studio/builtin';
import { projectStore, useProjects } from '@/lib/studio/store';
import { TEMPLATES, findTemplate } from '@/lib/studio/templates';
import '../styles/studio.css';

export const Route = createFileRoute('/')({
  validateSearch: z.object({
    view: z.enum(['home', 'projects', 'templates']).default('home').catch('home'),
    project: z.string().optional(),
    play: z.boolean().default(false).catch(false),
    n: z.number().int().nonnegative().default(0).catch(0),
    slide: z.number().optional(), mode: z.string().optional(), session: z.string().optional(),
  }),
  beforeLoad: ({ location }) => {
    const q = new URLSearchParams(location.searchStr);
    if (!q.has('project') && ['slide', 'mode', 'session'].some(key => q.has(key))) throw redirect({ href: '/show/vim' + location.searchStr });
  },
  head: () => ({ meta: [{ title: 'Slide Studio — Tvořte prezentace a kvízy' }, { name: 'description', content: 'Vizuální studio pro tvorbu prezentací, kvízů a interaktivních show.' }] }),
  component: StudioApp,
});

function StudioApp() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { projects, ready } = useProjects();
  const project = projects.find(item => item.id === search.project);
  const goHome = (view: 'home' | 'projects' | 'templates' = 'home') => navigate({ to: '.', search: old => ({ ...old, view, project: undefined, play: false, n: 0 }) });
  if (!ready) return <div className="studio-loading">Připravujeme vaše projekty…</div>;
  if (search.project && !project) return <div className="studio-loading">Projekt se nenašel. <button onClick={() => goHome()}>Zpět na přehled</button></div>;
  if (project && search.play) return <Player project={project} index={search.n} onIndex={n => navigate({ to: '.', search: old => ({ ...old, n }) })} onExit={() => navigate({ to: '.', search: old => ({ ...old, play: false }) })} />;
  if (project) return <Editor project={project} index={search.n} onIndex={n => navigate({ to: '.', search: old => ({ ...old, n }) })} onBack={() => goHome()} onPlay={() => navigate({ to: '.', search: old => ({ ...old, play: true, n: 0 }) })} />;
  return <Dashboard projects={projects} view={search.view} onView={goHome} onOpen={id => navigate({ to: '.', search: old => ({ ...old, project: id, play: false, n: 0 }) })} />;
}

function Dashboard({ projects, view, onView, onOpen }: { projects: StudioProject[]; view: 'home' | 'projects' | 'templates'; onView: (view?: 'home' | 'projects' | 'templates') => void; onOpen: (id: string) => void }) {
  const [dialog, setDialog] = useState(false);
  const [persistentStorage, setPersistentStorage] = useState(true);
  useEffect(() => setPersistentStorage(projectStore.isPersistent()), []);
  const [type, setType] = useState<ProjectType>('presentation');
  const [name, setName] = useState('Moje prezentace');
  const [templateId, setTemplateId] = useState('');
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const start = (next: ProjectType, template = '') => { setType(next); setTemplateId(template); setName(template ? (findTemplate(template)?.name ?? 'Nový projekt') : next === 'quiz' ? 'Můj nový kvíz' : next === 'show' ? 'Moje show' : next === 'blank' ? 'Nový projekt' : 'Moje prezentace'); setError(''); setDialog(true); };
  const create = () => {
    const clean = normalizeProjectName(name);
    if (!clean) { setError('Zadejte název projektu.'); return; }
    const template = templateId ? findTemplate(templateId) : undefined;
    const project = createProject({ name: clean, type: template?.type ?? type, description: template?.description, slides: template ? instantiateSlides(template.slides) : undefined });
    try { projectStore.save(project); setDialog(false); onOpen(project.id); } catch (e) { setError(e instanceof Error ? e.message : 'Projekt se nepodařilo uložit.'); }
  };
  const shown = projects.filter(project => (project.name + project.description).toLowerCase().includes(filter.toLowerCase()));
  const rename = (project: StudioProject) => { const next = window.prompt('Nový název projektu', project.name); if (next !== null) { const result = renameProject(project, next); if (result !== project) projectStore.save(result); } };
  const remove = (project: StudioProject) => { if (window.confirm('Opravdu odstranit projekt „' + project.name + '“?')) projectStore.remove(project.id); };
  return <main className="studio">
    <header className="st-header">
      <button className="st-brand" onClick={() => onView('home')}><span className="st-mark"><i /><i /><i /></span><b>slide<span>studio</span></b></button>
      <nav><button className={view === 'home' ? 'active' : ''} onClick={() => onView('home')}>Domů</button><button className={view === 'projects' ? 'active' : ''} onClick={() => onView('projects')}>Moje projekty</button><button className={view === 'templates' ? 'active' : ''} onClick={() => onView('templates')}>Šablony</button></nav>
      <button className="st-button dark" onClick={() => start('presentation')}><Plus size={16} /> Nový projekt</button>
    </header>
    {!persistentStorage && <div className="st-storage-warning" role="status">Ukládání v tomto prohlížeči není dostupné. Nové projekty zůstanou zachované jen do zavření této stránky.</div>}
    <div className="st-page">
      {view === 'home' && <>
        <section className="st-hero">
          <div><span className="st-eyebrow"><Sparkles size={14} /> TVŮRČÍ PROSTOR PRO VAŠE NÁPADY</span><h1>Velké nápady.<br /><em>Velké plátno.</em></h1><p>Vytvářejte prezentace, kvízy a show přesně podle sebe. Bez programování, přímo v editoru.</p><button className="st-button accent" onClick={() => start('presentation')}><Plus size={18} /> Vytvořit nový projekt <ArrowRight size={16} /></button><div className="st-hero-foot"><span><Check size={14} /> Vizuální tvorba bez kódu</span><span><Check size={14} /> Vše na jednom místě</span></div></div>
          <div className="st-hero-art"><div className="st-paper back-one" /><div className="st-paper back-two" /><div className="st-paper front"><small>SLIDE STUDIO · 01</small><strong>MAKE IT<br /><i>memorable.</i></strong><span>YOUR STORY STARTS HERE</span></div><b className="st-float top">✦ TVORBA BEZ KÓDU</b><b className="st-float bottom">JEDEN PROSTOR. NEKONEČNO NÁPADŮ.</b></div>
        </section>
        <section className="st-section"><div className="st-section-head"><div><small>ZAČNĚTE TVOŘIT</small><h2>Co dnes vytvoříme?</h2></div><span>Vyberte typ projektu</span></div><div className="st-quick">
          <Quick icon={<Presentation />} title="Prezentace" desc="Příběh, který zaujme." onClick={() => start('presentation')} /><Quick icon={<Trophy />} title="Kvíz" desc="Otázky, odpovědi a body." onClick={() => start('quiz')} /><Quick icon={<Film />} title="Show" desc="Hudba, napětí a efekty." onClick={() => start('show')} /><Quick icon={<Plus />} title="Prázdný projekt" desc="Začněte úplně od nuly." onClick={() => start('blank')} />
        </div></section>
        <section className="st-section"><div className="st-section-head"><div><small>VAŠE ROZPRACOVANÁ PRÁCE</small><h2>Nedávné projekty</h2></div><button className="st-link" onClick={() => onView('projects')}>Všechny projekty <ArrowRight size={15} /></button></div><div className="st-projects"><VimCard onOpen={() => window.location.assign('/show/vim')} />{projects.slice(0, 2).map(p => <ProjectCard key={p.id} project={p} open={() => onOpen(p.id)} rename={() => rename(p)} remove={() => remove(p)} />)}{projects.length === 0 && <div className="st-empty">Vaše další tvorba začíná tady. Založte svůj první nový projekt.</div>}</div></section>
        <section className="st-section"><div className="st-section-head"><div><small>PŘIPRAVENÉ ZAČÁTKY</small><h2>Šablony pro rychlejší start</h2></div><button className="st-link" onClick={() => onView('templates')}>Všechny šablony <ArrowRight size={15} /></button></div><div className="st-templates">{TEMPLATES.slice(0, 3).map((t, i) => <TemplateCard key={t.id} template={t} i={i} onClick={() => start(t.type, t.id)} />)}</div></section>
      </>}
      {view === 'projects' && <section className="st-library"><div className="st-page-title"><div><small>VAŠE TVORBA</small><h1>Moje projekty</h1><p>Všechny vaše prezentace, kvízy a show na jednom místě.</p></div><button className="st-button accent" onClick={() => start('presentation')}><Plus size={16} /> Nový projekt</button></div><label className="st-search"><Search size={16} /><input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Hledat projekty…" /></label><div className="st-projects"><VimCard onOpen={() => window.location.assign('/show/vim')} />{shown.map(p => <ProjectCard key={p.id} project={p} open={() => onOpen(p.id)} rename={() => rename(p)} remove={() => remove(p)} />)}</div></section>}
      {view === 'templates' && <section className="st-library"><div className="st-page-title"><div><small>INSPIRACE PRO TVORBU</small><h1>Vyberte si šablonu</h1><p>Připravený základ upravíte podle svých představ.</p></div></div><div className="st-templates large">{TEMPLATES.map((t, i) => <TemplateCard key={t.id} template={t} i={i} onClick={() => start(t.type, t.id)} />)}</div></section>}
      <footer className="st-footer"><b>SLIDE STUDIO</b><span>Nové projekty se ukládají v tomto prohlížeči.</span></footer>
    </div>
    {dialog && <div className="st-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setDialog(false); }}><section className="st-dialog" role="dialog" aria-modal="true"><button className="st-close" onClick={() => setDialog(false)} aria-label="Zavřít"><X size={18} /></button><small>NOVÝ ZAČÁTEK</small><h2>Co jdeme vytvořit?</h2><p>Vyberte typ projektu a pojmenujte ho.</p><div className="st-type-grid">{(['presentation', 'quiz', 'show', 'blank'] as ProjectType[]).map(t => <button key={t} className={type === t ? 'chosen' : ''} onClick={() => { setType(t); setTemplateId(''); }}><b>{t === 'presentation' ? <Presentation /> : t === 'quiz' ? <Trophy /> : t === 'show' ? <Film /> : <Plus />}</b>{PROJECT_TYPE_INFO[t].label}{type === t && <Check size={14} />}</button>)}</div><label className="st-field">Název projektu<input autoFocus maxLength={80} value={name} onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') create(); }} /></label>{error && <p className="st-error">{error}</p>}<button className="st-button accent wide" onClick={create}><Plus size={16} /> Vytvořit projekt <ArrowRight size={16} /></button></section></div>}
    </main>;
}

function Quick({ icon, title, desc, onClick }: { icon: ReactNode; title: string; desc: string; onClick: () => void }) {
  return <button className="st-quick-card" onClick={onClick}><span>{icon}</span><b>{title}</b><small>{desc}</small><ArrowRight size={15} /></button>;
}
function VimCard({ onOpen }: { onOpen: () => void }) {
  return <article className="st-project-card"><button className="st-cover vim" onClick={onOpen}><SlideImage slide={vimSlides[0]} /><span><small>HOTOVÝ PROJEKT</small><b>VÍM</b><small>KVÍZOVÁ SHOW</small></span></button><div className="st-card-body"><small>KVÍZ / PREZENTACE</small><h3>{VIM_PROJECT.name}</h3><div className="st-meta"><span><Grid2X2 size={13} /> {VIM_PROJECT.slideCount} snímků</span><span><AudioLines size={13} /> Zvuk a animace</span></div><button className="st-card-action dark" onClick={onOpen}>Otevřít projekt <ArrowRight size={15} /></button></div></article>;
}
function ProjectCard({ project, open, rename, remove }: { project: StudioProject; open: () => void; rename: () => void; remove: () => void }) {
  const slide = project.slides[0];
  return <article className="st-project-card"><button className="st-cover" style={{ background: slide?.background ?? '#e9e5dc' }} onClick={open}>{slide ? <MiniSlide slide={slide} /> : <span className="st-blank"><Plus size={24} /> PRÁZDNÝ PROJEKT</span>}</button><div className="st-card-body"><div className="st-card-title"><small>{PROJECT_TYPE_INFO[project.type].label.toUpperCase()}</small><div><h3>{project.name}</h3><span><button aria-label="Přejmenovat" onClick={rename}><Pencil size={14} /></button><button aria-label="Smazat" onClick={() => { if (window.confirm('Odstranit projekt „' + project.name + '“?')) remove(); }}><Trash2 size={14} /></button></span></div></div><div className="st-meta"><span><Grid2X2 size={13} /> {slideCountLabel(project.slides.length)}</span><span><Clock3 size={13} /> {new Date(project.updatedAt).toLocaleDateString('cs-CZ')}</span></div><button className="st-card-action" onClick={open}>Pokračovat v úpravách <ArrowRight size={15} /></button></div></article>;
}
function MiniSlide({ slide }: { slide: StudioSlide }) {
  return <div className="st-mini" style={{ background: slide.background, color: readableTextColor(slide.background), textAlign: slide.align }}><b>{slide.title}</b><span>{slide.kind === 'question' ? 'A  B  C  D' : slide.body}</span></div>;
}
function TemplateCard({ template, i, onClick }: { template: (typeof TEMPLATES)[number]; i: number; onClick: () => void }) {
  const first = template.slides[0];
  return <button className={'st-template-card t' + i} onClick={onClick}><div style={{ background: first.background, color: readableTextColor(first.background) }}><small>ŠABLONA · {template.slides.length} SNÍMKŮ</small><b>{first.title}</b><span>{first.body}</span></div><strong>{template.name}</strong><small>{template.description}</small><i><Plus size={15} /></i></button>;
}

function Editor({ project: initial, index, onIndex, onBack, onPlay }: { project: StudioProject; index: number; onIndex: (i: number) => void; onBack: () => void; onPlay: () => void }) {
  const { projects } = useProjects();
  const project = projects.find(p => p.id === initial.id) ?? initial;
  const [addMenu, setAddMenu] = useState(false);
  const [error, setError] = useState('');
  const [nameDraft, setNameDraft] = useState(project.name);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  useEffect(() => setNameDraft(project.name), [project.id, project.name]);
  const currentIndex = Math.max(0, Math.min(index, project.slides.length - 1));
  const slide = project.slides[currentIndex];
  const save = (next: StudioProject) => { try { projectStore.save(next); setError(''); } catch (e) { setError(e instanceof Error ? e.message : 'Uložení selhalo.'); } };
  const edit = (fn: (p: StudioProject) => StudioProject) => save(fn(project));
  const reorder = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= project.slides.length || to >= project.slides.length) return;
    edit(p => moveSlide(p, from, to));
    if (currentIndex === from) onIndex(to);
    else if (from < currentIndex && to >= currentIndex) onIndex(currentIndex - 1);
    else if (from > currentIndex && to <= currentIndex) onIndex(currentIndex + 1);
  };
  const exportBackup = () => {
    const backup = { format: 'slide-studio-project', version: 1, project };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = (project.name.replace(/[^a-zA-Z0-9-]+/g, '-') || 'slide-studio-project') + '.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };
  const add = (kind: SlideKind) => { edit(p => addSlide(p, kind, slide ? currentIndex : -1)); onIndex(slide ? currentIndex + 1 : 0); setAddMenu(false); };
  const upload = (file?: File) => {
    if (!file || !slide) return;
    if (!file.type.startsWith('image/') || file.size > 2_500_000) { setError('Použijte obrázek do 2,5 MB.'); return; }
    const reader = new FileReader(); reader.onload = () => edit(p => updateSlide(p, slide.id, { imageUrl: String(reader.result ?? '') })); reader.readAsDataURL(file);
  };
  return <main className="studio st-editor">
    <header className="st-editor-top"><button className="st-brand" onClick={onBack}><span className="st-mark"><i /><i /><i /></span><b>slide<span>studio</span></b></button><button className="st-back" onClick={onBack}><ArrowLeft size={15} /> Projekty</button><input className="st-project-name" aria-label="Název projektu" value={nameDraft} onChange={e => setNameDraft(e.target.value)} onBlur={() => { const next = renameProject(project, nameDraft); setNameDraft(next.name); if (next !== project) save(next); }} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} /><span className="st-saved"><Check size={13} /> {error ? 'Chyba uložení' : 'Uloženo'}</span><button className="st-button outline" onClick={exportBackup}><Download size={14} /> Záloha</button><button className="st-button outline" onClick={onPlay}><Play size={14} /> Náhled</button><button className="st-button dark" onClick={onPlay}><MonitorPlay size={15} /> Prezentovat</button></header>
    <div className="st-editor-grid">
      <aside className="st-slide-list"><div className="st-rail-head">SNÍMKY <span>{project.slides.length}</span></div>{project.slides.map((s, i) => <div
        className={'st-thumb-wrap' + (i === currentIndex ? ' selected' : '') + (dragIndex === i ? ' dragging' : '') + (dropIndex === i ? ' drop-target' : '')}
        key={s.id}
        onDragOver={event => { event.preventDefault(); setDropIndex(current => current === i ? current : i); }}
        onDragLeave={event => { if (event.currentTarget === event.target) setDropIndex(current => current === i ? null : current); }}
        onDrop={event => {
          event.preventDefault();
          const transferText = event.dataTransfer.getData('text/plain');
          const transferred = transferText ? Number(transferText) : -1;
          const from = dragIndex ?? (Number.isInteger(transferred) ? transferred : -1);
          if (from >= 0) reorder(from, i);
          setDragIndex(null);
          setDropIndex(null);
        }}
      ><button className="st-thumb" draggable onDragStart={event => { setDragIndex(i); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', String(i)); }} onDragEnd={() => { setDragIndex(null); setDropIndex(null); }} onClick={() => onIndex(i)}><MiniSlide slide={s} /><span>{String(i + 1).padStart(2, '0')}</span></button><div className="st-thumb-buttons"><button title="Nahoru" aria-label="Posunout snímek nahoru" disabled={i === 0} onClick={() => reorder(i, i - 1)}><ArrowUp /></button><button title="Dolů" aria-label="Posunout snímek dolů" disabled={i === project.slides.length - 1} onClick={() => reorder(i, i + 1)}><ArrowDown /></button><button title="Duplikovat" onClick={() => { edit(p => duplicateSlide(p, s.id)); onIndex(i + 1); }}><Copy /></button><button title="Smazat" aria-label="Smazat snímek" onClick={() => { if (window.confirm('Smazat snímek?')) { edit(p => removeSlide(p, s.id)); if (i < currentIndex) onIndex(currentIndex - 1); else if (i === currentIndex) onIndex(Math.max(0, Math.min(i, project.slides.length - 2))); } }}><Trash2 /></button></div></div>)}<div className="st-add-wrap"><button className="st-add" onClick={() => setAddMenu(!addMenu)}><Plus size={14} /> Přidat snímek</button>{addMenu && <div className="st-add-menu">{(['title', 'text', 'image', 'question', 'countdown', 'ending'] as SlideKind[]).map(k => <button key={k} onClick={() => add(k)}>{k === 'title' ? 'Titulní' : k === 'text' ? 'Text' : k === 'image' ? 'Obrázek' : k === 'question' ? 'Otázka se 4 odpověďmi' : k === 'countdown' ? 'Odpočet' : 'Závěr'}</button>)}</div>}</div></aside>
      <section className="st-canvas"><div className="st-canvas-head"><span>{slide ? 'SNÍMEK ' + (currentIndex + 1) : 'PRÁZDNÉ PLÁTNO'}</span><span>FORMÁT 16:9</span></div>{slide ? <div className="st-canvas-frame"><Artwork slide={slide} /></div> : <div className="st-canvas-empty"><h2>Začněte prvním snímkem</h2><p>Vyberte typ snímku, který chcete vytvořit.</p><button className="st-button accent" onClick={() => add('title')}><Plus size={15} /> Přidat titulní snímek</button></div>}<div className="st-canvas-foot"><span>{project.slides.length ? (currentIndex + 1) + ' / ' + project.slides.length : 'Zatím žádné snímky'}</span><span><Save size={13} /> Automatické ukládání</span></div></section>
      <aside className="st-inspector"><h3><Settings2 size={16} /> Vlastnosti snímku</h3>{slide ? <>
        <small className="st-inspector-kind">{slide.kind.toUpperCase()}</small>
        <label className="st-field">Nadpis<textarea rows={2} value={slide.title} onChange={e => edit(p => updateSlide(p, slide.id, { title: e.target.value }))} /></label>
        <label className="st-field">Text / podtitul<textarea rows={3} value={slide.body} onChange={e => edit(p => updateSlide(p, slide.id, { body: e.target.value }))} /></label>
        {slide.kind === 'image' && <><label className="st-field">URL obrázku<input value={slide.imageUrl.startsWith('data:') ? '' : slide.imageUrl} onChange={e => edit(p => updateSlide(p, slide.id, { imageUrl: e.target.value }))} placeholder="https://…" /></label><label className="st-upload"><ImagePlus size={15} /> Nahrát obrázek<input type="file" accept="image/*" onChange={e => upload(e.target.files?.[0])} /></label></>}
        {slide.kind === 'question' && <div className="st-answers"><small>ODPOVĚDI · OZNAČTE SPRÁVNOU</small>{slide.answers.map((answer, i) => <label key={i}><input type="radio" name="correct" checked={slide.correctAnswer === i} onChange={() => edit(p => updateSlide(p, slide.id, { correctAnswer: i }))} /><span>{String.fromCharCode(65 + i)}</span><input value={answer} onChange={e => edit(p => updateSlide(p, slide.id, { answers: setAnswer(slide.answers, i, e.target.value) }))} /></label>)}</div>}
        {slide.kind === 'countdown' && <label className="st-field">Délka odpočtu (sekundy)<input type="number" min="1" max="3600" value={slide.countdownSeconds} onChange={e => edit(p => updateSlide(p, slide.id, { countdownSeconds: Number(e.target.value) }))} /></label>}
        <hr /><label className="st-field">Barva pozadí<input type="color" value={slide.background} onChange={e => edit(p => updateSlide(p, slide.id, { background: e.target.value }))} /></label>
        <label className="st-field">Zarovnání<select value={slide.align} onChange={e => edit(p => updateSlide(p, slide.id, { align: e.target.value as 'left' | 'center' | 'right' }))}><option value="left">Vlevo</option><option value="center">Na střed</option><option value="right">Vpravo</option></select></label>
        <label className="st-field">Velikost písma · {Math.round(slide.fontScale * 100)} %<input type="range" min=".6" max="1.8" step=".1" value={slide.fontScale} onChange={e => edit(p => updateSlide(p, slide.id, { fontScale: Number(e.target.value) }))} /></label>
        {error && <p className="st-error">{error}</p>}
      </> : <p className="st-muted">Nejdříve přidejte nebo vyberte snímek.</p>}</aside>
    </div>
  </main>;
}

function Artwork({ slide }: { slide: StudioSlide }) {
  return <div className="st-artwork" style={{ background: slide.background, color: readableTextColor(slide.background), textAlign: slide.align }}>
    {slide.kind === 'image' && slide.imageUrl && <img src={slide.imageUrl} alt="" />}
    <h2 style={{ fontSize: 'clamp(24px, 4vw, 65px)', transform: 'scale(' + slide.fontScale + ')' }}>{slide.title}</h2><p>{slide.body}</p>
    {slide.kind === 'question' && <div className="st-answer-cards">{slide.answers.map((a, i) => <span key={i}><b>{String.fromCharCode(65 + i)}</b>{a}</span>)}</div>}
    {slide.kind === 'countdown' && <strong className="st-count">{slide.countdownSeconds}<small>SEKUND</small></strong>}
    <small className="st-watermark">SLIDE STUDIO</small>
  </div>;
}

function Player({ project, index, onIndex, onExit }: { project: StudioProject; index: number; onIndex: (n: number) => void; onExit: () => void }) {
  const slide = project.slides[Math.min(Math.max(index, 0), Math.max(0, project.slides.length - 1))];
  const [revealed, setRevealed] = useState(false);
  const [seconds, setSeconds] = useState(slide?.countdownSeconds ?? 30);
  useEffect(() => { setRevealed(false); setSeconds(slide?.countdownSeconds ?? 30); }, [slide?.id]);
  useEffect(() => {
    if (!slide || slide.kind !== 'countdown') return;
    const timer = window.setInterval(() => {
      setSeconds(value => {
        if (value <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [slide?.id]);
  const next = () => { if (slide?.kind === 'question' && !revealed) setRevealed(true); else if (index < project.slides.length - 1) onIndex(index + 1); else onExit(); };
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onExit(); if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); } if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [index, revealed, slide?.id]);
  if (!slide) return <div className="st-player-empty">Tento projekt zatím nemá snímky. <button onClick={onExit}>Zpět do editoru</button></div>;
  return <main className="st-player"><section className="st-player-stage"><Artwork slide={slide} />{slide.kind === 'countdown' && <strong className="st-player-time">{seconds}</strong>}{slide.kind === 'question' && revealed && <div className="st-reveal"><small>SPRÁVNÁ ODPOVĚĎ</small><b>{String.fromCharCode(65 + slide.correctAnswer)} · {slide.answers[slide.correctAnswer]}</b></div>}</section><footer><button onClick={onExit}><X size={15} /> Ukončit prezentaci</button><span>{index + 1} / {project.slides.length}</span><button onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.(); }}><Maximize size={15} /> Celá obrazovka</button><button onClick={next}>{slide.kind === 'question' && !revealed ? 'Odhalit odpověď' : 'Další snímek'} <ArrowRight size={15} /></button></footer></main>;
}
