import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

delete process.env.DATABASE_URL;
delete process.env.CURSOR_APP_ID;

let game: typeof import("./game");

before(async () => {
  game = await import("./game");
});

describe("owner mutations", () => {
  it("starts from a zero wallet and empty inventory", async () => {
    const state = await game.loadState();
    assert.equal(state.walletCents, 0);
    assert.equal(state.inventory.length, 0);
    assert.equal(state.channelName, "Nivel 0");
  });

  it("records a sale, a purchase and a manual wallet move", async () => {
    const itemId = await game.createItem({
      name: "Cuenco",
      quantity: 1,
      category: "Fabricado",
      icon: "",
      photoId: null,
      skillId: null,
      costCents: 0,
      notes: "",
      youtubeUrl: "",
    });
    await game.sellItem(itemId, 1, 1500, "", "");
    await game.createItem({
      name: "Arcilla",
      quantity: 1,
      category: "Comprado",
      icon: "",
      photoId: null,
      skillId: null,
      costCents: 400,
      notes: "",
      youtubeUrl: "",
    });
    await game.recordWalletMove({
      direction: "in",
      kind: "income",
      amountCents: 200,
      title: "Ajuste",
      notes: "",
      youtubeUrl: "",
    });
    const state = await game.loadState();
    assert.equal(state.walletCents, 1300);
    assert.equal(state.stats.soldCents, 1500);
    assert.equal(state.stats.boughtCents, 400);
    assert.equal(state.inventory.some((item) => item.name === "Arcilla"), true);
  });

  it("lets an episode stay a draft until it is closed", async () => {
    const id = await game.createEpisode({
      number: 1,
      title: "Barro",
      date: "2026-12-27",
      youtubeUrl: "",
      skillId: 6,
      targetLevel: 1,
      startingInventory: [],
      startingNotes: "",
      process: "Empezado",
      failures: "",
      result: "",
      leveledUp: true,
      sold: false,
      saleCents: 0,
      endingInventory: [],
      endingNotes: "",
      applyLevel: true,
      applySale: false,
      draft: true,
    });
    let state = await game.loadState();
    const skill = state.skills.find((entry) => entry.id === 6);
    assert.equal(skill?.level, 0);
    assert.equal(state.episodes.find((episode) => episode.id === id)?.draft, true);

    await game.updateEpisode(id, {
      number: 1,
      title: "Barro",
      date: "2026-12-27",
      youtubeUrl: "",
      skillId: 6,
      targetLevel: 1,
      startingInventory: [],
      startingNotes: "",
      process: "Empezado",
      failures: "Se rajó",
      result: "Cuenco",
      leveledUp: true,
      sold: false,
      saleCents: 0,
      endingInventory: [],
      endingNotes: "",
      applyLevel: true,
      applySale: false,
      draft: false,
    });
    state = await game.loadState();
    assert.equal(state.skills.find((entry) => entry.id === 6)?.level, 1);
    assert.equal(state.episodes.find((episode) => episode.id === id)?.draft, false);
  });

  it("rejects a write that would drop the wallet below zero", async () => {
    await assert.rejects(
      () =>
        game.recordWalletMove({
          direction: "out",
          kind: "expense",
          amountCents: 999999,
          title: "Demasiado",
          notes: "",
          youtubeUrl: "",
        }),
      /no puede bajar de 0/,
    );
  });
});
