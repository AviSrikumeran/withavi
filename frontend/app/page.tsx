import { defaultRecipes, type Recipe } from "@withavi/shared";
import { Nav } from "@/components/nav";
import { RecipeView } from "@/components/recipe-view";
import { loadState } from "@/lib/archive";

export const dynamic = "force-dynamic";

const beats: Recipe["slot"][] = ["beat-collect", "beat-analyze", "beat-trade", "beat-watch"];

export default async function HomePage() {
  const { state } = await loadState();
  const recipe = (slot: Recipe["slot"]) =>
    state.variants.find((variant) => variant.id === state.trunkIds[slot])?.recipe ?? defaultRecipes[slot];
  return (
    <>
      <Nav />
      <main>
        <RecipeView recipe={recipe("hero")} />
        <div className="stack-wrap">
          {beats.map((slot) => (
            <RecipeView key={slot} recipe={recipe(slot)} />
          ))}
        </div>
        <section className="closer">
          <RecipeView recipe={recipe("closer")} />
          <p className="measure">
            <a href="https://x.com/avisrikumeran">Avinash on X</a>
          </p>
        </section>
      </main>
      <footer className="site-footer">WithAvi. A private project, shown in public.</footer>
    </>
  );
}
