import { defaultRecipes, type Recipe } from "@withavi/shared";
import { Nav } from "@/components/nav";
import { RecipeView } from "@/components/recipe-view";
import { loadState } from "@/lib/archive";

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
        <section className="closer" aria-labelledby="closer-title">
          <RecipeView recipe={recipe("closer")} />
        </section>
      </main>
      <footer className="site-footer">
        <p>WithAvi. A private project, shown in public.</p>
        <p className="footer-links">
          <a href="/evolution">Evolution</a>
          <span aria-hidden="true"> · </span>
          <a href="/lab">Lab</a>
        </p>
      </footer>
    </>
  );
}
