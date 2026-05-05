import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function WikiPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Vicki</h1>
      <p className="text-slate-600">
        Base knowledge, instructions, rules, technologies operations.
      </p>

      <Card accent>
        <CardBody>
          <h2 className="font-semibold text-slate-800 mb-2">Base knowledge V development</h2>
          <p className="text-sm text-slate-600 mb-4">
            Here will instructions, regulations, technologies operations And search by documentation.
            Connection with modules RCA And CoPilot for contextual hints.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="sm">Offer section</Button>
            <Link href="/copilot?from=wiki-hints">
              <Button variant="secondary" size="sm">Contextual tips V CoPilot</Button>
            </Link>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800 mb-2">Instructions</h3>
            <p className="text-sm text-slate-500">Step by step instructions by processes.</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800 mb-2">Rules And regulations</h3>
            <p className="text-sm text-slate-500">Domestic rules And standard.</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800 mb-2">Technologies operations</h3>
            <p className="text-sm text-slate-500">Description technologies And procedures.</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
