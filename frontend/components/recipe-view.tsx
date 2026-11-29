import type { Recipe } from "@withavi/shared";
import { AviCharacter } from "./avi-character";

const field: Record<Recipe["field"], string> = {
  paper: "var(--avi-color-paper)",
  "paper-raised": "var(--avi-color-paper-raised)",
  "paper-sunken": "var(--avi-color-paper-sunken)",
  lens: "var(--avi-color-lens)",
  "coral-tint": "var(--avi-color-coral-tint)",
  "teal-tint": "var(--avi-color-teal-tint)",
  "brown-tint": "var(--avi-color-brown-tint)",
};

const beatNumber: Partial<Record<Recipe["slot"], string>> = {
  "beat-collect": "1",
  "beat-analyze": "2",
  "beat-trade": "3",
  "beat-watch": "4",
};

export function RecipeView({ recipe, isolated = false }: { recipe: Recipe; isolated?: boolean }) {
  const hero = recipe.slot === "hero";
  const pose = (
    <div className="avi-slot">
      <AviCharacter recipe={recipe} hero={hero} />
    </div>
  );
  const copy = (
    <div>
      {beatNumber[recipe.slot] ? <p className="beat-index">{beatNumber[recipe.slot]}</p> : null}
      {hero ? (
        <h1 id="hero-title" className={recipe.sticker ? "sticker" : undefined}>{recipe.headline}</h1>
      ) : (
        <h2>{recipe.headline}</h2>
      )}
      <p className="measure">{recipe.body}</p>
      {recipe.chip ? (
        <p className="chip"><b>{recipe.chip.value}</b><span>{recipe.chip.label}</span></p>
      ) : null}
      {recipe.control ? (
        <p>
          <a className={recipe.control.fill === "teal" ? "control teal" : "control"} href="#collect">
            {recipe.control.label}
          </a>
        </p>
      ) : null}
      {recipe.inkInset ? (
        <div className="ink-inset">
          <p>Phantom. One ticket, then back to the record.</p>
        </div>
      ) : null}
    </div>
  );
  const className = `story-grid ${recipe.layout}`;
  if (hero) {
    return (
      <section className={`hero ${recipe.layout}`} aria-labelledby="hero-title">
        {pose}
        <div>{copy}</div>
      </section>
    );
  }
  if (recipe.slot === "closer" || isolated) {
    return (
      <section className={className} style={{ background: field[recipe.field] }}>
        {pose}
        {copy}
      </section>
    );
  }
  const id = recipe.slot.replace("beat-", "");
  return (
    <article id={id} className="story" style={{ background: field[recipe.field] }}>
      <div className={className}>
        {pose}
        {copy}
      </div>
    </article>
  );
}
