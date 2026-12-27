"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { euros, formatDate, formatDateTime, levelName, youtubeEmbed } from "@/lib/format";
import {
  CATEGORIES,
  LEVELS,
  PILLARS,
  type Category,
  type Episode,
  type GameState,
  type InventoryItem,
  type PillarId,
  type SessionInfo,
  type Skill,
} from "@/lib/types";

const SECTIONS = [
  { id: "arbol", label: "Árbol" },
  { id: "inventario", label: "Inventario" },
  { id: "episodios", label: "Episodios" },
  { id: "trofeos", label: "Trofeos" },
  { id: "estadisticas", label: "Estadísticas" },
  { id: "monedero", label: "Monedero" },
  { id: "reglas", label: "Reglas" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "content-type": "application/json" }),
      ...(init?.headers ?? {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No se pudo completar la acción.");
  return data;
}

function centsFromEuros(value: string) {
  const n = Number(value.replace(",", "."));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function GameApp() {
  const [state, setState] = useState<GameState | null>(null);
  const [session, setSession] = useState<SessionInfo>({ owner: false, editingAvailable: false });
  const [section, setSection] = useState<SectionId>("arbol");
  const [error, setError] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [password, setPassword] = useState("");

  async function refresh() {
    const [nextState, nextSession] = await Promise.all([
      api("/api/state") as Promise<GameState>,
      api("/api/session") as Promise<SessionInfo>,
    ]);
    setState(nextState);
    setSession(nextSession);
  }

  useEffect(() => {
    const hash = window.location.hash.replace("#", "") as SectionId;
    if (SECTIONS.some((item) => item.id === hash)) setSection(hash);
    refresh().catch((err: Error) => setError(err.message));
  }, []);

  function go(id: SectionId) {
    setSection(id);
    window.location.hash = id;
  }

  async function run(action: () => Promise<void>) {
    setError("");
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  if (!state) {
    return (
      <main className="app">
        <div className="wrap">
          <p className="empty">{error || "Cargando Nivel 0…"}</p>
        </div>
      </main>
    );
  }

  const owner = session.owner;

  return (
    <main className="app">
      <header className="hud">
        <div className="brand">
          <strong>{state.channelName}</strong>
          <span>{state.characterName} · hoja de personaje</span>
        </div>
        <button className="wallet-chip" onClick={() => go("monedero")} type="button">
          <small>Monedero</small>
          <b>{euros(state.walletCents)}</b>
        </button>
      </header>

      <nav className="nav" aria-label="Secciones">
        {SECTIONS.map((item) => (
          <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => go(item.id)} type="button">
            {item.label}
          </button>
        ))}
      </nav>

      {owner ? <div className="banner">Modo edición activo. Los cambios se guardan en el servidor y los ve cualquiera con el enlace.</div> : null}
      {error ? <div className="banner">{error}</div> : null}

      <div className="wrap">
        {section === "arbol" ? <SkillTree state={state} owner={owner} run={run} /> : null}
        {section === "inventario" ? <Inventory state={state} owner={owner} run={run} /> : null}
        {section === "episodios" ? <Episodes state={state} owner={owner} run={run} /> : null}
        {section === "trofeos" ? <Trophies state={state} owner={owner} run={run} /> : null}
        {section === "estadisticas" ? <Stats state={state} /> : null}
        {section === "monedero" ? <Wallet state={state} /> : null}
        {section === "reglas" ? <Rules state={state} owner={owner} run={run} /> : null}
      </div>

      <footer className="footer">
        <span>Vista pública de solo lectura. El progreso empieza en cero.</span>
        {owner ? (
          <button className="ghost" type="button" onClick={() => run(async () => { await api("/api/logout", { method: "POST" }); })}>
            Salir de edición
          </button>
        ) : (
          <button className="ghost" type="button" onClick={() => setLoginOpen(true)}>
            Edición
          </button>
        )}
      </footer>

      {loginOpen ? (
        <div className="modal-backdrop" onClick={() => setLoginOpen(false)}>
          <form
            className="modal"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              run(async () => {
                await api("/api/login", { method: "POST", body: JSON.stringify({ password }) });
                setPassword("");
                setLoginOpen(false);
              });
            }}
          >
            <h2>Modo edición</h2>
            <p className="muted">
              {session.editingAvailable
                ? "Solo el dueño puede cambiar el progreso."
                : "La edición sigue bloqueada hasta que exista la contraseña del dueño."}
            </p>
            <label>
              Contraseña
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus />
            </label>
            <div className="row-actions">
              <button className="primary" type="submit" disabled={!session.editingAvailable}>
                Entrar
              </button>
              <button className="ghost" type="button" onClick={() => setLoginOpen(false)}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}

function SkillTree({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Skill | null>(null);
  const [creating, setCreating] = useState(false);
  useEffect(() => {
    if (creating || editing) document.getElementById("skill-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [creating, editing]);
  const skillName = (id: number) => state.skills.find((skill) => skill.id === id)?.name ?? "Habilidad";
  const eraName = (id: number | null) => state.eras.find((era) => era.id === id)?.name ?? "Sin era";

  return (
    <section>
      <div className="hero">
        <h1>Árbol de habilidades</h1>
        <p className="lede">
          Cuatro pilares que se alimentan entre sí. Cada habilidad sube por la misma escalera: Por aprender, Decorativo,
          Funcional, Vendible y Premium.
        </p>
        <div className="legend" aria-label="Escalera de niveles">
          {LEVELS.map((level) => (
            <span key={level.level}>
              {level.level} {level.name}
            </span>
          ))}
        </div>
      </div>

      {owner ? (
        <div className="edit-bar">
          <button className="primary" type="button" onClick={() => setCreating(true)}>Añadir habilidad</button>
          <EraEditor state={state} run={run} />
        </div>
      ) : null}

      <div className="pillars">
        {PILLARS.map((pillar) => (
          <article className="panel pillar" key={pillar.id}>
            <h3>{pillar.id}. {pillar.name}</h3>
            <p>{pillar.blurb}</p>
            {state.skills.filter((skill) => skill.pillar === pillar.id).map((skill) => {
              const locked = skill.prerequisiteIds.some((id) => (state.skills.find((item) => item.id === id)?.level ?? 0) < 1);
              const episodes = state.episodes.filter((episode) => episode.skillId === skill.id);
              return (
                <div className={`skill ${locked ? "locked" : ""}`} key={skill.id}>
                  <header>
                    <h4>{skill.name}</h4>
                    <span className="level-name">{skill.level} · {levelName(skill.level)}</span>
                  </header>
                  <div className="pips">
                    {[1, 2, 3, 4].map((level) => (
                      <span key={level} className={`pip ${skill.level >= level ? "on" : ""}`} />
                    ))}
                  </div>
                  <p className="muted">{skill.description}</p>
                  <p className="reqs">{eraName(skill.eraId)}</p>
                  {skill.prerequisiteIds.length ? (
                    <p className="reqs">Requiere: {skill.prerequisiteIds.map(skillName).join(", ")}</p>
                  ) : null}
                  {skill.level > 0 ? (
                    <p className="reqs">{[skill.level1, skill.level2, skill.level3, skill.level4][skill.level - 1]}</p>
                  ) : (
                    <p className="reqs">Siguiente: {skill.level1 || "Decorativo"}</p>
                  )}
                  {episodes.length ? (
                    <p className="reqs">Episodios: {episodes.map((episode) => `#${episode.number}`).join(", ")}</p>
                  ) : null}
                  {owner ? (
                    <div className="row-actions">
                      <button className="ghost" type="button" onClick={() => setEditing(skill)}>Editar</button>
                      <button
                        className="ghost"
                        type="button"
                        onClick={() =>
                          run(async () => {
                            const ids = state.skills.map((item) => item.id);
                            const index = ids.indexOf(skill.id);
                            if (index > 0) {
                              [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
                              await api("/api/skills", { method: "POST", body: JSON.stringify({ order: ids }) });
                            }
                          })
                        }
                      >
                        Antes
                      </button>
                      <button
                        className="danger"
                        type="button"
                        onClick={() => run(async () => { await api(`/api/skills/${skill.id}`, { method: "DELETE" }); })}
                      >
                        Quitar
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </article>
        ))}
      </div>

      {creating || editing ? (
        <div id="skill-form">
        <SkillForm
          state={state}
          skill={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          run={run}
        />
        </div>
      ) : null}
    </section>
  );
}

function EraEditor({ state, run }: { state: GameState; run: (action: () => Promise<void>) => Promise<void> }) {
  const [name, setName] = useState("");
  return (
    <form
      className="edit-bar"
      onSubmit={(event) => {
        event.preventDefault();
        run(async () => {
          await api("/api/eras", { method: "POST", body: JSON.stringify({ name }) });
          setName("");
        });
      }}
    >
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nueva era" />
      <button className="ghost" type="submit">Añadir era</button>
      {state.eras.map((era, index) => (
        <span key={era.id} className="row-actions">
          <button
            className="ghost"
            type="button"
            onClick={() => {
              const next = window.prompt("Nombre de la era", era.name);
              if (!next) return;
              run(async () => { await api(`/api/eras/${era.id}`, { method: "PATCH", body: JSON.stringify({ name: next }) }); });
            }}
          >
            {era.name}
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() =>
              run(async () => {
                const ids = state.eras.map((item) => item.id);
                if (index === 0) return;
                [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
                await api("/api/eras", { method: "POST", body: JSON.stringify({ order: ids }) });
              })
            }
          >
            Antes
          </button>
          <button
            className="danger"
            type="button"
            onClick={() => run(async () => { await api(`/api/eras/${era.id}`, { method: "DELETE" }); })}
          >
            Quitar era
          </button>
        </span>
      ))}
    </form>
  );
}

function SkillForm({
  state,
  skill,
  onClose,
  run,
}: {
  state: GameState;
  skill: Skill | null;
  onClose: () => void;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: skill?.name ?? "",
    pillar: skill?.pillar ?? "A",
    eraId: skill?.eraId ? String(skill.eraId) : "",
    description: skill?.description ?? "",
    level: skill?.level ?? 0,
    level1: skill?.level1 ?? "",
    level2: skill?.level2 ?? "",
    level3: skill?.level3 ?? "",
    level4: skill?.level4 ?? "",
    prerequisiteIds: skill?.prerequisiteIds ?? [],
    youtubeUrl: "",
  });

  return (
    <form
      className="panel form"
      onSubmit={(event) => {
        event.preventDefault();
        run(async () => {
          const payload = {
            ...form,
            eraId: form.eraId ? Number(form.eraId) : null,
          };
          if (skill) await api(`/api/skills/${skill.id}`, { method: "PATCH", body: JSON.stringify(payload) });
          else await api("/api/skills", { method: "POST", body: JSON.stringify(payload) });
          onClose();
        });
      }}
    >
      <h2>{skill ? "Editar habilidad" : "Nueva habilidad"}</h2>
      <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Pilar
        <select value={form.pillar} onChange={(e) => setForm({ ...form, pillar: e.target.value as PillarId })}>
          {PILLARS.map((pillar) => <option key={pillar.id} value={pillar.id}>{pillar.name}</option>)}
        </select>
      </label>
      <label>Era
        <select value={form.eraId} onChange={(e) => setForm({ ...form, eraId: e.target.value })}>
          <option value="">Sin era</option>
          {state.eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
        </select>
      </label>
      {skill ? (
        <label>Nivel
          <select value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}>
            {LEVELS.map((level) => <option key={level.level} value={level.level}>{level.level} · {level.name}</option>)}
          </select>
        </label>
      ) : null}
      <label>Descripción<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
      <label>Nivel 1 · Decorativo<input value={form.level1} onChange={(e) => setForm({ ...form, level1: e.target.value })} /></label>
      <label>Nivel 2 · Funcional<input value={form.level2} onChange={(e) => setForm({ ...form, level2: e.target.value })} /></label>
      <label>Nivel 3 · Vendible<input value={form.level3} onChange={(e) => setForm({ ...form, level3: e.target.value })} /></label>
      <label>Nivel 4 · Premium<input value={form.level4} onChange={(e) => setForm({ ...form, level4: e.target.value })} /></label>
      <div className="checks">
        {state.skills.filter((item) => item.id !== skill?.id).map((item) => (
          <label key={item.id}>
            <input
              type="checkbox"
              checked={form.prerequisiteIds.includes(item.id)}
              onChange={(e) =>
                setForm({
                  ...form,
                  prerequisiteIds: e.target.checked
                    ? [...form.prerequisiteIds, item.id]
                    : form.prerequisiteIds.filter((id) => id !== item.id),
                })
              }
            />
            {item.name}
          </label>
        ))}
      </div>
      {skill ? <label>Vídeo de YouTube (opcional)<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label> : null}
      <div className="row-actions">
        <button className="primary" type="submit">Guardar</button>
        <button className="ghost" type="button" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function Inventory({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  return (
    <section className="grid-2">
      <div>
        <div className="hero">
          <h1>Inventario</h1>
          <p className="lede">Recolectado, fabricado, comprado e intercambiado. El dinero vive en el monedero.</p>
        </div>
        {owner ? (
          <div className="edit-bar">
            <button className="primary" type="button" onClick={() => setOpen(true)}>Añadir objeto</button>
          </div>
        ) : null}
        {CATEGORIES.map((category) => {
          const items = state.inventory.filter((item) => item.category === category);
          return (
            <div key={category} style={{ marginTop: 16 }}>
              <h2 className="section-title">{category}</h2>
              {items.length === 0 ? <p className="empty">Nada en esta categoría.</p> : (
                <div className="slots">
                  {items.map((item) => (
                    <ItemSlot key={item.id} item={item} state={state} owner={owner} run={run} onEdit={() => setEditing(item)} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {open ? <ItemForm state={state} run={run} onClose={() => setOpen(false)} /> : null}
        {editing ? <ItemForm state={state} item={editing} run={run} onClose={() => setEditing(null)} /> : null}
      </div>
      <aside className="panel">
        <h2>Monedero</h2>
        <p className="stat"><b>{euros(state.walletCents)}</b></p>
        <p className="muted">Solo se gasta lo ganado con las habilidades. El saldo no baja de 0 €.</p>
      </aside>
    </section>
  );
}

function ItemSlot({
  item,
  state,
  owner,
  run,
  onEdit,
}: {
  item: InventoryItem;
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
  onEdit: () => void;
}) {
  const skill = state.skills.find((entry) => entry.id === item.skillId);
  return (
    <article className="slot">
      <div className="icon">{item.icon || "▣"}</div>
      {item.photoId ? (
        // Las fotos salen de la base de datos, no de un archivo estático.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/photos/${item.photoId}`} alt={item.name} />
      ) : null}
      <span className="cat">{item.category}</span>
      <strong>{item.name}</strong>
      <p>× {item.quantity}</p>
      <p className="muted">{item.costCents ? euros(item.costCents) : "Coste 0"}</p>
      {skill ? <p className="muted">{skill.name}</p> : null}
      {item.notes ? <p className="muted">{item.notes}</p> : null}
      {owner ? (
        <div className="row-actions">
          <button className="ghost" type="button" onClick={onEdit}>Editar</button>
          <button className="ghost" type="button" onClick={() => {
            const quantity = Number(window.prompt("Cantidad a consumir", "1"));
            if (!quantity) return;
            run(async () => { await api(`/api/inventory/${item.id}/consume`, { method: "POST", body: JSON.stringify({ quantity }) }); });
          }}>Consumir</button>
          <button className="ghost" type="button" onClick={() => {
            const sale = window.prompt("Importe de la venta en euros", "0");
            if (!sale) return;
            run(async () => {
              await api(`/api/inventory/${item.id}/sell`, {
                method: "POST",
                body: JSON.stringify({ quantity: 1, saleCents: centsFromEuros(sale) }),
              });
            });
          }}>Vender</button>
          <button className="ghost" type="button" onClick={() => {
            const receivedName = window.prompt("Objeto recibido (vacío si no hay)", "") ?? "";
            run(async () => {
              await api(`/api/inventory/${item.id}/trade`, {
                method: "POST",
                body: JSON.stringify({ quantity: 1, receivedName, receivedQuantity: 1 }),
              });
            });
          }}>Trocar</button>
          <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/inventory/${item.id}`, { method: "DELETE" }); })}>Quitar</button>
        </div>
      ) : null}
    </article>
  );
}

function ItemForm({
  state,
  item,
  run,
  onClose,
}: {
  state: GameState;
  item?: InventoryItem;
  run: (action: () => Promise<void>) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    quantity: item ? String(item.quantity) : "1",
    category: (item?.category ?? "Recolectado") as Category,
    icon: item?.icon ?? "",
    skillId: item?.skillId ? String(item.skillId) : "",
    cost: item ? String(item.costCents / 100) : "0",
    notes: item?.notes ?? "",
    youtubeUrl: "",
  });
  const [file, setFile] = useState<File | null>(null);

  return (
    <form
      className="panel form"
      onSubmit={(event) => {
        event.preventDefault();
        run(async () => {
          let photoId: number | null = null;
          if (file) {
            const data = new FormData();
            data.set("file", file);
            const uploaded = await api("/api/photos", { method: "POST", body: data });
            photoId = uploaded.id;
          }
          const payload = {
            name: form.name,
            quantity: Number(form.quantity),
            category: form.category,
            icon: form.icon,
            photoId: photoId ?? item?.photoId ?? null,
            skillId: form.skillId ? Number(form.skillId) : null,
            costCents: form.category === "Recolectado" ? 0 : centsFromEuros(form.cost),
            notes: form.notes,
            youtubeUrl: form.youtubeUrl,
          };
          if (item) await api(`/api/inventory/${item.id}`, { method: "PATCH", body: JSON.stringify(payload) });
          else await api("/api/inventory", { method: "POST", body: JSON.stringify(payload) });
          onClose();
        });
      }}
    >
      <h2>{item ? "Editar objeto" : "Nuevo objeto"}</h2>
      <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Cantidad<input value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
      <label>Categoría
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label>Icono o emoji<input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} /></label>
      <label>Foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
      <label>Habilidad
        <select value={form.skillId} onChange={(e) => setForm({ ...form, skillId: e.target.value })}>
          <option value="">Sin habilidad</option>
          {state.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
        </select>
      </label>
      <label>Coste unitario en euros<input value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></label>
      <label>Notas<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      <label>Vídeo de YouTube<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label>
      <div className="row-actions">
        <button className="primary" type="submit">Guardar</button>
        <button className="ghost" type="button" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function Episodes({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [editing, setEditing] = useState<Episode | "new" | null>(null);
  return (
    <section>
      <div className="hero">
        <h1>Episodios</h1>
        <p className="lede">Cada vídeo sigue la misma estructura: habilidad, nivel objetivo, inventario, proceso, resultado y venta.</p>
      </div>
      {owner ? (
        <div className="edit-bar">
          <button className="primary" type="button" onClick={() => setEditing("new")}>Registrar episodio</button>
        </div>
      ) : null}
      {state.episodes.length === 0 ? <p className="empty">Todavía no hay episodios. El canal empieza en el episodio 1.</p> : null}
      <div className="episodes">
        {state.episodes.map((episode) => {
          const skill = state.skills.find((item) => item.id === episode.skillId);
          const embed = youtubeEmbed(episode.youtubeUrl);
          return (
            <article className="episode" key={episode.id}>
              <h3>Episodio {episode.number}: {episode.title}</h3>
              <p className="muted">{formatDate(episode.date)} · {skill?.name ?? "Sin habilidad"} · objetivo {episode.targetLevel ?? "—"}</p>
              {embed ? <iframe className="embed" src={embed} title={episode.title} allowFullScreen /> : null}
              <div className="episode-block"><h4>Inventario inicial</h4><Snapshot items={episode.startingInventory} notes={episode.startingNotes} /></div>
              <div className="episode-block"><h4>Proceso</h4><p>{episode.process || "—"}</p></div>
              <div className="episode-block"><h4>Fallos</h4><p>{episode.failures || "—"}</p></div>
              <div className="episode-block"><h4>Resultado</h4><p>{episode.result || "—"}</p></div>
              <p>{episode.leveledUp ? "Subió de nivel." : "No subió de nivel."} {episode.sold ? `Se vendió por ${euros(episode.saleCents)}.` : "No se vendió."}</p>
              <div className="episode-block"><h4>Inventario final</h4><Snapshot items={episode.endingInventory} notes={episode.endingNotes} /></div>
              {owner ? (
                <div className="row-actions">
                  <button className="ghost" type="button" onClick={() => setEditing(episode)}>Editar</button>
                  <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/episodes/${episode.id}`, { method: "DELETE" }); })}>Quitar</button>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
      {editing ? <EpisodeForm state={state} episode={editing === "new" ? null : editing} run={run} onClose={() => setEditing(null)} /> : null}
    </section>
  );
}

function Snapshot({ items, notes }: { items: { name: string; quantity: number; icon: string }[]; notes: string }) {
  if (!items.length && !notes) return <p className="muted">Inventario vacío.</p>;
  return (
    <div>
      <p>{items.map((item) => `${item.icon} ${item.name} × ${item.quantity}`).join(" · ") || "Inventario vacío."}</p>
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
    <form
      className="panel form"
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
      <h2>{episode ? "Editar episodio" : "Nuevo episodio"}</h2>
      <label>Número<input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} /></label>
      <label>Título<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
      <label>Fecha<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
      <label>YouTube<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label>
      <label>Habilidad
        <select value={form.skillId} onChange={(e) => setForm({ ...form, skillId: e.target.value })}>
          <option value="">Sin habilidad</option>
          {state.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
        </select>
      </label>
      <label>Nivel objetivo
        <select value={form.targetLevel} onChange={(e) => setForm({ ...form, targetLevel: e.target.value })}>
          {LEVELS.map((level) => <option key={level.level} value={level.level}>{level.level} · {level.name}</option>)}
        </select>
      </label>
      <label>Notas del inventario inicial<textarea value={form.startingNotes} onChange={(e) => setForm({ ...form, startingNotes: e.target.value })} /></label>
      <label>Proceso<textarea value={form.process} onChange={(e) => setForm({ ...form, process: e.target.value })} /></label>
      <label>Fallos<textarea value={form.failures} onChange={(e) => setForm({ ...form, failures: e.target.value })} /></label>
      <label>Resultado<textarea value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} /></label>
      <label>Notas del inventario final<textarea value={form.endingNotes} onChange={(e) => setForm({ ...form, endingNotes: e.target.value })} /></label>
      <label>Importe vendido en euros<input value={form.sale} onChange={(e) => setForm({ ...form, sale: e.target.value })} /></label>
      <div className="checks">
        <label><input type="checkbox" checked={form.leveledUp} onChange={(e) => setForm({ ...form, leveledUp: e.target.checked })} /> Subió de nivel</label>
        <label><input type="checkbox" checked={form.sold} onChange={(e) => setForm({ ...form, sold: e.target.checked })} /> Se vendió</label>
        <label><input type="checkbox" checked={form.applyLevel} onChange={(e) => setForm({ ...form, applyLevel: e.target.checked })} /> Aplicar nivel a la habilidad</label>
        <label><input type="checkbox" checked={form.applySale} onChange={(e) => setForm({ ...form, applySale: e.target.checked })} /> Sumar la venta al monedero</label>
      </div>
      <div className="row-actions">
        <button className="primary" type="submit">Guardar</button>
        <button className="ghost" type="button" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function Trophies({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  return (
    <section>
      <div className="hero">
        <h1>Trofeos</h1>
        <p className="lede">Logros del viaje. Empiezan bloqueados hasta que ocurren de verdad.</p>
      </div>
      {owner ? (
        <form
          className="edit-bar"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              await api("/api/trophies", { method: "POST", body: JSON.stringify({ title, description: "" }) });
              setTitle("");
            });
          }}
        >
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nuevo trofeo" />
          <button className="primary" type="submit">Añadir</button>
        </form>
      ) : null}
      <div className="trophies">
        {state.trophies.map((trophy) => (
          <article className={`trophy ${trophy.unlocked ? "unlocked" : "locked"}`} key={trophy.id}>
            <h3>{trophy.unlocked ? "🏆" : "🔒"} {trophy.title}</h3>
            <p className="muted">{trophy.description}</p>
            <p>{trophy.unlocked ? `Desbloqueado el ${formatDate(trophy.unlockedAt ?? "")}` : "Bloqueado"}</p>
            {owner ? (
              <div className="row-actions">
                <button
                  className="ghost"
                  type="button"
                  onClick={() =>
                    run(async () => {
                      await api(`/api/trophies/${trophy.id}`, {
                        method: "PATCH",
                        body: JSON.stringify({
                          title: trophy.title,
                          description: trophy.description,
                          unlocked: !trophy.unlocked,
                          unlockedAt: new Date().toISOString().slice(0, 10),
                        }),
                      });
                    })
                  }
                >
                  {trophy.unlocked ? "Bloquear" : "Desbloquear"}
                </button>
                <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/trophies/${trophy.id}`, { method: "DELETE" }); })}>Quitar</button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function Stats({ state }: { state: GameState }) {
  const levels = useMemo(() => state.skills.reduce((sum, skill) => sum + skill.level, 0), [state.skills]);
  return (
    <section>
      <div className="hero">
        <h1>Estadísticas</h1>
        <p className="lede">Los totales salen de la actividad registrada, no de estimaciones.</p>
      </div>
      <div className="stats" style={{ marginTop: 16 }}>
        <article className="stat"><span>Total vendido</span><b>{euros(state.stats.soldCents)}</b></article>
        <article className="stat"><span>Total comprado</span><b>{euros(state.stats.boughtCents)}</b></article>
        <article className="stat"><span>Total fabricado</span><b>{state.stats.craftedCount}</b></article>
      </div>
      <div className="panel" style={{ marginTop: 16 }}>
        <h2>Historial</h2>
        <p className="muted">Suma de niveles actuales: {levels}. Monedero: {euros(state.walletCents)}.</p>
        <div className="ledger" style={{ marginTop: 12 }}>
          {state.activity.length === 0 ? <p className="empty">Aún no hay actividad.</p> : null}
          {state.activity.map((entry) => (
            <article key={entry.id}>
              <div>
                <strong>{entry.title}</strong>
                <p className="muted">{formatDateTime(entry.createdAt)}{entry.detail ? ` · ${entry.detail}` : ""}</p>
                {entry.youtubeUrl ? <a href={entry.youtubeUrl} target="_blank" rel="noreferrer">Ver vídeo</a> : null}
              </div>
              {entry.amountCents != null ? <b>{euros(entry.amountCents)}</b> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Wallet({ state }: { state: GameState }) {
  return (
    <section>
      <div className="hero">
        <h1>Monedero</h1>
        <p className="lede">Saldo actual: {euros(state.walletCents)}. Las ventas suman y las compras restan. Nunca baja de 0 €.</p>
      </div>
      <div className="ledger" style={{ marginTop: 16 }}>
        {state.wallet.length === 0 ? <p className="empty">Todavía no hay movimientos. El monedero empieza a 0 €.</p> : null}
        {state.wallet.map((entry) => (
          <article key={entry.id}>
            <div>
              <strong>{entry.title}</strong>
              <p className="muted">{formatDateTime(entry.createdAt)} · saldo {euros(entry.balanceAfterCents)}</p>
              {entry.youtubeUrl ? <a href={entry.youtubeUrl} target="_blank" rel="noreferrer">Ver vídeo</a> : null}
            </div>
            <b className={entry.direction === "in" ? "in" : "out"}>
              {entry.direction === "in" ? "+" : "−"}{euros(entry.amountCents)}
            </b>
          </article>
        ))}
      </div>
    </section>
  );
}

function Rules({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [draft, setDraft] = useState(state.rules.map((rule) => rule.body).join("\n"));
  return (
    <section>
      <div className="hero">
        <h1>Reglas del juego</h1>
        <p className="lede">Estas reglas marcan qué cuenta como progreso y qué cuenta como coste.</p>
      </div>
      <div className="rules" style={{ marginTop: 16 }}>
        {state.rules.map((rule, index) => (
          <article className="rule" key={rule.id}>
            <b>{index + 1}</b>
            <p>{rule.body}</p>
          </article>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 16 }}>
        <h2>Escalera de niveles</h2>
        {LEVELS.map((level) => (
          <p key={level.level}>{level.level} · {level.name}</p>
        ))}
      </div>
      {owner ? (
        <form
          className="panel form"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              await api("/api/rules", {
                method: "PUT",
                body: JSON.stringify({ rules: draft.split("\n").map((line) => line.trim()).filter(Boolean) }),
              });
            });
          }}
        >
          <h2>Editar reglas</h2>
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className="primary" type="submit">Guardar reglas</button>
        </form>
      ) : null}
    </section>
  );
}
