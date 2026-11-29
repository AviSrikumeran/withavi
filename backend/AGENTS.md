# Backend

Effect pipeline. `runCycle` is the program. `EventStore` is the only way to write events. The generator and the critic are different model ids, and a matching pair fails the effect.

Do not edit `loop/budget.yml` or `docs/DESIGN_RULES.md` from a generator. Do not import Next. Do not put raw X post text in a payload. Python is not used here. A future Granite or LoRA job would be a separate edge, not this package.

`src/llm.ts` calls the Vercel AI Gateway only when the CLI is passed `--live`. The default path is the mock, so a cycle can run with no key.
