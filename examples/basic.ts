import { createHmac } from "node:crypto";
import {
  handleWebhook,
  MemoryStore,
  verifyHmacSignature,
} from "../src/index.js";

const store = new MemoryStore();

const payload = JSON.stringify({
  id: "event_123",
  type: "payment.created",
  payload: {
    amount: 1000,
  },
});

// Local fixture only: a real provider supplies the signature and its secret.
const secret = "local-demo-secret";
const signature = createHmac("sha256", secret).update(payload).digest("hex");

// Throws WebhookSignatureError if the signature is invalid.
verifyHmacSignature(payload, signature, secret);

const event = JSON.parse(payload);

const options = {
  store,
  getKey: (value: typeof event) => value.id,
  handler: async (event: typeof event) => {
    console.log("Processing event:", event);
  },
};

console.log(await handleWebhook(event, options)); // processed
console.log(await handleWebhook(event, options)); // duplicate
