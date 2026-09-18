import assert from "node:assert/strict";
import test from "node:test";
import { SharedOpenAIConfigurationError, SharedOpenAIResponsesAdapter } from "../src/openai-shared-responses-adapter.mjs";
import { PRIVATE, PrivacyBoundaryError, routePacket, SHARED } from "../src/privacy-routing.mjs";

const safePacket = Object.freeze({
  classification: "sanitized_technical_development",
  sanitized: true,
  sharedInput: "Implement a unit test for a sorting function using synthetic values only.",
});

test("explicitly sanitized technical input can use the shared path", () => {
  assert.equal(routePacket(safePacket).destination, SHARED);
});

test("sensitive or ambiguous packets fail closed to the private path", () => {
  const cases = [
    {},
    { classification: "sanitized_technical_development", sanitized: false, sharedInput: "Write a test." },
    { classification: "general", sanitized: true, sharedInput: "Write a test." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "My medication changed." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "My bank account has a balance." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "My partner and I argued." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "Journal entry: I feel overwhelmed." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "Contact me at alyson@example.test." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "Call 555-123-4567." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "Use sk-proj_1234567890abcdefghijklmnop." },
    { classification: "sanitized_technical_development", sanitized: true, sharedInput: "Write a test.", userName: "Alyson" },
  ];

  for (const packet of cases) assert.equal(routePacket(packet).destination, PRIVATE);
});

test("a private decision cannot reach the shared adapter", async () => {
  let calls = 0;
  const adapter = new SharedOpenAIResponsesAdapter({
    apiKey: "test-only-key",
    fetchImpl: async () => {
      calls += 1;
      return new Response("{}", { status: 200 });
    },
  });

  await assert.rejects(
    adapter.createResponse({ decision: routePacket({}), packet: safePacket, model: "test-model" }),
    PrivacyBoundaryError,
  );
  assert.equal(calls, 0);
});

test("a forged shared decision cannot bypass a private packet", async () => {
  let calls = 0;
  const adapter = new SharedOpenAIResponsesAdapter({
    apiKey: "test-only-key",
    fetchImpl: async () => {
      calls += 1;
      return new Response("{}", { status: 200 });
    },
  });
  const personalPacket = {
    classification: "sanitized_technical_development",
    sanitized: true,
    sharedInput: "My bank account has a balance.",
  };

  await assert.rejects(
    adapter.createResponse({ decision: { destination: SHARED }, packet: personalPacket, model: "test-model" }),
    PrivacyBoundaryError,
  );
  assert.equal(calls, 0);
});

test("the shared adapter fails safely when its credential is absent", async () => {
  const adapter = new SharedOpenAIResponsesAdapter({ apiKey: "", fetchImpl: async () => assert.fail("must not call fetch") });
  await assert.rejects(
    adapter.createResponse({ decision: routePacket(safePacket), packet: safePacket, model: "test-model" }),
    SharedOpenAIConfigurationError,
  );
});

test("the shared adapter sends only an approved packet and disables response storage", async () => {
  let request;
  const adapter = new SharedOpenAIResponsesAdapter({
    apiKey: "test-only-key",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({ id: "resp_test" }), { status: 200 });
    },
  });

  const result = await adapter.createResponse({ decision: routePacket(safePacket), packet: safePacket, model: "test-model" });
  assert.equal(result.id, "resp_test");
  assert.equal(request.url, "https://api.openai.com/v1/responses");
  assert.equal(request.options.method, "POST");
  assert.deepEqual(JSON.parse(request.options.body), {
    model: "test-model",
    input: safePacket.sharedInput,
    store: false,
  });
});
