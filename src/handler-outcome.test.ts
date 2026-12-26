import { expect, it, vi } from "vitest";
import { handleWebhook, handleWebhookWithOutcome, MemoryStore } from "./index.js";

it("retries an in-flight delivery until processing is actually completed", async () => {
  const store = new MemoryStore();
  const event = { id: "evt_1" };
  let signalStarted!: () => void;
  const started = new Promise<void>(resolve => { signalStarted = resolve; });
  let signalFinished!: () => void;
  const finished = new Promise<void>(resolve => { signalFinished = resolve; });
  const options = {
    store,
    getKey: vi.fn((value: typeof event) => value.id),
    handler: vi.fn(async () => {
      signalStarted();
      await finished;
    }),
  };
  const initial = handleWebhookWithOutcome(event, options);
  await started;
  try {
    await expect(handleWebhookWithOutcome(event, options)).resolves.toBe("retry");
    const read = vi.spyOn(store, "get");
    await expect(handleWebhook(event, options)).resolves.toBe("duplicate");
    expect(read).not.toHaveBeenCalled();
  } finally {
    signalFinished();
    await initial;
  }
  await expect(initial).resolves.toBe("processed");
  await expect(handleWebhookWithOutcome(event, options)).resolves.toBe("already_processed");
  expect(options.handler).toHaveBeenCalledTimes(1);
  expect(options.getKey).toHaveBeenCalledTimes(4);
});

it("requests a retry if the declined claim disappears before reading its status", async () => {
  const store = new MemoryStore();
  const claim = await store.claim("evt_1", 5000);
  if (!claim) throw new Error("Missing test claim");
  const get = store.get.bind(store);
  vi.spyOn(store, "get").mockImplementation(async (key) => {
    await store.release(key, claim);
    return get(key);
  });
  const options = { store, getKey: (id: string) => id, handler: vi.fn(async () => {}) };
  await expect(handleWebhookWithOutcome("evt_1", options)).resolves.toBe("retry");
  await expect(handleWebhookWithOutcome("evt_1", options)).resolves.toBe("processed");
  expect(options.handler).toHaveBeenCalledTimes(1);
});
