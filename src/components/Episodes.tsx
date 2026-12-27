"use client";

import { FormEvent, useState } from "react";
import { euros, formatDate, youtubeEmbed } from "@/lib/format";
import { LEVELS, type Episode, type GameState } from "@/lib/types";
import { api, centsFromEuros, skillGlyph } from "@/lib/ui";
import { Icon } from "./icons";

export function Episodes({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Episode | "new" | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(state.episodes[0]?.id ?? null);
  const selected = state.episodes.find((episode) => episode.id === selectedId) ?? state.episodes[0] ?? null;
  const skill = selected ? state.skills.find((item) => item.id === selected.skillId) : null;
  const embed = selected ? youtubeEmbed(selected.youtubeUrl) : null;

  return (
    <section className="sheet">
      <div className="section-head">
        <h1>MISIONES</h1>
        <span className="meta">{state.episodes.length}</span>
      </div>
      {owner ? (
        <div className="edit-bar">
          <button className="primary" type="button" onClick={() => setEditing("new")}>＋ MISIÓN</button>
        </div>
      ) : null}

      {state.episodes.length === 0 ? (
        <div className="quest-list">
          {[1, 2, 3].map((number) => (
            <div className="quest locked-quest" key={number}>
              <span className="num">#{number}</span>
              <span>
                <strong>???</strong>
                <small>Bloqueada</small>
              </span>
              <span className="badge-mini"><Icon name="lock" /></span>
            </div>
          ))}
        </div>
      ) : (
        <div className="quest-log">
          <div className="quest-list">
            {state.episodes.map((episode) => {
              const linked = state.skills.find((item) => item.id === episode.skillId);
              return (
                <button
                  key={episode.id}
                  type="button"
                  className={`quest ${selected?.id === episode.id ? "active" : ""}`}
                  onClick={() => setSelectedId(episode.id)}
                >
                  <span className="num">#{episode.number}</span>
                  <span>
                    <strong>{episode.title}</strong>
                    <small>{episode.draft ? "Borrador · " : ""}{linked?.name ?? "—"} · {formatDate(episode.date)}</small>
                  </span>
                  <span className="badges">
                    {episode.leveledUp ? <span className="badge-mini" title="Subió de nivel"><Icon name="star" /></span> : null}
                    {episode.sold ? <span className="badge-mini" title="Vendido"><Icon name="coin" /></span> : null}
                  </span>
                </button>
              );
            })}
          </div>
          {selected ? (
            <article className="panel quest-detail">
              <div className="section-head">
                <h1>#{selected.number} {selected.title}</h1>
                {skill ? <span className="chip"><Icon name={skillGlyph(skill)} /> {skill.name}</span> : null}
              </div>
              <p className="muted">
                {formatDate(selected.date)}
                {selected.targetLevel != null ? ` · Nv ${selected.targetLevel}` : ""}
                {selected.leveledUp ? " · ★" : ""}
                {selected.sold ? ` · ${euros(selected.saleCents)}` : ""}
              </p>
              {embed ? <iframe className="embed" src={embed} title={selected.title} allowFullScreen /> : null}
              <Snapshot items={selected.startingInventory} notes={selected.startingNotes} label="Inicio" />
              {selected.process ? <p style={{ marginTop: 10 }}>{selected.process}</p> : null}
              {selected.failures ? <p className="muted">{selected.failures}</p> : null}
              {selected.result ? <p>{selected.result}</p> : null}
              <Snapshot items={selected.endingInventory} notes={selected.endingNotes} label="Fin" />
              {owner ? (
                <div className="row-actions" style={{ marginTop: 12 }}>
                  <button className="ghost" type="button" onClick={() => setEditing(selected)}>EDITAR</button>
                  <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/episodes/${selected.id}`, { method: "DELETE" }); })}>QUITAR</button>
                </div>
              ) : null}
            </article>
          ) : null}
        </div>
      )}
      {editing ? <EpisodeForm state={state} episode={editing === "new" ? null : editing} run={run} onClose={() => setEditing(null)} /> : null}
    </section>
  );
}

function Snapshot({
  items,
  notes,
  label,
}: {
  items: { name: string; quantity: number; icon: string }[];
  notes: string;
  label: string;
}) {
  return (
    <div style={{ marginTop: 10 }}>
      <p className="muted">{label}</p>
      <div className="snap">
        {items.length === 0 ? <span>—</span> : items.map((item, index) => (
          <span key={`${item.name}-${index}`}>{item.icon || "▣"} {item.name} ×{item.quantity}</span>
        ))}
      </div>
      {notes ? <p className="muted">{notes}</p> : null}
    </div>
  );
}

function EpisodeForm({
  state,
  episode,
  run,
  onClose,
}: {
  state: GameState;
  episode: Episode | null;
  run: (action: () => Promise<void>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    number: String(episode?.number ?? (state.episodes.at(-1)?.number ?? 0) + 1),
    title: episode?.title ?? "",
    date: episode?.date ?? new Date().toISOString().slice(0, 10),
    youtubeUrl: episode?.youtubeUrl ?? "",
    skillId: episode?.skillId ? String(episode.skillId) : "",
    targetLevel: episode?.targetLevel == null ? "1" : String(episode.targetLevel),
    startingNotes: episode?.startingNotes ?? "",
    process: episode?.process ?? "",
    failures: episode?.failures ?? "",
    result: episode?.result ?? "",
    leveledUp: episode?.leveledUp ?? false,
    sold: episode?.sold ?? false,
    sale: episode ? String(episode.saleCents / 100) : "0",
    endingNotes: episode?.endingNotes ?? "",
    applyLevel: false,
    applySale: false,
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          run(async () => {
            const snapshot = await api("/api/episodes");
            const payload = {
              number: Number(form.number),
              title: form.title,
              date: form.date,
              youtubeUrl: form.youtubeUrl,
              skillId: form.skillId ? Number(form.skillId) : null,
              targetLevel: Number(form.targetLevel),
              startingInventory: episode?.startingInventory ?? snapshot.snapshot,
              startingNotes: form.startingNotes,
              process: form.process,
              failures: form.failures,
              result: form.result,
              leveledUp: form.leveledUp,
              sold: form.sold,
              saleCents: centsFromEuros(form.sale),
              endingInventory: snapshot.snapshot,
              endingNotes: form.endingNotes,
              applyLevel: form.applyLevel,
              applySale: form.applySale,
            };
            if (episode) await api(`/api/episodes/${episode.id}`, { method: "PATCH", body: JSON.stringify(payload) });
            else await api("/api/episodes", { method: "POST", body: JSON.stringify(payload) });
            onClose();
          });
        }}
      >
        <h2>{episode ? "EDITAR" : "MISIÓN"}</h2>
        <label>Número<input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} /></label>
        <label>Título<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Fecha<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label>YouTube<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label>
        <label>Habilidad
          <select value={form.skillId} onChange={(e) => setForm({ ...form, skillId: e.target.value })}>
            <option value="">—</option>
            {state.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
          </select>
        </label>
        <label>Nivel
          <select value={form.targetLevel} onChange={(e) => setForm({ ...form, targetLevel: e.target.value })}>
            {LEVELS.map((level) => <option key={level.level} value={level.level}>{level.level} · {level.name}</option>)}
          </select>
        </label>
        <label>Inicio<textarea value={form.startingNotes} onChange={(e) => setForm({ ...form, startingNotes: e.target.value })} /></label>
        <label>Proceso<textarea value={form.process} onChange={(e) => setForm({ ...form, process: e.target.value })} /></label>
        <label>Fallos<textarea value={form.failures} onChange={(e) => setForm({ ...form, failures: e.target.value })} /></label>
        <label>Resultado<textarea value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} /></label>
        <label>Fin<textarea value={form.endingNotes} onChange={(e) => setForm({ ...form, endingNotes: e.target.value })} /></label>
        <label>Venta €<input value={form.sale} onChange={(e) => setForm({ ...form, sale: e.target.value })} /></label>
        <div className="checks">
          <label><input type="checkbox" checked={form.leveledUp} onChange={(e) => setForm({ ...form, leveledUp: e.target.checked })} /> Subió</label>
          <label><input type="checkbox" checked={form.sold} onChange={(e) => setForm({ ...form, sold: e.target.checked })} /> Vendido</label>
          <label><input type="checkbox" checked={form.applyLevel} onChange={(e) => setForm({ ...form, applyLevel: e.target.checked })} /> Aplicar nivel</label>
          <label><input type="checkbox" checked={form.applySale} onChange={(e) => setForm({ ...form, applySale: e.target.checked })} /> Sumar venta</label>
        </div>
        <div className="row-actions">
          <button className="primary" type="submit">GUARDAR</button>
          <button className="ghost" type="button" onClick={onClose}>CERRAR</button>
        </div>
      </form>
    </div>
  );
}
