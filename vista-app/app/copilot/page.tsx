import { Suspense } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import CoPilotChat from "@/components/CoPilotChat";

const sections = [
  { href: "/copilot/profile", title: "Profile", description: "Personal data, professional reliability trajectory, and growth opportunities" },
  { href: "/copilot/search", title: "Search for Information", description: "Rules, procedures, and operating guidance" },
  { href: "/copilot/voluntary", title: "Voluntary Safety Reporting System (VSRS)", description: "Just Culture & Hazard Reporting" },
  { href: "/copilot/trends", title: "Company Trends", description: "Reliability analytics by teams and groups" },
  { href: "/copilot/cbta", title: "CBTA", description: "Competency-Based Training & Assessment workspaces by role" },
];

export default function CoPilotPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Employee CoPilot Assistant</h1>
      <p className="text-slate-600 text-sm">
        Select a section to continue.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map((s) => (
          <Link key={s.href} href={s.href}>
            <Card className="h-full hover:border-[var(--accent)] transition-colors">
              <CardBody>
                <h2 className="font-semibold text-slate-800 mb-2">{s.title}</h2>
                <p className="text-sm text-slate-600">{s.description}</p>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
      <Suspense fallback={<div className="min-h-[200px] rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />}>
        <CoPilotChat />
      </Suspense>
    </div>
  );
}
