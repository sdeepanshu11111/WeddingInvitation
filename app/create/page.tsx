"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Frame, Stage } from "@/components/Frame";
import { ExportDialog } from "@/components/editor/ExportDialog";
import { MoreBelow, Row } from "@/components/editor/Scroll";
import { PhoneStudio } from "@/components/editor/PhoneStudio";
import { GetLink } from "@/components/editor/ShareDialog";
import { AgreeNote } from "@/components/PayTrust";
import { FieldGroups, MusicPanel } from "@/components/editor/Fields";
import { GuestExperience, QuizPanel, RsvpPanel } from "@/components/editor/GuestPanels";
import { PageGroup } from "@/components/editor/PagePanel";
import { TemplateGallery } from "@/components/editor/TemplateGallery";
import { CATEGORIES, countIn } from "@/lib/catalog";
import { fmt } from "@/lib/anim";
import { useArt } from "@/components/Drawn";
import { loadArt } from "@/lib/templates/art";
import { SIZES, buildTimeline, defaultProject, idbGet, idbSet } from "@/lib/project";
import { moveTo, opened, putNames, setValue } from "@/lib/carry";
import { PriceLine } from "@/components/editor/PriceLine";
import { occasionOf } from "@/lib/occasion";
import { takeStart } from "@/lib/start";
import { DESIGNS, TEMPLATES, getTemplate } from "@/lib/templates";
import { momentOf } from "@/lib/fieldScene";
import { PAYMENTS, VIDEO_EXPORT } from "@/lib/features";
import { PosterThumb } from "@/components/PosterThumb";
import { LegalLinks } from "@/components/LegalLinks";
import { LanguagePicker, languageOptions } from "@/components/LanguagePicker";
import { PalettePicker } from "@/components/PalettePicker";
import { baseOf } from "@/lib/variants";
import { Logo } from "@/components/site/SiteHeader";
import { startAnalytics, track, setPageProps } from "@/lib/analytics";
import { firstStep, stepsFor, type StepId } from "@/lib/steps";
import { type CategoryId, type Orientation, type Project, type TemplateDef } from "@/lib/types";
import { pageWanted, type PagePatch } from "@/lib/weddingPage";
import "./phone.css";

type View = Orientation | "both";

/** useLayoutEffect in the browser; a plain effect on the server, where layout effects only log a warning. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The design's letters, before its first picture: else the names stand there in Times for a moment and then change. At
    most a second, so a slow connection still gets its invitation at once. */
function lettersOf(t: TemplateDef, data: Record<string, any>): Promise<unknown> {
  const css = getComputedStyle(document.documentElement);
  const text = "Aa&0 " + Object.values(data).filter((v) => typeof v === "string").join(" ").slice(0, 600);
  const faces = [...new Set([t.fonts.display, t.fonts.script, t.fonts.body])].flatMap((f) => {
    const family = css.getPropertyValue(/--[\w-]+/.exec(f)?.[0] ?? "").trim();
    return family ? [400, 600].map((w) => document.fonts.load(w + " 40px " + family, text).catch(() => {})) : [];
  });
  return Promise.race([Promise.all(faces), new Promise((r) => setTimeout(r, 1000))]);
}

export default function Editor() {
  const [project, setProject] = useState<Project | null>(null);
  const [view, setView] = useState<View>("vertical");
  const [T, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [gallery, setGallery] = useState(false);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  // Phones get their own studio (components/editor/PhoneStudio.tsx); this page keeps the project, the clock and the dialogs.
  const [start, setStart] = useState<StepId>("names");
  const [undecided, setUndecided] = useState(false); // came without choosing a design
  const [saved, setSaved] = useState(false); // their own words are in this browser: the phone studio says so
  const [narrow, setNarrow] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => startAnalytics("editor"), []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px), (max-height: 520px) and (pointer: coarse)"); // or a large phone on its side
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* ---------- load / autosave ---------- */
  useEffect(() => {
    // /create?template=<id>&palette=<id>&o=vertical|horizontal comes from "Customize" on a template page.
    const q = new URLSearchParams(window.location.search);
    const want = TEMPLATES.find((t) => t.id === q.get("template"));
    if (q.toString()) window.history.replaceState(null, "", window.location.pathname); // a reload keeps the user's later edits
    // Opens on the first thing the invite does not know yet (lib/steps.ts, firstStep), its scene already drawn (`cue`).
    const open = async (proj: Project) => {
      const t = getTemplate(proj.templateId), step = firstStep(t, proj);
      loadArt(t).catch(() => {}); // useArt below asks again
      await lettersOf(t, proj.data);
      setStart(step);
      cue.current = { key: stepsFor(t).steps.find((s) => s.id === step)?.fields[0]?.key ?? "brideName", play: false };
      setView(proj.orientation);
      setProject(proj);
    };
    idbGet<Project>("project")
      .catch(() => undefined) // no IndexedDB (private mode): a fresh invite, with the design and names they came with
      .then((p) => {
        let proj = p && TEMPLATES.some((t) => t.id === p.templateId) ? opened(p) : defaultProject(want?.id ?? TEMPLATES[0].id);
        if (want) {
          if (want.id !== proj.templateId) {
            proj = moveTo(want.id, proj);
            track("template_selected", { template_id: want.id, source: "template_page" });
          }
          const pal = want.palettes.find((x) => x.id === q.get("palette"));
          const o = q.get("o");
          proj = { ...proj, paletteId: pal?.id ?? proj.paletteId, orientation: o === "horizontal" || o === "vertical" ? o : proj.orientation };
        }
        // Names typed in the home hero or on the template page: they see them in the invite from the first frame.
        const names = takeStart();
        if (names) proj = putNames(proj, names);
        theirs.current = !!proj.mine?.length;
        setSaved(!!p && theirs.current);
        setUndecided(!want && !theirs.current);
        open(proj);
        // The studio step of the funnel, and the design on every later studio event.
        setPageProps({ template_id: proj.templateId });
        track("studio_opened", { template_id: proj.templateId, has_design_param: !!want, has_draft: !!p, has_names: !!names });
      })
      .catch(() => {
        const proj = defaultProject(TEMPLATES[0].id); // a draft that cannot be read: a fresh invite
        open(proj);
        setPageProps({ template_id: proj.templateId });
        track("studio_opened", { template_id: proj.templateId, has_design_param: false, has_draft: false, has_names: false });
      });
  }, []);

  useEffect(() => {
    if (!project) return;
    const save = () => idbSet("project", project).then(() => theirs.current && setSaved(true), () => {});
    const id = setTimeout(save, 400);
    // Off to WhatsApp a moment after typing: the last words go too.
    const away = () => document.visibilityState === "hidden" && save();
    document.addEventListener("visibilitychange", away);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", away);
    };
  }, [project]);

  const toastEnd = useRef<ReturnType<typeof setTimeout>>();
  const say = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastEnd.current); // the last message's end must not take this one away
    toastEnd.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /* ---------- timelines (one per visible orientation) ---------- */
  const drawn = useArt(project ? getTemplate(project.templateId) : null);
  // Phones show one orientation: the other one is not worked out on every letter typed.
  const tlV = useMemo(() => (project && drawn && (!narrow || project.orientation === "vertical") ? buildTimeline({ ...project, orientation: "vertical" }) : null), [project, drawn, narrow]);
  const tlH = useMemo(() => (project && drawn && (!narrow || project.orientation === "horizontal") ? buildTimeline({ ...project, orientation: "horizontal" }) : null), [project, drawn, narrow]);
  const main = project ? (project.orientation === "vertical" ? tlV : tlH) : null;
  const loaded = !!main;
  const total = main?.total ?? 1;
  const speed = project?.speed ?? 1;

  /* The picture never jumps: a design just opened or picked is first drawn at the moment it should show (`cue`: a field's
     scene, words in), and when a change adds or takes away a scene, the one on screen stays on screen. Before the paint. */
  const cue = useRef<{ key: string; play: boolean } | null>(null);
  const drawnAt = useRef({ main, T });
  useIsoLayoutEffect(() => {
    const was = drawnAt.current.main, t = drawnAt.current.T;
    if (!main) return;
    if (cue.current) {
      // Phones wait, still, on what their first step asks for; the wide studio has the whole form beside it and plays.
      setT(momentOf(narrow ? cue.current.key : "brideName", main) ?? 0);
      setPlaying(cue.current.play || !narrow);
      cue.current = null;
    } else if (was && was !== main && was.template === main.template) {
      const i = was.slots.reduce((n, s, k) => (t >= s.start ? k : n), 0);
      const j = main.scenes.findIndex((s) => s.id === was.scenes[i].id);
      if (j >= 0 && main.slots[j].start !== was.slots[i].start) setT(main.slots[j].start + Math.min(t - was.slots[i].start, main.scenes[j].duration));
      else if (t > main.total) setT(main.total);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [main]);
  useIsoLayoutEffect(() => {
    drawnAt.current = { main, T };
  });

  /* ---------- playback clock ---------- */
  const behind = useRef(0); // how far (ms) the song has run ahead of the picture
  useEffect(() => {
    if (!playing || !loaded) return; // the drawing is still on its way: there is no length to play yet
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // Never below 0 (the first frame's time can lie before performance.now(), and T below 0 draws no scene at all), and a
      // stall is waited out: it used to jump over the scenes it covered. The song is brought back in step below.
      const dt = Math.max(0, Math.min(100, now - last));
      behind.current += Math.max(0, now - last - 100);
      last = now;
      setT((prev) => {
        const n = prev + dt * speed;
        if (n >= total) {
          setPlaying(false);
          return total;
        }
        return n;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, total, loaded]);

  /* ---------- music sync ---------- */
  const music = project?.music;
  useEffect(() => {
    const a = audio.current;
    if (!a || !music) return;
    behind.current = 0;
    if (playing) {
      a.currentTime = (music.offset || 0) + T / speed / 1000;
      a.play().catch(() => {});
    } else a.pause();
    // Only resync on play/pause, not every frame
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, music?.src, music?.offset]);

  useEffect(() => {
    const a = audio.current;
    if (!a || !music) return;
    if (playing && behind.current > 300) {
      behind.current = 0;
      a.currentTime = (music.offset || 0) + T / speed / 1000;
    }
    const realLeft = (total - T) / speed;
    const fade = Math.min(1, realLeft / 2200, (T / speed) / 600 + 0.0001);
    a.volume = Math.max(0, Math.min(1, music.volume * fade));
  }, [T, total, speed, music, playing]);

  /* ---------- actions ---------- */
  const togglePlay = useCallback(() => {
    if (!playing && T >= total - 1) setT(0);
    setPlaying((p) => !p);
  }, [playing, T, total]);

  /** Tapping a field shows the scene it appears in, held still, so they watch their own words go in as they type. */
  const showField = (target: EventTarget) => {
    const key = (target as HTMLElement).closest?.("[data-field]")?.getAttribute("data-field");
    const at = key && main ? momentOf(key, main) : null;
    if (at == null) return;
    setPlaying(false);
    seek(at);
  };

  const seek = (t: number) => {
    setT(Math.max(0, Math.min(total, t)));
    if (playing && audio.current && music) audio.current.currentTime = (music.offset || 0) + t / speed / 1000;
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
      if (e.code === "ArrowRight") setT((t) => Math.min(total, t + 1000));
      if (e.code === "ArrowLeft") setT((t) => Math.max(0, t - 1000));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [togglePlay, total]);

  const update = (patch: Partial<Project>) => setProject((p) => (p ? { ...p, ...patch } : p));
  const edited = useRef(false);
  const theirs = useRef(false); // the draft holds something of theirs
  const touched = (key: string) => {
    // The first change of the visit: this visitor is making an invite, not only looking (the key, never the value).
    if (!edited.current && project) {
      edited.current = true;
      track("invite_edit_started", { template_id: project.templateId, field: key });
    }
    theirs.current = true;
  };
  const setField = (key: string, value: any) => {
    touched(key);
    setProject((p) => (p ? setValue(p, key, value) : p)); // noted as theirs (Project.mine)
  };
  /** The wedding page (components/editor/PagePanel.tsx): merged into what it holds by then. */
  const setPage = (patch: PagePatch) => {
    touched("page");
    setProject((p) => (p ? { ...p, page: { ...p.page, ...(typeof patch === "function" ? patch(p.page ?? {}) : patch) } } : p));
  };

  const chooseView = (v: View) => {
    setView(v);
    if (v !== "both") update({ orientation: v });
  };

  const wanted = useRef("");
  const chooseTemplate = (id: string, source: "sidebar" | "gallery" | "language") => {
    wanted.current = id;
    if (!project || id === project.templateId) return;
    track("template_selected", { template_id: id, source });
    // The current design stays on screen until the new one's drawing is here (lib/templates/art.ts).
    Promise.all([loadArt(getTemplate(id)), lettersOf(getTemplate(id), { ...getTemplate(id).defaults, ...project.data })]).then(
      () => {
        if (wanted.current !== id) return; // another design was picked meanwhile
        setPageProps({ template_id: id });
        cue.current = { key: "brideName", play: true }; // the picture they tapped, then it plays on
        setProject((p) => (p ? moveTo(id, p) : p));
      },
      () => say("This design did not load. Check your connection and try again."),
    );
  };

  const getLink = () => {
    if (project) track("share_dialog_opened", { template_id: project.templateId });
    setPlaying(false);
    setSharing(true);
  };

  // One tap, no stoppers (owner, 2026-11-23: the "Is this your real date and venue?" check is gone). Sample details are
  // still stored (project.sample at Get link), so guests get no calendar or directions for a made-up date or venue.
  const openShare = getLink;

  /** "Export MP4": the dialog where video export runs. The button only exists while VIDEO_EXPORT is on: the hosted
      site promotes the free invitation page and link, so it doesn't mention video at all. */
  const openExport = () => {
    track("video_export_clicked", { is_available: VIDEO_EXPORT });
    setPlaying(false);
    setExporting(true);
  };

  const importJSON = async (f: File) => {
    try {
      const file = JSON.parse(await f.text()) as Project;
      if (!TEMPLATES.some((t) => t.id === file.templateId)) throw new Error();
      const p = opened(file);
      await Promise.all([loadArt(getTemplate(p.templateId)), lettersOf(getTemplate(p.templateId), p.data)]);
      theirs.current = !!p.mine?.length;
      setUndecided(false);
      cue.current = { key: "brideName", play: false };
      setProject(p);
      setView(p.orientation);
      say("Project loaded");
    } catch {
      say("That is not a valid project file");
    }
  };

  if (!project || !main) {
    // What a slow phone, and a search engine, sees first (it used to be only "Loading studio…").
    return (
      <div className="studio-loading">
        <div>
          <h1>Make your wedding invitation</h1>
          <p>Choose a design, type your names, date and venue, and watch your invitation play as you type.</p>
          <p>
            When you like it, you get one link to send on WhatsApp. Guests open it in their phone&rsquo;s browser, add the functions to their
            calendar, open directions and reply. No app and no sign-up; making it is free.
          </p>
          <span role="status">Opening the studio…</span>
        </div>
      </div>
    );
  }

  const tpl = main.template;
  const linkLabel = occasionOf(tpl.id)?.link ?? "Get wedding link";
  const dialogs = (
    <>
      {music ? <audio ref={audio} src={music.src} preload="auto" /> : null}
      {exporting ? <ExportDialog project={project} onClose={() => setExporting(false)} /> : null}
      {sharing ? <GetLink project={project} onClose={() => setSharing(false)} /> : null}
      {gallery ? (
        <TemplateGallery
          current={project.templateId}
          orientation={project.orientation}
          initial={{ category: cat }}
          onClose={() => setGallery(false)}
          onPick={(id) => {
            setGallery(false);
            chooseTemplate(id, "gallery");
          }}
        />
      ) : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </>
  );
  const reset = () => {
    if (confirm("Start this design again? The names, dates and other fields go back to the examples. What you wrote for the page under the invitation stays."))
      setProject((p) => (p ? { ...defaultProject(p.templateId), ...(p.page ? { page: p.page } : null) } : p));
  };

  if (narrow) {
    return (
      <>
        <PhoneStudio
          project={project}
          main={main}
          T={T}
          playing={playing}
          start={start}
          undecided={undecided}
          saved={saved}
          linkLabel={linkLabel}
          seek={seek}
          setPlaying={setPlaying}
          togglePlay={togglePlay}
          setField={setField}
          setPage={setPage}
          update={(patch) => {
            if (patch.orientation) setView(patch.orientation);
            update(patch);
          }}
          chooseTemplate={chooseTemplate}
          getLink={openShare}
          openGallery={() => {
            setPlaying(false);
            setGallery(true);
          }}
          openExport={openExport}
          importJSON={importJSON}
          reset={reset}
          say={say}
        />
        {dialogs}
      </>
    );
  }
  if (!tlV || !tlH) return null; // both are there on wide screens

  // Colours sit right under the preview.
  const palNow = tpl.palettes.find((p) => p.id === project.paletteId) ?? tpl.palettes[0];
  const colours = <PalettePicker row palettes={tpl.palettes} value={palNow.id} onChange={(id) => update({ paletteId: id })} />;
  // Haldi, Mehendi, Sangeet, Reception and Engagement come in every state language too (lib/variants.ts).
  const hasLanguages = languageOptions(project.templateId).length > 0;
  const languages = <LanguagePicker templateId={project.templateId} onChange={(id) => chooseTemplate(id, "language")} />;
  const showBoth = view === "both";
  const activeScene = [...main.slots].reverse().find((s) => T >= s.start) ?? main.slots[0];

  const renderStage = (o: Orientation) => {
    const tl = o === "vertical" ? tlV : tlH;
    const { W, H } = SIZES[o];
    return (
      <Stage W={W} H={H} pad={view === "both" ? 18 : 28}>
        <Frame
          project={{ ...project, orientation: o }}
          template={tl.template}
          theme={tl.theme}
          scenes={tl.scenes}
          slots={tl.slots}
          total={tl.total}
          T={Math.min(T, tl.total)}
          playing={playing}
        />
      </Stage>
    );
  };

  return (
    <div className="app">
      {/* ---------------- top bar ---------------- */}
      <header className="topbar">
        <div className="brand">
          <Logo />
          <span className="crumb">
            <Link href="/templates">Templates</Link> / {tpl.name}
          </span>
        </div>
        <ol className="flow" aria-label="Steps">
          <li>
            <b>01</b> Design
          </li>
          <li>
            <b>02</b> Details
          </li>
          <li>
            <button onClick={openShare}>
              <b>03</b> {linkLabel}
            </button>
          </li>
        </ol>

        <div className="seg" role="tablist" aria-label="Format">
          <button className={view === "vertical" ? "on" : ""} onClick={() => chooseView("vertical")} title={SIZES.vertical.hint}>
            <span className="shape" style={{ width: 9, height: 15 }} /> 9:16
          </button>
          <button className={view === "horizontal" ? "on" : ""} onClick={() => chooseView("horizontal")} title={SIZES.horizontal.hint}>
            <span className="shape" style={{ width: 16, height: 9 }} /> 16:9
          </button>
          <button className={"both-btn" + (view === "both" ? " on" : "")} onClick={() => chooseView("both")} title="Preview both side by side">
            Both
          </button>
        </div>

        <label className="btn ghost" style={{ cursor: "pointer" }} title="Open a saved project file">
          <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJSON(e.target.files[0])} />
          Open
        </label>
        {VIDEO_EXPORT ? (
          <>
            <button className="btn" onClick={openShare} title="A link that plays the invitation in your guests' browser">
              {linkLabel}
            </button>
            <button className="btn primary" onClick={openExport}>
              Export MP4
            </button>
          </>
        ) : (
          <button className="btn primary" onClick={openShare} title="A link that plays the invitation in your guests' browser">
            {linkLabel}
          </button>
        )}
      </header>

      {/* ---------------- left: templates ---------------- */}
      <aside className="left">
        <button className="btn browse" onClick={() => { setPlaying(false); setGallery(true); }}>
          ▦ Browse all {DESIGNS.length} templates
        </button>
        <div className="section-title">Categories</div>
        <div className="side-cats">
          {(["all", ...CATEGORIES.map((c) => c.id)] as (CategoryId | "all")[]).map((id) => (
            <button key={id} className={"side-cat" + (cat === id ? " on" : "")} onClick={() => setCat(id)}>
              {id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label}
              <em>{countIn(DESIGNS, id)}</em>
            </button>
          ))}
        </div>
        <div className="tpl">
          {DESIGNS.filter((t) => cat === "all" || t.categories.includes(cat)).map((t) => (
            <button key={t.id} className={"tpl-card" + (t.id === baseOf(project.templateId) ? " on" : "")} onClick={() => chooseTemplate(t.id, "sidebar")}>
              <div className="tpl-thumb">
                <PosterThumb t={t} />
              </div>
              <div>
                <div className="tpl-name">
                  {t.name}
                  {t.isNew ? <span className="new">NEW</span> : null}
                </div>
                <div className="tpl-tag">{t.tagline}</div>
                <div className="chips">
                  {t.tags.map((x) => (
                    <span className="chip" key={x}>
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>

        <LegalLinks />
        <MoreBelow />
      </aside>

      {/* ---------------- centre: canvas + transport ---------------- */}
      <main className="center">
        <div className="canvas">
          <div className={"canvas-stage" + (showBoth ? " compare" : "")}>
            {showBoth ? (
              <>
                <div>
                  <span className="canvas-label">9:16 · 1080×1920</span>
                  {renderStage("vertical")}
                </div>
                <div>
                  <span className="canvas-label">16:9 · 1920×1080</span>
                  {renderStage("horizontal")}
                </div>
              </>
            ) : (
              renderStage(project.orientation)
            )}
          </div>
          <div className="looks">
            <span className="looks-label">
              Colours
            </span>
            {colours}
            {hasLanguages ? (
              <>
                <span className="looks-label">Language</span>
                {languages}
              </>
            ) : null}
          </div>
        </div>

        <div className="transport">
          <div className="transport-row">
            <button className="play" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
              {playing ? (
                <svg width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 1 L13 7 L3 13 Z" fill="currentColor" /></svg>
              )}
            </button>
            <span className="time">
              {fmt(T / speed)} / {fmt(total / speed)}
            </span>
            <Scrubber T={T} total={total} slots={main.slots} onSeek={seek} />
          </div>
          <Row className="scenes" keep={activeScene?.index}>
            {main.scenes.map((s, i) => (
              <button
                key={s.id}
                className={"scene-chip" + (activeScene?.index === i ? " on" : "")}
                onClick={() => seek(main.slots[i].start + (s.in?.dur ?? 0) + 200)}
              >
                {i + 1}. {s.label}
              </button>
            ))}
          </Row>
        </div>
      </main>

      {/* ---------------- right: content ---------------- */}
      <aside className="right" onFocus={(e) => showField(e.target)}>
        <p className="field-hint">Tap a field and the preview jumps to where it appears.</p>
        <FieldGroups groups={tpl.groups} project={project} defaults={tpl.defaults} set={setField} onError={say} />
        <PageGroup
          project={project}
          setPage={setPage}
          onError={say}
          pause={() => setPlaying(false)}
          toRsvp={() => {
            const d = document.querySelector<HTMLDetailsElement>("#studio-rsvp details");
            if (d) d.open = true;
            d?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />

        <details className="group" open={!!project.music}>
          <summary>Music</summary>
          <MusicPanel music={project.music} setMusic={(m) => update({ music: m })} onError={say} />
        </details>

        {/* Invite-level guest page settings (components/editor/GuestPanels.tsx): RSVP, the couple's quiz, and the
            interactive extras (all on by default, off per invite). */}
        <div id="studio-rsvp">
          <RsvpPanel project={project} update={update} />
        </div>
        <QuizPanel project={project} update={update} />
        <GuestExperience project={project} update={update} />

        <details className="group">
          <summary>Pacing</summary>
          <div className="group-body">
            <div className="field">
              <div className="lbl">
                <span>Animation speed</span>
                <em>
                  {project.speed.toFixed(2)}× · {(total / project.speed / 1000).toFixed(1)}s
                </em>
              </div>
              <input
                className="range"
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={project.speed}
                onChange={(e) => update({ speed: +e.target.value })}
              />
              <div className="hint">Lower = slower and more cinematic. Instagram favours under 30s.</div>
            </div>
            <button
              className="btn sm ghost"
              onClick={reset}
            >
              Reset template fields
            </button>
          </div>
        </details>
        {/* The end of the form, on every screen: one tap makes the link (components/editor/ShareDialog.tsx, GetLink). */}
        <div className="next-cta get-cta">
          <button className="btn primary" onClick={openShare}>
            {linkLabel} →
          </button>
          {PAYMENTS ? (
            <p className="get-price">
              <PriceLine project={project} page={pageWanted(project)} />
            </p>
          ) : null}
          <AgreeNote creating />
        </div>
        <MoreBelow />
      </aside>

      {dialogs}
    </div>
  );
}

function Scrubber({
  T,
  total,
  slots,
  onSeek,
}: {
  T: number;
  total: number;
  slots: { start: number }[];
  onSeek: (t: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const at = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    onSeek(((clientX - r.left) / r.width) * total);
  };
  const pct = (T / total) * 100;
  return (
    <div
      ref={ref}
      className="scrub"
      role="slider"
      aria-label="Timeline"
      aria-valuemin={0}
      aria-valuemax={Math.round(total)}
      aria-valuenow={Math.round(T)}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        at(e.clientX);
      }}
      onPointerMove={(e) => e.buttons === 1 && at(e.clientX)}
    >
      <div className="track" />
      {slots.slice(1).map((s, i) => (
        <div key={i} className="mark" style={{ left: (s.start / total) * 100 + "%" }} />
      ))}
      <div className="fill" style={{ width: pct + "%" }} />
      <div className="head" style={{ left: pct + "%" }} />
    </div>
  );
}
