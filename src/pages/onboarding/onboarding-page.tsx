import useDocumentTitle from "@/utils/hooks/useDocuments";
import { Link } from "react-router";
import { SectionCard } from "./components/onboarding-ui";

export default function OnboardingPage() {
  useDocumentTitle("Rolla Business - Onboarding");
  const options = [{ to: "/employee-onboarding", title: "Employee onboarding", text: "Add employees, configure compensation, and collect documents." }, { to: "/contractor-onboarding", title: "Contractor onboarding", text: "Set up individual or business contractors and working days." }, { to: "/contractor-onboarding/import", title: "Import contractors in bulk", text: "Upload a CSV and review contractors before importing." }];
  return <div className="mx-auto w-full max-w-5xl space-y-6"><div><h1 className="h5 text-(--color-text-heading)">Onboarding</h1><p className="body-sm mt-2 text-(--color-text-caption)">Choose an onboarding workflow to get started.</p></div><div className="grid gap-5 md:grid-cols-3">{options.map(option => <SectionCard key={option.to} title={option.title} description={option.text} action={<Link to={option.to} className="text-sm font-semibold text-[#3C329D]">Open</Link>}><Link to={option.to} className="body-sm font-semibold text-[#3C329D]">Start workflow →</Link></SectionCard>)}</div></div>;
}
