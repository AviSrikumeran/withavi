import { Data, Effect, Layer } from "effect";
import { makeEvent } from "@withavi/shared";
import { EventStore } from "./store";

export class PickInvalid extends Data.TaggedError("PickInvalid")<{
  readonly message: string;
}> {}

export const recordPick = (input: {
  readonly variantId: string;
  readonly vote: "yes" | "no";
  readonly reason: string;
  readonly actor: string;
  readonly now: Date;
}) =>
  Effect.gen(function* () {
    const reason = input.reason.trim();
    if (!reason || reason.length > 200) {
      return yield* new PickInvalid({ message: "A pick needs one line, 200 characters at most." });
    }
    const store = yield* EventStore;
    return yield* store.append(makeEvent({
      kind: "variant.picked",
      entityId: input.variantId,
      parentId: null,
      actor: input.actor,
      ts: input.now.toISOString(),
      provenance: { source: "human" },
      payload: { vote: input.vote, reason },
    }));
  });

export async function submitPick(
  input: {
    readonly variantId: string;
    readonly vote: "yes" | "no";
    readonly reason: string;
    readonly actor: string;
    readonly now: Date;
  },
  layer: Layer.Layer<EventStore>,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const exit = await Effect.runPromise(recordPick(input).pipe(Effect.provide(layer), Effect.either));
  if (exit._tag === "Left") {
    const message = exit.left._tag === "PickInvalid" ? exit.left.message : "The archive did not take that.";
    return { ok: false, message };
  }
  return { ok: true };
}
