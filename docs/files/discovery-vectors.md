# Shared advert vectors (`core/tests/vectors/discovery-vectors.json`)

**What it is:** a copy of the P2P-AI protocol's shared test vectors, used by `core/tests/discovery.rs` to prove the
IDE verifies gateway advertisements byte-for-byte like the P2P-AI node and the TypeScript protocol package.

**Read by:** the core's tests only. Product code never reads it, and it is not shipped.

**Source:** P2P-AI repository, `decentralized/protocol/vectors/vectors.json`, last changed in commit `ba4a8ccd`
(P2P-AI ADR-039 M0). Copied 2026-12-01. SHA-256 of the copy:
`e9181b5df0e7669fabddb24d5aba5eca1ac2139f35d840043707d57d3cb2805a`.

## Entries

| Key | What it is | Used for |
|---|---|---|
| `seed_hex` | the ed25519 test seed (32 bytes, hex). A public test value, never a real key | signing synthetic adverts and probe replies in the tests |
| `now` | the test clock (seconds) | verifying at a fixed time |
| `advert` | a node-facing signed advert | must verify; canonical form must reproduce it; listed as `not_for_users` |
| `probe` | a signed probe reply for that advert | must verify; wrong nonce or stale time must not |
| `advert_reach` | an advert reachable through a relay (ADR-026) | must verify |
| `advert_reach_refused` | 11 relay-rule violations, each with its expected code | each must be refused with that code |
| `advert_client` | an advert with `client_access` (ADR-028) | must verify; its access fields are checked |
| `advert_client_refused` | 14 `client_access` violations, each with its expected code | each must be refused with that code |
| `advert_offers`, `advert_offers_refused` | `offers.sandbox` (ADR-037 P3c) and 5 violations | must verify / be refused |
| `advert_tls_pin`, `advert_tls_pin_refused` | `tls_pin_sha256` (ADR-037 P4) and 6 violations | must verify / be refused |
| `advert_sandbox_os`, `advert_sandbox_os_refused` | `offers.sandbox_os` (ADR-039 M0) and 6 violations | must verify (OS list exposed) / be refused |
| `advert_dev_orchestrator`, `advert_gateway_role` | a Dev-Orchestrator record with `open_slots`, and a gateway with `role: "gateway"` (ADR-039 M0) | must verify; the Dev-Orchestrator is flagged and has no `client_access`, so the public list leaves it out |
| `advert_role_refused` | 13 `role` / `open_slots` violations | each must be refused with `bad_shape` |

## How to refresh it

1. In the P2P-AI repository, check the protocol package's own tests pass (`decentralized/protocol`).
2. Copy the file over this one, update the commit and SHA-256 above, and run `cargo test` in `core/`.
3. A failure means the protocol changed: port the change to `core/src/discovery.rs` (and check the node's
   `P2P-AI-Nodes/Rust/src/discovery.rs` did the same) before merging.

Changes need review by whoever owns the protocol in P2P-AI, because the copy defines what the IDE accepts.

**Risk if wrong:** a stale or edited copy could let the tests pass while the IDE accepts adverts the protocol
refuses (or the reverse). The provenance line and hash make a silent change visible in review.
