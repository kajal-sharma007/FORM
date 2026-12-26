import { StudioExperience } from "@/components/StudioExperience";

export default function HomePage() {
  return <StudioExperience studioEmail={process.env.NEXT_PUBLIC_FORM_EMAIL?.trim() || undefined} />;
}
