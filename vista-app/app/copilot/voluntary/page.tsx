import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function CoPilotVoluntaryPage() {
  return (
    <div className="space-y-6">
      <Link href="/copilot" className="text-sm text-[var(--accent)] hover:underline">
        ← Employee CoPilot Assistant
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Voluntary Safety Reporting System (VSRS)</h1>
      <Card accent>
        <CardBody>
          <p className="text-slate-600 text-sm mb-4">
            Submit reports about issues that hinder safe or efficient operations
            (Just Culture and Hazard Reporting).
          </p>
          <Link href="/copilot/voluntary/new">
            <Button>Submit Message</Button>
          </Link>
        </CardBody>
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/copilot/voluntary/history">
          <Card className="h-full hover:border-[var(--accent)] transition-colors cursor-pointer">
            <CardBody>
              <span className="font-medium text-slate-800">History</span>
              <p className="text-sm text-slate-600 mt-1">
                Previously submitted messages and official responses.
              </p>
            </CardBody>
          </Card>
        </Link>
      </div>
    </div>
  );
}
