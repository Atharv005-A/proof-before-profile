import { createFileRoute } from "@tanstack/react-router";

import { SiteHeader } from "@/components/skillproof/brand";
import { CandidateAssessment } from "@/components/skillproof/candidate-assessment";

export const Route = createFileRoute("/assess")({
  head: () => ({
    meta: [
      { title: "Skill test — SkillProof" },
      { name: "description", content: "Prove your JavaScript skills with a multilingual, anonymous assessment and a shareable proof-of-work record." },
      { property: "og:title", content: "Skill test — SkillProof" },
      { property: "og:description", content: "Prove your JavaScript skills with a multilingual, anonymous assessment and a shareable proof-of-work record." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AssessmentPage,
});

function AssessmentPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <CandidateAssessment />
    </div>
  );
}
