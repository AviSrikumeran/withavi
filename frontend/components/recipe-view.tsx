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
  "beat-collect": "01",
  "beat-analyze": "02",
  "beat-trade": "03",
  "beat-watch": "04",
};

export function RecipeView({ recipe, isolated = false }: { recipe: Recipe; isolated?: boolean }) {
  const hero = recipe.slot === "hero";
  const pose = (
    <div className="avi-slot">
      <AviCharacter recipe={recipe} hero={hero} />
    </div>
  );
  const copy = (
    <div className={hero ? "hero-copy" : undefined}>
      {hero ? <p className="brand-mark">WithAvi</p> : null}
      {beatNumber[recipe.slot] ? <p className="beat-index">{beatNumber[recipe.slot]}</p> : null}
      {hero ? (
        <h1 id="hero-title" className={recipe.sticker ? "sticker" : undefined}>{recipe.headline}</h1>
      ) : recipe.slot === "closer" ? (
        <h2 id="closer-title">{recipe.headline}</h2>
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
      {recipe.slot === "closer" ? (
        <p className="closer-links">
          <a href="https://x.com/avisrikumeran">Avinash on X</a>
          <span aria-hidden="true"> · </span>
          <a href="https://github.com/AviSrikumeran/withavi">Code on GitHub</a>
        </p>
      ) : null}
    </div>
  );
  const className = `story-grid ${recipe.layout}`;
  if (hero) {
    return (
      <section className={`hero ${recipe.layout}`} aria-labelledby="hero-title">
        {pose}
        {copy}
      </section>
    );
  }
  if (recipe.slot === "closer") {
    return (
      <div className={`closer-grid ${recipe.layout}`}>
        {pose}
        {copy}
      </div>
    );
  }
  if (isolated) {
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
