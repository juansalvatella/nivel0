"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { GameState, Trophy } from "@/lib/types";
import { api } from "@/lib/ui";
import { Icon } from "./icons";

const TROPHY_GLYPH: Record<string, string> = {
  "Primera venta": "coin",
  "Primer trueque": "swap",
  "Mi primer martillo forjado": "hammer",
  "Primera pieza de cerámica": "vase",
};

export function Trophies({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState<Trophy | null>(null);
  const live = selected ? state.trophies.find((item) => item.id === selected.id) ?? selected : null;
  const unlocked = state.trophies.filter((trophy) => trophy.unlocked).length;

  return (
    <section className="sheet">
      <div className="section-head">
        <h1>LOGROS</h1>
        <span className="meta">{unlocked}/{state.trophies.length}</span>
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
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nuevo logro" />
          <button className="primary" type="submit">＋</button>
        </form>
      ) : null}
      <div className="trophies">
        {state.trophies.map((trophy) => (
          <button
            key={trophy.id}
            type="button"
            className={`trophy ${trophy.unlocked ? "unlocked" : "locked"}`}
            onClick={() => setSelected(trophy)}
            title={trophy.title}
          >
            <span className="medal">
              <Icon name={trophy.unlocked ? (TROPHY_GLYPH[trophy.title] ?? "trophy") : "lock"} />
            </span>
            <small>{trophy.title}</small>
          </button>
        ))}
      </div>

      {live ? (
        <div className="detail-backdrop" onClick={() => setSelected(null)}>
          <aside className="detail" onClick={(event) => event.stopPropagation()}>
            <header>
              <div className="hero-line">
                <span className="medal" style={{ width: 64, height: 64, display: "grid", placeItems: "center", borderRadius: "50%", border: "3px solid var(--gold)" }}>
                  <Icon name={live.unlocked ? (TROPHY_GLYPH[live.title] ?? "trophy") : "lock"} />
                </span>
                <div>
                  <h2>{live.title}</h2>
                  <p className="muted">{live.unlocked ? formatDate(live.unlockedAt ?? "") : "Bloqueado"}</p>
                </div>
              </div>
              <button className="icon-btn" type="button" onClick={() => setSelected(null)} aria-label="Cerrar"><Icon name="close" /></button>
            </header>
            {live.description ? <p style={{ marginTop: 12 }}>{live.description}</p> : null}
            {owner ? (
              <div className="row-actions" style={{ marginTop: 12 }}>
                <button
                  className="primary"
                  type="button"
                  onClick={() =>
                    run(async () => {
                      await api(`/api/trophies/${live.id}`, {
                        method: "PATCH",
                        body: JSON.stringify({
                          title: live.title,
                          description: live.description,
                          unlocked: !live.unlocked,
                          unlockedAt: new Date().toISOString().slice(0, 10),
                        }),
                      });
                    })
                  }
                >
                  {live.unlocked ? "BLOQUEAR" : "ABRIR"}
                </button>
                <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/trophies/${live.id}`, { method: "DELETE" }); setSelected(null); })}>QUITAR</button>
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </section>
  );
}
