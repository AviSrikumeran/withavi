# @withavi/backend

The design loop. `pnpm cycle` from the repo root runs one round into `data/archive` and writes `frontend/content/snapshot.json`.

Effect is the pipeline. `EventStore` is the seam: memory and file for tests and local runs, Supabase when the service role is set, ClickHouse left unconnected on purpose.

Pass `--live` to call the AI Gateway. `GENERATOR_MODEL` and `CRITIC_MODEL` must be different ids. Without `--live`, both sides are deterministic mocks.
