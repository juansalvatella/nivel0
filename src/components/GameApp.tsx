"use client";

import { useEffect, useMemo, useState } from "react";
import { euros } from "@/lib/format";
import type { GameState, SessionInfo } from "@/lib/types";
import { api, characterLevel, maxXp, totalXp } from "@/lib/ui";
import { Icon } from "./icons";
import { SkillTree } from "./SkillTree";
import { Inventory } from "./Inventory";
import { Episodes } from "./Episodes";
import { Trophies } from "./Trophies";
import { Stats, Wallet } from "./Scoreboard";
import { Rules } from "./Rules";

const SECTIONS = [
  { id: "arbol", label: "ÁRBOL", icon: "tree" },
  { id: "inventario", label: "BOLSA", icon: "bag" },
  { id: "episodios", label: "MISIONES", icon: "quest" },
  { id: "trofeos", label: "LOGROS", icon: "trophy" },
  { id: "estadisticas", label: "STATS", icon: "chart" },
  { id: "monedero", label: "ORO", icon: "coin" },
  { id: "reglas", label: "NORMAS", icon: "book" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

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

  const xp = state ? totalXp(state) : 0;
  const xpMax = state ? maxXp(state) : 1;
  const level = state ? characterLevel(state) : 0;
  const xpPct = useMemo(() => Math.round((xp / xpMax) * 100), [xp, xpMax]);

  if (!state) {
    return (
      <main className="boot">
        <p>{error || "CARGANDO…"}</p>
      </main>
    );
  }

  const owner = session.owner;

  return (
    <main className="app">
      <header className="hud">
        <div className="portrait" title={state.characterName}>
          <Icon name="user" />
        </div>
        <div className="bars">
          <div className="who">
            <strong>{state.channelName}</strong>
            <span>{state.characterName} · Nv {level}</span>
          </div>
          <div className="bar-row">
            <small>XP</small>
            <div className="bar" aria-label={`Experiencia ${xp} de ${xpMax}`}>
              <i style={{ width: `${xpPct}%` }} />
            </div>
            <b>{xp}/{xpMax}</b>
          </div>
        </div>
        <button className="wallet-chip" onClick={() => go("monedero")} type="button" title="Monedero">
          <Icon name="coin" />
          <b>{euros(state.walletCents)}</b>
        </button>
      </header>

      <nav className="nav" aria-label="Secciones">
        {SECTIONS.map((item) => (
          <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => go(item.id)} type="button">
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {owner ? <div className="alert edit-chip">EDICIÓN</div> : null}
      {error ? <div className="alert bad">{error}</div> : null}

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
        {owner ? (
          <button className="ghost" type="button" onClick={() => run(async () => { await api("/api/logout", { method: "POST" }); })}>
            SALIR
          </button>
        ) : (
          <button className="ghost" type="button" onClick={() => setLoginOpen(true)}>
            EDITAR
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
            <h2>EDITAR</h2>
            <label>
              Clave
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus />
            </label>
            <div className="row-actions">
              <button className="primary" type="submit" disabled={!session.editingAvailable}>
                ENTRAR
              </button>
              <button className="ghost" type="button" onClick={() => setLoginOpen(false)}>
                CERRAR
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
