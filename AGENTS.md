# xk6-krpc — Agent Guide

A k6 extension (Go) for load- and performance-testing KRPC services over the wire.
Built into a custom k6 binary via `xk6`. Capability cluster: umbrella
`docs/modules/tooling-ops.md`.

## Scope

- FOR: the k6 extension and JS test helpers for load-testing KRPC services.
- NOT FOR: production service implementations; owning runtime or wire/contract
  behavior.
- Maintained-only: work happens on concrete pressure (a real bug / a real consumer
  need), not speculative feature parity.

## Ecosystem rules

- Wire compatibility originates in `krpc`; this repo follows the wire, never forks
  the protocol, never leads a wire change (NS-2).
- Tier-3 tooling: touch only on a concrete need, not for speculative parity (NS-8).
- Long-term direction: the KRPC umbrella workspace `docs/NORTH_STAR.md` (cite
  principles by NS-ID when relevant).

## Build & test

- `go test ./...` (not verified).
- `bash build-in-docker.sh` — builds a custom k6 binary with this extension via
  `xk6 build` inside Docker (not verified).
- Run a script: `k6 run -u <vus> -d <dur> test.js` with the built binary (not
  verified).

## Discipline

- Behavior changes hide behind a flag, default OFF. No drive-by refactors or
  format churn.
- Secrets, internal hostnames/IPs, topology never enter the committed tree, logs,
  or docs.
- Commits stay local until the owner approves a push. No AI signature lines.
