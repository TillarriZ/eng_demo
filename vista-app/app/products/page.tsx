import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";

const modules = [
  { href: "/rca", title: "RCA (Root Cause Analysis)" },
  { href: "/copilot", title: "CoPilot (assistant) employee" },
  { href: "/calculator", title: "Human Factor Calculator" },
  { href: "/anomalies", title: "Real-time anomaly detector" },
  { href: "/digital-twin", title: "Digital twin and strategy simulator" },
];

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Solutions</h1>
      <p className="text-slate-600">Modules platforms Vista AI-Human Factor.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((m) => (
          <Link key={m.href} href={m.href}>
            <Card className="h-full hover:border-[var(--accent)] transition-colors">
              <CardBody>
                <span className="font-medium text-slate-800">{m.title}</span>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
