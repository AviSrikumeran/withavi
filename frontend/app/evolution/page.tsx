import { defaultRecipes, tokens, treeNodes } from "@withavi/shared";
import { Nav } from "@/components/nav";
import { withBase } from "@/lib/base-path";
import { loadState } from "@/lib/archive";

const fill: Record<string, string> = Object.fromEntries(
  Object.entries(tokens.colors).map(([name, value]) => [name, value.hex]),
);

export default async function EvolutionPage() {
  const { state } = await loadState();
  const nodes = treeNodes(state, defaultRecipes);
  const width = 760;
  const height = 168 * 6 + 80;
  return (
    <>
      <Nav />
      <main className="evolution">
        <h1>How the page changes</h1>
        <p className="measure">
          The trunk sits in the middle. Each round branches off it. A promoted node is the one the site is using.
        </p>
        {nodes.every((node) => node.generation === 0) ? (
          <p>No variants yet. The trunk is the page you just left.</p>
        ) : null}
        <svg className="tree-svg" viewBox={`-280 0 ${width} ${height}`} role="img" aria-label="Variant tree">
          {nodes.filter((node) => node.parentId).map((node) => {
            const parent = nodes.find((item) => item.id === node.parentId);
            if (!parent) return null;
            return (
              <line
                key={`${node.id}-edge`}
                x1={parent.x + 380}
                y1={parent.y + 36}
                x2={node.x + 380}
                y2={node.y + 36}
                stroke="#382D17"
                strokeWidth="2"
              />
            );
          })}
          {nodes.map((node) => (
            <a key={node.id} href={withBase(`/lab/${node.slot}/${encodeURIComponent(node.id)}/`)}>
              <g transform={`translate(${node.x + 300} ${node.y})`}>
                <rect width="160" height="72" rx="16" fill={fill[node.field] ?? "#FFF6E8"} stroke="#321600" />
                <text x="12" y="28" fill="#1C1400" fontSize="14">{node.slot}</text>
                <text x="12" y="52" fill="#382D17" fontSize="13">
                  {node.ruleScore === null ? "trunk" : node.ruleScore.toFixed(1)}
                  {node.promoted ? " · live" : ""}
                </text>
              </g>
            </a>
          ))}
        </svg>
      </main>
    </>
  );
}
