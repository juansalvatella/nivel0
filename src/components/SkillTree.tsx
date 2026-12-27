"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LEVELS, PILLARS, type GameState, type PillarId, type Skill } from "@/lib/types";
import { pathD, routeConnector, type Box, type Point } from "@/lib/treeRoute";
import { api, eraShort, isLocked, PILLAR_GLYPH, PILLAR_SHORT, skillGlyph, skillState } from "@/lib/ui";

function pillarsOf(state: GameState) {
  return state.pillars?.length ? state.pillars : PILLARS.map((pillar, index) => ({ ...pillar, sortOrder: index }));
}
import { Icon } from "./icons";

type Line = { d: string; on: boolean };

export function SkillTree({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [selected, setSelected] = useState<Skill | null>(null);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [creating, setCreating] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<number, HTMLElement>());
  const orbRefs = useRef(new Map<number, HTMLElement>());
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const bands = [
    ...state.eras.map((era) => ({
      key: String(era.id),
      name: era.name,
      short: eraShort(era.name),
      skills: state.skills.filter((skill) => skill.eraId === era.id),
    })),
    {
      key: "none",
      name: "Taller libre",
      short: "LIBRE",
      skills: state.skills.filter((skill) => skill.eraId == null),
    },
  ].filter((band) => band.skills.length > 0);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const draw = () => {
      const box = board.getBoundingClientRect();
      setSize({ w: board.scrollWidth, h: board.scrollHeight });
      const next: Line[] = [];
      const toBoard = (x: number, y: number) => ({
        x: x - box.left + board.scrollLeft,
        y: y - box.top + board.scrollTop,
      });
      const toBox = (rect: DOMRect): Box => {
        const origin = toBoard(rect.left, rect.top);
        return { left: origin.x, top: origin.y, right: origin.x + rect.width, bottom: origin.y + rect.height };
      };
      const obstacles: { id: number | null; box: Box }[] = [];
      for (const [id, node] of nodeRefs.current) obstacles.push({ id, box: toBox(node.getBoundingClientRect()) });
      for (const label of board.querySelectorAll(".era-label, .pillar-col header")) {
        const range = document.createRange();
        range.selectNodeContents(label);
        const rect = range.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) obstacles.push({ id: null, box: toBox(rect) });
      }
      for (const skill of state.skills) {
        const toOrb = orbRefs.current.get(skill.id);
        const toNode = nodeRefs.current.get(skill.id);
        if (!toOrb || !toNode) continue;
        const tb = toOrb.getBoundingClientRect();
        const tn = toNode.getBoundingClientRect();
        for (const reqId of skill.prerequisiteIds) {
          const fromOrb = orbRefs.current.get(reqId);
          const fromNode = nodeRefs.current.get(reqId);
          if (!fromOrb || !fromNode) continue;
          const fb = fromOrb.getBoundingClientRect();
          const fn = fromNode.getBoundingClientRect();
          const req = state.skills.find((item) => item.id === reqId);
          const fromCy = fb.top + fb.height / 2;
          const toCy = tb.top + tb.height / 2;
          const fromCx = fb.left + fb.width / 2;
          const toCx = tb.left + tb.width / 2;
          let start: Point;
          let end: Point;
          if (Math.abs(toCy - fromCy) < 36) {
            start = toCx >= fromCx ? toBoard(fb.right + 2, fromCy) : toBoard(fb.left - 2, fromCy);
            end = toCx >= fromCx ? toBoard(tb.left - 2, toCy) : toBoard(tb.right + 2, toCy);
          } else if (toCy > fromCy) {
            start = toBoard(fromCx, fn.bottom + 3);
            end = toBoard(toCx, tb.top - 3);
          } else {
            start = toBoard(fromCx, fb.top - 3);
            end = toBoard(tn.left + tn.width / 2, tn.bottom + 3);
          }
          const blockers = obstacles
            .filter((item) => item.id !== skill.id && item.id !== reqId)
            .map((item) => item.box);
          next.push({
            d: pathD(routeConnector(start, end, blockers, board.scrollWidth)),
            on: (req?.level ?? 0) >= 1,
          });
        }
      }
      setLines(next);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(board);
    window.addEventListener("resize", draw);
    board.addEventListener("scroll", draw);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", draw);
      board.removeEventListener("scroll", draw);
    };
  }, [state.skills, state.eras]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
        setEditing(null);
        setCreating(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const live = selected ? state.skills.find((skill) => skill.id === selected.id) ?? selected : null;

  return (
    <section className="sheet">
      <div className="section-head">
        <h1>ÁRBOL</h1>
        <div className="legend" aria-label="Estados">
          <span><i className="dot locked" /> Bloq</span>
          <span><i className="dot available" /> Libre</span>
          <span><i className="dot leveled" /> Nv</span>
        </div>
      </div>

      {owner ? (
        <div className="edit-bar">
          <button className="primary" type="button" onClick={() => setCreating(true)}>＋ HABILIDAD</button>
          <EraEditor state={state} run={run} />
        </div>
      ) : null}

      <div className="tree-board" ref={boardRef}>
        <svg className="tree-lines" width={size.w} height={size.h} aria-hidden="true">
          {lines.map((line, index) => (
            <path
              key={index}
              d={line.d}
              fill="none"
              stroke={line.on ? "#7dff96" : "#f0d27a"}
              strokeWidth={line.on ? 5 : 4}
              strokeDasharray={line.on ? undefined : "8 6"}
              opacity={1}
              strokeLinecap="round"
            />
          ))}
        </svg>

        {bands.map((band) => (
          <div className="era-band" key={band.key}>
            <div className="era-label" title={band.name}>{band.short} · {band.name.replace(/^Era\s*\d+\s*·\s*/i, "")}</div>
            <div className="pillar-cols">
              {pillarsOf(state).filter((pillar) => band.skills.some((skill) => skill.pillar === pillar.id)).map((pillar) => (
                <div className="pillar-col" key={pillar.id}>
                  <header title={pillar.name}>
                    <Icon name={PILLAR_GLYPH[pillar.id] ?? "tree"} />
                    {pillar.id} {PILLAR_SHORT[pillar.id] ?? pillar.name}
                  </header>
                  <div className="node-stack">
                    {band.skills.filter((skill) => skill.pillar === pillar.id).map((skill) => {
                      const status = skillState(skill, state.skills);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          className={`skill-node ${status} ${live?.id === skill.id ? "selected" : ""}`}
                          onClick={() => setSelected(skill)}
                          title={skill.name}
                          ref={(node) => {
                            if (node) nodeRefs.current.set(skill.id, node);
                            else nodeRefs.current.delete(skill.id);
                          }}
                        >
                          <span
                            className="orb"
                            ref={(node) => {
                              if (node) orbRefs.current.set(skill.id, node);
                              else orbRefs.current.delete(skill.id);
                            }}
                          >
                            <Icon name={skillGlyph(skill)} />
                            {status === "locked" ? <span className="lock-mark"><Icon name="lock" /></span> : null}
                            <span className="lv">{skill.level}</span>
                          </span>
                          <small>{skill.name}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {live ? (
        <SkillDetail
          skill={live}
          state={state}
          owner={owner}
          run={run}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setEditing(live);
            setSelected(null);
          }}
        />
      ) : null}

      {creating || editing ? (
        <SkillForm
          state={state}
          skill={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          run={run}
        />
      ) : null}
    </section>
  );
}

function SkillDetail({
  skill,
  state,
  owner,
  run,
  onClose,
  onEdit,
}: {
  skill: Skill;
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
  onClose: () => void;
  onEdit: () => void;
}) {
  const locked = isLocked(skill, state.skills);
  const era = state.eras.find((item) => item.id === skill.eraId)?.name ?? "Libre";
  const episodes = state.episodes.filter((episode) => episode.skillId === skill.id);
  const reqs = skill.prerequisiteIds
    .map((id) => state.skills.find((item) => item.id === id)?.name)
    .filter(Boolean);

  return (
    <div className="detail-backdrop" onClick={onClose}>
      <aside className="detail" onClick={(event) => event.stopPropagation()}>
        <header>
          <div className="hero-line">
            <span className="orb">
              <Icon name={skillGlyph(skill)} />
            </span>
            <div>
              <h2>{skill.name}</h2>
              <p className="muted">{skill.pillar} · {eraShort(era)} · Nv {skill.level}</p>
            </div>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Cerrar"><Icon name="close" /></button>
        </header>
        <div className="pips">
          {[1, 2, 3, 4].map((level) => (
            <span key={level} className={`pip ${skill.level >= level ? "on" : ""}`} />
          ))}
        </div>
        {skill.description ? <p>{skill.description}</p> : null}
        <div className="ladder">
          {[skill.level1, skill.level2, skill.level3, skill.level4].map((text, index) => (
            <div key={index}>
              <b>{index + 1}</b>
              <span>{text || LEVELS[index + 1]?.name}</span>
            </div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 10 }}>
          {reqs.length ? `Req: ${reqs.join(", ")}` : "Sin requisitos"}
          {locked ? " · bloqueada" : ""}
        </p>
        {episodes.length ? <p className="muted">Misiones: {episodes.map((episode) => `#${episode.number}`).join(" ")}</p> : null}
        {owner ? (
          <div className="row-actions" style={{ marginTop: 12 }}>
            <button className="primary" type="button" onClick={onEdit}>EDITAR</button>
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
              ANTES
            </button>
            <button
              className="danger"
              type="button"
              onClick={() => run(async () => { await api(`/api/skills/${skill.id}`, { method: "DELETE" }); onClose(); })}
            >
              QUITAR
            </button>
          </div>
        ) : null}
      </aside>
    </div>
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
      <button className="ghost" type="submit">＋ ERA</button>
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
            {eraShort(era.name)}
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
            ←
          </button>
          <button
            className="danger"
            type="button"
            onClick={() => run(async () => { await api(`/api/eras/${era.id}`, { method: "DELETE" }); })}
          >
            ×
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
    pillar: skill?.pillar ?? pillarsOf(state)[0]?.id ?? "A",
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
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal form"
        onClick={(event) => event.stopPropagation()}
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
        <h2>{skill ? "EDITAR" : "NUEVA"}</h2>
        <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Pilar
          <select value={form.pillar} onChange={(e) => setForm({ ...form, pillar: e.target.value as PillarId })}>
            {pillarsOf(state).map((pillar) => <option key={pillar.id} value={pillar.id}>{pillar.name}</option>)}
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
        <label>Nv1<input value={form.level1} onChange={(e) => setForm({ ...form, level1: e.target.value })} /></label>
        <label>Nv2<input value={form.level2} onChange={(e) => setForm({ ...form, level2: e.target.value })} /></label>
        <label>Nv3<input value={form.level3} onChange={(e) => setForm({ ...form, level3: e.target.value })} /></label>
        <label>Nv4<input value={form.level4} onChange={(e) => setForm({ ...form, level4: e.target.value })} /></label>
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
        {skill ? <label>YouTube<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label> : null}
        <div className="row-actions">
          <button className="primary" type="submit">GUARDAR</button>
          <button className="ghost" type="button" onClick={onClose}>CERRAR</button>
        </div>
      </form>
    </div>
  );
}
