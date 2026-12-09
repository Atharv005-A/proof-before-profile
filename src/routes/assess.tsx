import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteHeader } from "@/components/skillproof/brand";

export const Route = createFileRoute("/assess")({
  head: () => ({
    meta: [
      { title: "Skill test — SkillProof" },
      { name: "description", content: "Skill test for SkillProof. This page is not built yet." },
      { property: "og:title", content: "Skill test — SkillProof" },
      { property: "og:description", content: "Skill test for SkillProof. This page is not built yet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Pending,
});

// Placeholder: the real page is still to be built (see roadmap.md).
function Pending() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-semibold">Skill test</h1>
        <p className="mt-3 text-muted-foreground">This page is not built yet.</p>
        <Link to="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
          Back to home
        </Link>
      </main>
    </div>
  );
}
