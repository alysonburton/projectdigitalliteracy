# Security Policy and Threat-Model Minimum

Project Digital Literacy expects users who may be disproportionately targeted by scams or harmed by confusing interfaces, unsafe automation, privacy loss, or incorrect guidance. Security includes confidentiality, integrity, availability, user agency, accessibility, and resistance to deception.

## Trust posture

- All model output and externally supplied content is untrusted.
- Repository write access, production access, user data, and approval authority are separate capabilities.
- No model receives secrets or sensitive user data unless the task cannot be completed with synthetic or minimized data and Alyson explicitly approves the exposure.
- Never place vulnerability details containing live secrets or personal data in public channels. This private repository may receive a minimal report, but credentials must still be revoked and excluded.

## Threat-model trigger

Create or update a threat model before merging any R3 change and any R2 change that adds a trust boundary, integration, persistent data type, upload, model action, or user-facing security decision.

The review must identify:

1. Assets and people needing protection, including people indirectly affected.
2. Data classification, necessity, lifecycle, retention, deletion, and consent.
3. Actors and realistic abuse cases: scammers, coercive contacts, compromised accounts, malicious content, insiders, vendors, automated attackers, and accidental misuse.
4. Trust boundaries and data flows, including every model/provider and log.
5. Failure modes under fatigue, cognitive load, low digital literacy, disability, assistive technology, and intermittent connectivity.
6. Controls that prevent, detect, limit, explain, and recover from each material threat.
7. Verification evidence, residual risk, rollback/recovery, and the owner approval required.

## Required abuse cases

Relevant designs must explicitly consider prompt injection, data exfiltration, malicious links/files, impersonation, social engineering, deceptive urgency, consent dark patterns, unsafe personalization, hallucinated authority, unauthorized model actions, cross-user data access, insecure recovery, supply-chain compromise, denial of service, and inaccessible warnings.

## Control rules

- Minimize data and permissions; deny by default.
- Authenticate identity and authorize each sensitive action server-side.
- Bind approval to the exact action or diff; do not treat a general “yes” as permission for a different action.
- Make consequential actions previewable, reversible where possible, and auditable without exposing sensitive content.
- Separate untrusted content from instructions; constrain tools and destinations with allowlists and schemas.
- Use synthetic fixtures by default. Redact logs and define retention/deletion before collecting personal data.
- Pin or lock dependencies, review updates, and keep provider-specific integrations behind replaceable adapters.
- Design warnings for recognition, comprehension, and recovery; never make the user solve a security puzzle.
- A detected credential or suspected disclosure stops the task: contain exposure, notify Alyson, rotate/revoke, preserve minimal evidence, and verify recovery.

## Reporting

Open a private, minimal GitHub issue labeled for security when repository access is safe. For an active compromise or exposed credential, contact Alyson directly through an already authorized channel and do not wait for normal review. Do not exploit a vulnerability beyond the minimum needed to confirm it.
