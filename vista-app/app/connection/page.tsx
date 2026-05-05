import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function ConnectionPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Connection</h1>
      <p className="text-slate-600">
        Integrations, communications between services, channels alerts.
      </p>

      <Card accent>
        <CardBody>
          <h2 className="font-semibold text-slate-800 mb-2">Soon Here</h2>
          <p className="text-sm text-slate-600 mb-4">
            Section «Connection» V development: integration with RMS/ERP, channels alerts (email, messengers),
            setting communications between services.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="sm">Notify o launch</Button>
            <Link href="/wiki">
              <Button variant="secondary" size="sm">Go to V Wiki</Button>
            </Link>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800 mb-2">Integrations</h3>
            <p className="text-sm text-slate-500">Connection external system And API — V plans.</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-semibold text-slate-800 mb-2">Alerts</h3>
            <p className="text-sm text-slate-500">Setup channels And rules notifications — V plans.</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
