import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { Button, Field, Screen, Title } from "@/components/ui";

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, session, mutate } = useStore();
  const item = state?.inventory.find((entry) => String(entry.id) === id);
  const creating = id === "new";
  const [name, setName] = useState(item?.name ?? "");
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 1));
  const [icon, setIcon] = useState(item?.icon ?? "");
  const [sale, setSale] = useState("0");

  return (
    <Screen>
      <Title>{creating ? "Objeto" : item?.name ?? "Objeto"}</Title>
      <Field label="Nombre" value={name} onChangeText={setName} />
      <Field label="Cantidad" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
      <Field label="Icono" value={icon} onChangeText={setIcon} />
      <Button
        label="Guardar"
        onPress={() =>
          mutate(async () => {
            const payload = {
              name,
              quantity: Number(quantity) || 1,
              category: item?.category ?? "Recolectado",
              icon,
              photoId: item?.photoId ?? null,
              skillId: item?.skillId ?? null,
              costCents: item?.costCents ?? 0,
              notes: item?.notes ?? "",
            };
            if (creating) await api("/api/inventory", { method: "POST", body: JSON.stringify(payload) }, session?.token);
            else await api(`/api/inventory/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, session?.token);
            router.back();
          })
        }
      />
      {!creating ? (
        <>
          <Button label="Usar 1" tone="plain" onPress={() => mutate(async () => { await api(`/api/inventory/${id}/consume`, { method: "POST", body: JSON.stringify({ quantity: 1 }) }, session?.token); router.back(); })} />
          <Field label="Venta €" value={sale} onChangeText={setSale} keyboardType="decimal-pad" />
          <Button
            label="Vender 1"
            tone="plain"
            onPress={() =>
              mutate(async () => {
                await api(`/api/inventory/${id}/sell`, { method: "POST", body: JSON.stringify({ quantity: 1, saleCents: Math.round(Number(sale.replace(",", ".")) * 100) }) }, session?.token);
                router.back();
              })
            }
          />
          <Button
            label="Trocar 1"
            tone="plain"
            onPress={() =>
              mutate(async () => {
                await api(`/api/inventory/${id}/trade`, { method: "POST", body: JSON.stringify({ quantity: 1, receivedName: "", receivedQuantity: 1 }) }, session?.token);
                router.back();
              })
            }
          />
          <Button label="Quitar" tone="danger" onPress={() => mutate(async () => { await api(`/api/inventory/${id}`, { method: "DELETE" }, session?.token); router.back(); })} />
        </>
      ) : null}
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}
