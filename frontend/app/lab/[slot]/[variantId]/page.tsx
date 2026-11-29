import { notFound } from "next/navigation";
import { RecipeView } from "@/components/recipe-view";
import { loadState } from "@/lib/archive";

export const dynamic = "force-dynamic";

export default async function VariantPage({
  params,
}: {
  params: Promise<{ slot: string; variantId: string }>;
}) {
  const { variantId } = await params;
  const { state } = await loadState();
  const variant = state.variants.find((item) => item.id === decodeURIComponent(variantId));
  if (!variant) notFound();
  return (
    <main style={{ background: "var(--avi-color-paper)", minHeight: "100vh", padding: "48px 20px" }}>
      <RecipeView recipe={variant.recipe} isolated />
    </main>
  );
}
