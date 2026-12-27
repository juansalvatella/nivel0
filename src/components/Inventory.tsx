"use client";

import { useState } from "react";
import { euros } from "@/lib/format";
import { CATEGORIES, type Category, type GameState, type InventoryItem } from "@/lib/types";
import { api, CATEGORY_GLYPH, centsFromEuros } from "@/lib/ui";
import { Icon } from "./icons";

const BAG_SIZE = 24;

export function Inventory({
  state,
  owner,
  run,
}: {
  state: GameState;
  owner: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
}) {
  const [filter, setFilter] = useState<Category | "Todo">("Todo");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [action, setAction] = useState<"consume" | "sell" | "trade" | null>(null);

  const items = state.inventory.filter((item) => filter === "Todo" || item.category === filter);
  const live = selected ? state.inventory.find((item) => item.id === selected.id) ?? null : null;
  const empties = Math.max(0, BAG_SIZE - items.length);

  return (
    <section className="sheet">
      <div className="section-head">
        <h1>BOLSA</h1>
        <span className="meta">{state.inventory.length} · {euros(state.walletCents)}</span>
      </div>

      <div className="filter-row">
        <button className={`chip-btn ${filter === "Todo" ? "active" : ""}`} type="button" onClick={() => setFilter("Todo")} title="Todo">
          <Icon name="bag" />
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            className={`chip-btn ${filter === category ? "active" : ""}`}
            type="button"
            onClick={() => setFilter(category)}
            title={category}
          >
            <Icon name={CATEGORY_GLYPH[category]} />
          </button>
        ))}
      </div>

      {owner ? (
        <div className="edit-bar">
          <button className="primary" type="button" onClick={() => setOpen(true)}>＋ OBJETO</button>
        </div>
      ) : null}

      <div className="bag">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`slot filled ${live?.id === item.id ? "selected" : ""}`}
            onClick={() => setSelected(item)}
            title={`${item.name} × ${item.quantity}`}
          >
            {item.photoId ? (
              // Las fotos salen de la base de datos, no de un archivo estático.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/photos/${item.photoId}`} alt="" />
            ) : item.icon ? (
              <span className="emoji">{item.icon}</span>
            ) : (
              <Icon name={CATEGORY_GLYPH[item.category]} />
            )}
            <span className="qty">{item.quantity}</span>
          </button>
        ))}
        {Array.from({ length: empties }).map((_, index) => (
          <div className="slot empty" key={`empty-${index}`} />
        ))}
      </div>

      {live ? (
        <div className="detail-backdrop" onClick={() => { setSelected(null); setAction(null); }}>
          <aside className="detail" onClick={(event) => event.stopPropagation()}>
            <header>
              <div className="item-hero">
                <span className="orb">
                  {live.icon ? <span className="emoji">{live.icon}</span> : <Icon name={CATEGORY_GLYPH[live.category]} />}
                </span>
                <div>
                  <h2>{live.name}</h2>
                  <p className="muted">{live.category} · ×{live.quantity}</p>
                </div>
              </div>
              <button className="icon-btn" type="button" onClick={() => setSelected(null)} aria-label="Cerrar"><Icon name="close" /></button>
            </header>
            {live.photoId ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/photos/${live.photoId}`} alt={live.name} style={{ width: "100%", marginTop: 10, border: "3px solid #3a3124" }} />
            ) : null}
            <p className="muted" style={{ marginTop: 10 }}>
              {live.costCents ? euros(live.costCents) : "0 €"}
              {live.skillId ? ` · ${state.skills.find((skill) => skill.id === live.skillId)?.name ?? ""}` : ""}
            </p>
            {live.notes ? <p>{live.notes}</p> : null}
            {owner ? (
              <div className="row-actions" style={{ marginTop: 12 }}>
                <button className="ghost" type="button" onClick={() => { setEditing(live); setSelected(null); }}>EDITAR</button>
                <button className="ghost" type="button" onClick={() => setAction("consume")}>USAR</button>
                <button className="ghost" type="button" onClick={() => setAction("sell")}>VENDER</button>
                <button className="ghost" type="button" onClick={() => setAction("trade")}>TROCAR</button>
                <button className="danger" type="button" onClick={() => run(async () => { await api(`/api/inventory/${live.id}`, { method: "DELETE" }); setSelected(null); })}>QUITAR</button>
              </div>
            ) : null}
            {action === "consume" ? (
              <ActionForm
                title="USAR"
                fields={[{ key: "quantity", label: "Cantidad", value: "1" }]}
                onClose={() => setAction(null)}
                onSubmit={(values) =>
                  run(async () => {
                    await api(`/api/inventory/${live.id}/consume`, { method: "POST", body: JSON.stringify({ quantity: Number(values.quantity) }) });
                    setAction(null);
                    setSelected(null);
                  })
                }
              />
            ) : null}
            {action === "sell" ? (
              <ActionForm
                title="VENDER"
                fields={[
                  { key: "quantity", label: "Cantidad", value: "1" },
                  { key: "sale", label: "Euros", value: "0" },
                ]}
                onClose={() => setAction(null)}
                onSubmit={(values) =>
                  run(async () => {
                    await api(`/api/inventory/${live.id}/sell`, {
                      method: "POST",
                      body: JSON.stringify({ quantity: Number(values.quantity), saleCents: centsFromEuros(values.sale) }),
                    });
                    setAction(null);
                    setSelected(null);
                  })
                }
              />
            ) : null}
            {action === "trade" ? (
              <ActionForm
                title="TROCAR"
                fields={[
                  { key: "quantity", label: "Cantidad", value: "1" },
                  { key: "receivedName", label: "Recibido", value: "" },
                  { key: "receivedQuantity", label: "Cant. recibida", value: "1" },
                ]}
                onClose={() => setAction(null)}
                onSubmit={(values) =>
                  run(async () => {
                    await api(`/api/inventory/${live.id}/trade`, {
                      method: "POST",
                      body: JSON.stringify({
                        quantity: Number(values.quantity),
                        receivedName: values.receivedName,
                        receivedQuantity: Number(values.receivedQuantity) || 1,
                      }),
                    });
                    setAction(null);
                    setSelected(null);
                  })
                }
              />
            ) : null}
          </aside>
        </div>
      ) : null}

      {open ? <ItemForm state={state} run={run} onClose={() => setOpen(false)} /> : null}
      {editing ? <ItemForm state={state} item={editing} run={run} onClose={() => setEditing(null)} /> : null}
    </section>
  );
}

function ActionForm({
  title,
  fields,
  onClose,
  onSubmit,
}: {
  title: string;
  fields: { key: string; label: string; value: string }[];
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState(Object.fromEntries(fields.map((field) => [field.key, field.value])));
  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(values);
      }}
    >
      <h2>{title}</h2>
      {fields.map((field) => (
        <label key={field.key}>
          {field.label}
          <input value={values[field.key] ?? ""} onChange={(event) => setValues({ ...values, [field.key]: event.target.value })} />
        </label>
      ))}
      <div className="row-actions">
        <button className="primary" type="submit">OK</button>
        <button className="ghost" type="button" onClick={onClose}>NO</button>
      </div>
    </form>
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
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal form"
        onClick={(event) => event.stopPropagation()}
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
        <h2>{item ? "EDITAR" : "OBJETO"}</h2>
        <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Cantidad<input value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
        <label>Categoría
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>Icono<input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} /></label>
        <label>Foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
        <label>Habilidad
          <select value={form.skillId} onChange={(e) => setForm({ ...form, skillId: e.target.value })}>
            <option value="">—</option>
            {state.skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}
          </select>
        </label>
        <label>Coste €<input value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></label>
        <label>Notas<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        <label>YouTube<input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} /></label>
        <div className="row-actions">
          <button className="primary" type="submit">GUARDAR</button>
          <button className="ghost" type="button" onClick={onClose}>CERRAR</button>
        </div>
      </form>
    </div>
  );
}
