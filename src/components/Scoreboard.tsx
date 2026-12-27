"use client";

import { useMemo } from "react";
import { euros, formatDateTime } from "@/lib/format";
import type { GameState } from "@/lib/types";
import { maxXp, totalXp } from "@/lib/ui";
import { Icon } from "./icons";

export function Stats({ state }: { state: GameState }) {
  const levels = useMemo(() => totalXp(state), [state]);
  return (
    <section className="sheet">
      <div className="section-head">
        <h1>STATS</h1>
        <span className="meta">{levels}/{maxXp(state)} XP</span>
      </div>
      <div className="scoreboard">
        <article className="score"><Icon name="coin" /><b>{euros(state.stats.soldCents)}</b><span>Ventas</span></article>
        <article className="score"><Icon name="bag" /><b>{euros(state.stats.boughtCents)}</b><span>Compras</span></article>
        <article className="score"><Icon name="hammer" /><b>{state.stats.craftedCount}</b><span>Craft</span></article>
        <article className="score"><Icon name="star" /><b>{levels}</b><span>Niveles</span></article>
      </div>
      <div className="ledger">
        {state.activity.length === 0 ? (
          <div className="empty-log"><Icon name="chart" /><span>Sin actividad</span></div>
        ) : null}
        {state.activity.map((entry) => (
          <article key={entry.id}>
            <div>
              <strong>{entry.title}</strong>
              <p className="muted">{formatDateTime(entry.createdAt)}</p>
              {entry.youtubeUrl ? <a href={entry.youtubeUrl} target="_blank" rel="noreferrer">▶</a> : null}
            </div>
            {entry.amountCents != null ? <b>{euros(entry.amountCents)}</b> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function Wallet({ state }: { state: GameState }) {
  return (
    <section className="sheet">
      <div className="section-head">
        <h1>ORO</h1>
        <span className="wallet-chip" style={{ minWidth: 0 }}>
          <Icon name="coin" />
          <b>{euros(state.walletCents)}</b>
        </span>
      </div>
      <div className="ledger">
        {state.wallet.length === 0 ? (
          <div className="empty-log"><Icon name="coin" /><span>0 €</span></div>
        ) : null}
        {state.wallet.map((entry) => (
          <article key={entry.id}>
            <div>
              <strong>{entry.title}</strong>
              <p className="muted">{formatDateTime(entry.createdAt)}</p>
              {entry.youtubeUrl ? <a href={entry.youtubeUrl} target="_blank" rel="noreferrer">▶</a> : null}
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
