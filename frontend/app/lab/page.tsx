import { Nav } from "@/components/nav";
import { PickForm } from "@/components/pick-form";
import { loadState } from "@/lib/archive";

export const dynamic = "force-dynamic";

export default async function LabPage() {
  const { state } = await loadState();
  return (
    <>
      <Nav />
      <main className="lab">
        <h1>Lab</h1>
        <p className="measure">
          Variants from the last round. A yes or a no needs one line, and the lab secret. The public page cannot write.
        </p>
        {state.variants.length === 0 ? <p>No variants yet.</p> : null}
        {state.variants.map((variant) => (
          <article key={variant.id} className="variant-card">
            <h2>{variant.recipe.headline}</h2>
            <p>{variant.recipe.body}</p>
            <p className="scores">
              {variant.slot} · hard {variant.hardPass ? "pass" : "fail"} · score {variant.ruleScore ?? "n/a"} · distance {variant.novelty?.toFixed(2) ?? "n/a"}
              {variant.promoted ? " · live" : ""}
              {variant.pick ? ` · ${variant.pick.vote}: ${variant.pick.reason}` : ""}
            </p>
            <p><a href={`/lab/${variant.slot}/${encodeURIComponent(variant.id)}`}>Open this variant</a></p>
            <PickForm variantId={variant.id} />
          </article>
        ))}
      </main>
    </>
  );
}
