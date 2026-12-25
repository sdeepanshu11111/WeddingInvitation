"use client";
import { Row } from "./Scroll";
import React, { useRef, useState } from "react";
import type { Asset, EventItem, Field, FieldGroup } from "@/lib/types";
import { compressImage, mediaDuration, readAsDataURL } from "@/lib/project";
import { changeEvent } from "@/lib/mine";
import { isMine } from "@/lib/mine";
import { DATE_OF, eventSample, fit, isExample, isFact, splitVenue, type Held } from "@/lib/steps";

type Setter = (key: string, value: any) => void;

const MAX_VIDEO_MB = 80;

/** Renders a template's field groups. Adding a new field type = one case below. */
export function FieldGroups({
  groups,
  project,
  defaults,
  set,
  onError,
}: {
  groups: FieldGroup[];
  project: Held;
  defaults: Record<string, any>;
  set: Setter;
  onError: (msg: string) => void;
}) {
  return (
    <>
      {groups.map((g, i) => (
        <details key={g.title} className="group" open={i < 2}>
          <summary>{g.title}</summary>
          <div className="group-body">
            {g.fields.map((f) => (
              <div key={f.key} data-field={f.key} style={{ display: "contents" }}>
                <FieldInput field={f} value={project.data[f.key]} set={set} onError={onError} {...hintsFor(f, project, defaults)} />
              </div>
            ))}
          </div>
        </details>
      ))}
    </>
  );
}

function Label({ field, value }: { field: Field; value: any }) {
  const max = "max" in field && field.type !== "gallery" ? field.max : undefined;
  return (
    <div className="lbl">
      <span>{field.label}</span>
      {max ? <em>{String(value ?? "").length}/{max}</em> : null}
    </div>
  );
}

/** What a field shows of the design's example: names, parents, venue, dates and functions that are somebody else's stand as a
    hint in an empty box, never as text to delete first or a date that looks chosen. */
export function hintsFor(f: Field, p: Held, defaults: Record<string, any>): { sample?: any; example?: boolean; unsure?: boolean } {
  if (f.type === "events") return { sample: defaults[f.key] };
  if (f.type === "date" || f.type === "time") {
    const example = isExample(f.key, p, defaults);
    // Their date with the design's hour beside it: guests plan by that hour, so it is asked about.
    return { example, unsure: !example && f.type === "time" && f.key in DATE_OF && !!p.data[f.key] && p.data[f.key] === defaults[f.key] && !isMine(p.mine, f.key) };
  }
  return isFact(f.key) && typeof defaults[f.key] === "string" && defaults[f.key] ? { sample: defaults[f.key], example: isExample(f.key, p, defaults) } : {};
}

/** `sample`, `example`: see hintsFor. `phone`: the phone studio's date boxes (one big button that opens the phone's picker). */
export function FieldInput({ field, value, set, onError, sample, example, unsure, one, phone }: { field: Field; value: any; set: Setter; onError: (m: string) => void; sample?: any; example?: boolean; unsure?: boolean; one?: OneEvent; phone?: boolean }) {
  const shown = example ? "" : value ?? "";
  const type = (v: string) => set(field.key, v);
  switch (field.type) {
    case "text":
      return (
        <div className="field">
          <Label field={field} value={shown} />
          <input
            className="input"
            enterKeyHint="next"
            autoComplete="off"
            autoCapitalize={sample ? "words" : undefined}
            value={shown}
            maxLength={field.max}
            placeholder={sample ? "e.g. " + sample : field.placeholder}
            onChange={(e) => type(e.target.value)}
          />
          {field.hint ? <div className="hint">{field.hint}</div> : null}
        </div>
      );
    case "textarea":
      return (
        <div className="field">
          <Label field={field} value={shown} />
          <textarea
            className="input"
            rows={sample === undefined ? 3 : 2}
            value={shown}
            maxLength={field.max}
            placeholder={sample ? "e.g. " + sample : field.placeholder}
            onChange={(e) => type(e.target.value)}
          />
          {field.hint ? <div className="hint">{field.hint}</div> : null}
        </div>
      );
    case "date":
    case "time":
      return (
        <div className="field">
          <Label field={field} value={value} />
          {phone ? (
            <PickBox type={field.type} label={field.label} value={shown} onPick={type} />
          ) : (
            <input className="input" type={field.type} value={shown} onChange={(e) => type(e.target.value)} />
          )}
          {unsure ? (
            <button type="button" className="chip add-chip same" onClick={() => type(value)}>
              Is {pretty(value)} right? Tap for yes, or change it above
            </button>
          ) : null}
        </div>
      );
    case "select":
      return (
        <div className="field">
          <Label field={field} value={value} />
          <select className="input" value={value ?? ""} onChange={(e) => set(field.key, e.target.value)}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );
    case "toggle":
      return (
        <div className="field toggle">
          <span className="lbl" style={{ margin: 0 }}>{field.label}</span>
          <button
            type="button"
            aria-pressed={value !== false}
            aria-label={field.label}
            className={"switch" + (value !== false ? " on" : "")}
            onClick={() => set(field.key, value === false)}
          />
        </div>
      );
    case "image":
      return <ImageField field={field} value={value} set={set} onError={onError} />;
    case "gallery":
      return <GalleryField field={field} value={value} set={set} onError={onError} />;
    case "video":
      return <VideoField field={field} value={value} set={set} onError={onError} />;
    case "events":
      return <EventsField field={field} value={value} set={set} one={one} samples={sample} phone={phone} />;
  }
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-02-14" → "Sun, 14 Feb 2027", "19:00" → "7:00 PM". */
function pretty(v: string): string {
  const d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v);
  if (d) return DAYS[new Date(Date.UTC(+d[1], +d[2] - 1, +d[3])).getUTCDay()] + ", " + +d[3] + " " + MONTHS[+d[2] - 1] + " " + d[1];
  const t = /^(\d\d):(\d\d)/.exec(v);
  return t ? (+t[1] % 12 || 12) + ":" + t[2] + (+t[1] < 12 ? " AM" : " PM") : v;
}

/** The phone's own date or time picker behind one plain button. The native box is there, over the words but unseen: empty, it
    says "dd/mm/yyyy" on Android and nothing at all on iPhones. Empty, the picker opens on this month. */
function PickBox({ type, label, value, onPick }: { type: "date" | "time"; label: string; value: string; onPick: (v: string) => void }) {
  return (
    <div className="pick">
      <span className={"input" + (value ? "" : " none")} aria-hidden>
        {value ? pretty(value) : "Choose " + type}
      </span>
      <input type={type} aria-label={label} value={value} onChange={(e) => onPick(e.target.value)} />
    </div>
  );
}

/** Venue and address in one box (phone studio), told apart by the first comma or line (lib/steps.ts, splitVenue). */
export function VenueBox({ name, rest, project, defaults, set }: { name: Extract<Field, { type: "text" }>; rest: Extract<Field, { type: "text" | "textarea" }>; project: Held; defaults: Record<string, any>; set: Setter }) {
  const { data } = project;
  const [raw, setRaw] = useState<string | null>(null); // as they type it: a comma stays a comma
  const joined = [data[name.key], data[rest.key]].filter(Boolean).join("\n");
  const hint = [defaults[name.key], defaults[rest.key]].filter(Boolean).join(", ").replace(/\n/g, ", ");
  const [, typed] = splitVenue(raw ?? "", name.max ?? 40);
  const kept = fit(typed, rest.max ?? 100);
  return (
    <div className="field">
      <Label field={{ ...name, max: undefined }} value="" />
      <textarea
        className="input"
        rows={2}
        value={raw ?? (isExample(name.key, project, defaults) && (!data[rest.key] || isExample(rest.key, project, defaults)) ? "" : joined)}
        placeholder={hint ? "e.g. " + hint : name.placeholder}
        autoComplete="off"
        autoCapitalize="words"
        onChange={(e) => {
          const [n, r] = splitVenue(e.target.value, name.max ?? 40);
          setRaw(e.target.value);
          set(name.key, n);
          set(rest.key, fit(r, rest.max ?? 100));
        }}
      />
      {kept !== typed ? (
        <div className="hint" role="status">
          Too long for this design. Guests see it up to &ldquo;{kept.slice(-28).replace(/^\S*\s/, "")}&rdquo;.
        </div>
      ) : null}
    </div>
  );
}

/* ---------------- media fields ---------------- */

function Drop({
  accept,
  multiple,
  onFiles,
  children,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  children: React.ReactNode;
}) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);
  return (
    <label
      className={"drop" + (over ? " over" : "")}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          onFiles(Array.from(e.target.files || []));
          e.target.value = "";
        }}
      />
      {children}
    </label>
  );
}

function ImageField({ field, value, set, onError }: { field: Extract<Field, { type: "image" }>; value: Asset | null; set: Setter; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const take = async (files: File[]) => {
    const f = files.find((x) => x.type.startsWith("image/"));
    if (!f) return onError("That file is not an image.");
    setBusy(true);
    try {
      set(field.key, { src: await compressImage(f), name: f.name, kind: "image" } satisfies Asset);
    } catch {
      onError("Could not read that image.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="field">
      <Label field={field} value={value} />
      {value?.src ? (
        <div className="media-row">
          <img src={value.src} alt="" />
          <div className="meta">
            <div>{value.name}</div>
            <small>{field.ratio ? "Best crop " + field.ratio : "Image"}</small>
          </div>
          <button className="btn sm ghost" onClick={() => set(field.key, null)}>
            Remove
          </button>
        </div>
      ) : (
        <Drop accept="image/*" onFiles={take}>
          {busy ? "Processing..." : <><span className="desk-only">Drop a photo or click to upload</span><span className="mob-only">+ Choose a photo</span></>}
        </Drop>
      )}
      {field.hint ? <div className="hint">{field.hint}</div> : null}
    </div>
  );
}

function GalleryField({ field, value, set, onError }: { field: Extract<Field, { type: "gallery" }>; value: Asset[] | null; set: Setter; onError: (m: string) => void }) {
  const items: Asset[] = Array.isArray(value) ? value : [];
  const [busy, setBusy] = useState(false);
  const add = async (files: File[]) => {
    const imgs = files.filter((x) => x.type.startsWith("image/")).slice(0, field.max - items.length);
    if (!imgs.length) return onError(items.length >= field.max ? "Gallery is full (" + field.max + " max)." : "No images in that selection.");
    setBusy(true);
    try {
      const out: Asset[] = [];
      for (const f of imgs) out.push({ src: await compressImage(f, 1800, 0.88), name: f.name, kind: "image" });
      set(field.key, [...items, ...out]);
    } finally {
      setBusy(false);
    }
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    set(field.key, next);
  };
  return (
    <div className="field">
      <div className="lbl">
        <span>{field.label}</span>
        <em>
          {items.length}/{field.max}
        </em>
      </div>
      <div className="gallery">
        {items.map((a, i) => (
          <div className="g" key={i}>
            <img src={a.src} alt="" />
            <span className="n">{i + 1}</span>
            <div className="ctl">
              <button title="Move earlier" onClick={() => move(i, -1)}>
                ←
              </button>
              <button title="Remove" onClick={() => set(field.key, items.filter((_, k) => k !== i))}>
                ✕
              </button>
              <button title="Move later" onClick={() => move(i, 1)}>
                →
              </button>
            </div>
          </div>
        ))}
        {items.length < field.max ? (
          <label className="add">
            <input type="file" accept="image/*" multiple hidden onChange={(e) => { add(Array.from(e.target.files || [])); e.target.value = ""; }} />
            {busy ? "…" : "+"}
          </label>
        ) : null}
      </div>
      {field.hint ? <div className="hint">{field.hint}</div> : null}
    </div>
  );
}

function VideoField({ field, value, set, onError }: { field: Extract<Field, { type: "video" }>; value: Asset | null; set: Setter; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const take = async (files: File[]) => {
    const f = files.find((x) => x.type.startsWith("video/"));
    if (!f) return onError("That file is not a video.");
    if (f.size > MAX_VIDEO_MB * 1024 * 1024) return onError("Video is over " + MAX_VIDEO_MB + " MB. Trim or compress it first.");
    setBusy(true);
    try {
      const src = await readAsDataURL(f);
      const duration = await mediaDuration(src, "video");
      set(field.key, { src, name: f.name, kind: "video", duration } satisfies Asset);
    } catch {
      onError("Could not read that video.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="field">
      <Label field={field} value={value} />
      {value?.src ? (
        <div className="media-row">
          <video src={value.src} muted />
          <div className="meta">
            <div>{value.name}</div>
            <small>{value.duration ? value.duration.toFixed(1) + "s" : "Video"}</small>
          </div>
          <button className="btn sm ghost" onClick={() => set(field.key, null)}>
            Remove
          </button>
        </div>
      ) : (
        <Drop accept="video/mp4,video/webm,video/quicktime" onFiles={take}>
          {busy ? "Loading video..." : <><span className="desk-only">Drop an MP4 / MOV / WebM clip</span><span className="mob-only">+ Choose a video</span></>}
        </Drop>
      )}
      {field.hint ? <div className="hint">{field.hint}</div> : null}
    </div>
  );
}

/* ---------------- multi-event list (Haldi, Mehendi, Sangeet, Pheras ...) ---------------- */

/** The phone studio shows one function at a time, picked from a row of chips (`at` = items.length: adding one). */
export type OneEvent = { at: number; open: (i: number) => void };

function EventsField({ field, value, set, one, samples, phone }: { field: Extract<Field, { type: "events" }>; value: EventItem[] | null; set: Setter; one?: OneEvent; samples?: EventItem[]; phone?: boolean }) {
  const items: EventItem[] = Array.isArray(value) ? value : [];
  const listId = "presets-" + field.key;
  const put = (next: EventItem[]) => set(field.key, next);
  const patch = (i: number, p: Partial<EventItem>) => put(items.map((e, k) => (k === i ? changeEvent(e, p) : e)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    put(next);
    one?.open(j);
  };
  const add = (name: string) => {
    if (items.length >= field.max) return;
    const last = items[items.length - 1];
    one?.open(items.length);
    // Beside the last one, as far as that is theirs: an example's day and place stay an example.
    put([...items, { name, date: last?.date ?? "", time: "", venue: last?.venue ?? "", mine: (last?.mine ?? []).filter((k) => k === "date" || k === "venue") }]);
  };
  const unused = field.presets.filter((p) => !items.some((e) => e.name.toLowerCase() === p.toLowerCase()));
  return (
    <div className="field">
      <div className="lbl">
        <span>{field.label}</span>
        <em>
          {items.length}/{field.max}
        </em>
      </div>
      <datalist id={listId}>
        {field.presets.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      {one ? (
        <Row className="event-tabs" keep={one.at + "/" + items.length}>
          {items.map((e, i) => (
            <button key={i} className={i === one.at ? "on" : ""} aria-pressed={i === one.at} onClick={() => one.open(i)}>
              {e.name || "New function"}
            </button>
          ))}
          {items.length < field.max ? (
            <button className={"add" + (one.at >= items.length ? " on" : "")} onClick={() => one.open(items.length)}>
              + Add
            </button>
          ) : null}
        </Row>
      ) : null}
      <div className="events">
        {items.map((e, i) => {
          if (one && i !== one.at) return null;
          const x = eventSample(e, samples), date = x.date ? "" : e.date, time = x.time ? "" : e.time;
          // Most families use one place for several functions: one tap instead of typing it again.
          const same = phone && (x.venue || !e.venue) ? items.find((o, k) => k !== i && o.venue && !eventSample(o, samples).venue) : undefined;
          return (
          <div className="event" key={i} data-event={i}>
            <div className="event-head">
              <span className="event-n">{i + 1}</span>
              <input className="input" list={listId} value={e.name} placeholder="Function name" maxLength={30} onChange={(x) => patch(i, { name: x.target.value })} />
              <button className="mini" title="Move up" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button className="mini" title="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓</button>
              <button className="mini" title="Remove" aria-label={"Remove " + (e.name || "this function")} onClick={() => { put(items.filter((_, k) => k !== i)); one?.open(Math.max(0, i - 1)); }}>✕</button>
            </div>
            <div className="row2">
              {phone ? (
                <>
                  <PickBox type="date" label="Date" value={date} onPick={(v) => patch(i, { date: v })} />
                  <PickBox type="time" label="Time" value={time} onPick={(v) => patch(i, { time: v })} />
                </>
              ) : (
                <>
                  <input className="input" type="date" value={date} onChange={(x) => patch(i, { date: x.target.value })} />
                  <input className="input" type="time" value={time} onChange={(x) => patch(i, { time: x.target.value })} />
                </>
              )}
            </div>
            <input className="input" value={x.venue ? "" : e.venue} placeholder={x.was?.venue ? "Venue, e.g. " + x.was.venue : "Venue"} maxLength={50} onChange={(x) => patch(i, { venue: x.target.value })} />
            {same ? (
              <button type="button" className="chip add-chip same" onClick={() => patch(i, { venue: same.venue })}>
                Same place: {same.venue}
              </button>
            ) : null}
            <input className="input" value={e.note ?? ""} placeholder="Note (optional), e.g. Baraat at 6:30 PM" maxLength={50} onChange={(x) => patch(i, { note: x.target.value })} />
          </div>
          );
        })}
      </div>
      {items.length < field.max && (!one || one.at >= items.length) ? (
        <div className="chips" style={{ marginTop: 10 }}>
          {unused.slice(0, 6).map((p) => (
            <button key={p} className="chip add-chip" onClick={() => add(p)}>
              + {p}
            </button>
          ))}
          <button className="chip add-chip" onClick={() => add("")}>
            + Custom
          </button>
        </div>
      ) : null}
      {field.hint && (!one || one.at >= items.length) ? <div className="hint">{field.hint}</div> : null}
    </div>
  );
}

/* ---------------- music ---------------- */

export function MusicPanel({
  music,
  setMusic,
  onError,
}: {
  music: { src: string; name: string; volume: number; offset: number } | null;
  setMusic: (m: { src: string; name: string; volume: number; offset: number } | null) => void;
  onError: (m: string) => void;
}) {
  const take = async (files: File[]) => {
    const f = files.find((x) => x.type.startsWith("audio/"));
    if (!f) return onError("That file is not audio.");
    if (f.size > 25 * 1024 * 1024) return onError("Audio is over 25 MB.");
    setMusic({ src: await readAsDataURL(f), name: f.name, volume: 0.8, offset: 0 });
  };
  return (
    <div className="group-body">
      {music ? (
        <>
          <div className="media-row">
            <div style={{ width: 40, height: 40, borderRadius: 6, background: "var(--line)", display: "grid", placeItems: "center" }}>♪</div>
            <div className="meta">
              <div>{music.name}</div>
              <small>Fades out at the end automatically</small>
            </div>
            <button className="btn sm ghost" onClick={() => setMusic(null)}>
              Remove
            </button>
          </div>
          <div className="field">
            <div className="lbl">
              <span>Volume</span>
              <em>{Math.round(music.volume * 100)}%</em>
            </div>
            <input className="range" type="range" min={0} max={1} step={0.01} value={music.volume} onChange={(e) => setMusic({ ...music, volume: +e.target.value })} />
          </div>
          <div className="field">
            <div className="lbl">
              <span>Start song at</span>
              <em>{music.offset.toFixed(1)}s</em>
            </div>
            <input className="range" type="range" min={0} max={120} step={0.5} value={music.offset} onChange={(e) => setMusic({ ...music, offset: +e.target.value })} />
            <div className="hint">Skip a slow intro so the hook lands on the names.</div>
          </div>
        </>
      ) : (
        <Drop accept="audio/*" onFiles={take}>
          <span className="desk-only">Drop an MP3 / M4A / WAV</span>
          <span className="mob-only">+ Choose a song from your phone</span>
        </Drop>
      )}
    </div>
  );
}
