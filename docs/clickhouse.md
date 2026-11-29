# ClickHouse later

Supabase Postgres is the store the site and the runner use. ClickHouse is a later copy of the same append-only `events` rows, for analytics, not for the showcase.

The DDL the runner would send lives in `backend/src/store.ts` as `CLICKHOUSE_EVENTS_DDL`. The row mapper is `toClickHouseRow`. Calling the store fails on purpose until a box is actually running ClickHouse.

When that day comes, run open-source ClickHouse in Docker on the runner and insert from the Postgres log. Do not point the public site at it. Trading ticks stay out of this table until a private pipeline exists. Full X post text still does not belong in either database column named like a post body. The check constraint on `events.payload` rejects `text`, `fullText`, `postText`, and `rawText`.
