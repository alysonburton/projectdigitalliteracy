# Shared OpenAI Adapter Threat Model

## Purpose and scope

This R3 change permits only explicitly sanitized, non-personal technical-development packets to reach the sharing-enabled `Ethical-Hydra-Dev` OpenAI project. The future private LifeOS credential and private adapter are intentionally out of scope.

## Data flow

1. A local caller creates a three-field packet: classification, sanitization confirmation, and technical text.
2. `routePacket` makes a deterministic decision before the provider adapter is available.
3. Only a `shared` decision can invoke the shared adapter.
4. The adapter reads `OPENAI_HYDRA_SHARED_API_KEY` at runtime and sends the approved text to the Responses API with response storage disabled.
5. A `private` decision stops locally because no private credential is configured.

## Assets and people protected

- Alyson's LifeOS context: health, finances, relationships, journal content, contact/identity data, and credentials.
- The shared OpenAI project credential.
- Project Boomer contributors and users, who must not be exposed through copied context or logs.

## Material threats and controls

| Threat | Control | Verification |
| --- | --- | --- |
| A caller labels personal text as technical. | A strict packet shape plus deterministic sensitive-content indicators reject it to the private path. | `node --test` fixtures cover health, finance, relationship, journal, contact, and secret-like text. |
| An unknown/new packet format bypasses review. | Unknown fields and malformed packets fail closed to private. | Unit tests assert private routing. |
| Private traffic reaches the shared credential. | The adapter requires a prior `shared` decision, rechecks the packet locally, and does not contain a private credential path. | Unit tests prove the HTTP function is never called after a private decision or a forged shared decision. |
| A missing secret causes unsafe fallback. | Missing shared credential produces a local configuration error; no network request occurs. | Unit test proves the HTTP function is not called. |
| A response or error leaks sensitive request text. | The adapter never logs packet text, credentials, or provider response bodies. Errors carry only HTTP status. | Code review and tests. |

## Residual risk and recovery

Pattern checks cannot prove that arbitrary prose contains no personal information. The controlling safeguard is the narrow, explicitly sanitized packet contract; uncertainty is routed private and stopped until the private path exists. If the shared credential is suspected exposed, revoke/rotate it in OpenAI and GitHub Actions, then disable the workflow until review confirms recovery. No production release or merge occurs without Alyson's R3 approval and independent security review.
