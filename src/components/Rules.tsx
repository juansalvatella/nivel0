"use client";

import { useState } from "react";
import { LEVELS, type GameState } from "@/lib/types";
import { api, RULE_GLYPHS } from "@/lib/ui";
import { Icon } from "./icons";

export function Rules({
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
    <section className="sheet">
      <div className="section-head">
        <h1>NORMAS</h1>
      </div>
      <div className="rules">
        {state.rules.map((rule, index) => (
          <article className="rule" key={rule.id}>
            <Icon name={RULE_GLYPHS[index] ?? "book"} />
            <p>{rule.body}</p>
          </article>
        ))}
      </div>
      <div className="level-row">
        {LEVELS.map((level) => (
          <span key={level.level}><b>{level.level}</b> {level.name}</span>
        ))}
      </div>
      {owner ? (
        <form
          className="form"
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
          <h2>EDITAR</h2>
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className="primary" type="submit">GUARDAR</button>
        </form>
      ) : null}
    </section>
  );
}
