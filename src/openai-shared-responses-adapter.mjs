import { assertSharedDecision, PrivacyBoundaryError, routePacket } from "./privacy-routing.mjs";

const RESPONSES_URL = "https://api.openai.com/v1/responses";

/**
 * The only adapter allowed to use the sharing-enabled project credential.
 * It receives a routing decision, never classifies packets itself.
 */
export class SharedOpenAIResponsesAdapter {
  constructor({ apiKey = process.env.OPENAI_HYDRA_SHARED_API_KEY, fetchImpl = globalThis.fetch } = {}) {
    this.apiKey = apiKey;
    this.fetchImpl = fetchImpl;
  }

  async createResponse({ decision, packet, model }) {
    assertSharedDecision(decision);
    // Re-check at the last possible local boundary. Callers cannot manufacture a
    // "shared" decision for a packet that the deterministic gate would reject.
    assertSharedDecision(routePacket(packet));
    if (typeof this.apiKey !== "string" || this.apiKey.length === 0) {
      throw new SharedOpenAIConfigurationError("The shared OpenAI credential is not configured.");
    }
    if (typeof this.fetchImpl !== "function") {
      throw new SharedOpenAIConfigurationError("A fetch implementation is required.");
    }
    if (typeof model !== "string" || model.trim() === "") {
      throw new SharedOpenAIConfigurationError("A model identifier is required.");
    }
    if (!packet || typeof packet.sharedInput !== "string") {
      throw new PrivacyBoundaryError("The shared adapter requires a validated shared packet.");
    }

    const response = await this.fetchImpl(RESPONSES_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model, input: packet.sharedInput, store: false }),
    });

    if (!response.ok) throw new SharedOpenAIRequestError(response.status);
    return response.json();
  }
}

export class SharedOpenAIConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "SharedOpenAIConfigurationError";
  }
}

export class SharedOpenAIRequestError extends Error {
  constructor(status) {
    super(`The shared OpenAI request failed with HTTP status ${status}.`);
    this.name = "SharedOpenAIRequestError";
    this.status = status;
  }
}
