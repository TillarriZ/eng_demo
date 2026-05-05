import Card, { CardBody } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">O us</h1>
      <Card>
        <CardBody>
          <p className="text-slate-600">
            Vista AI-Human Factor — platform for analysis And management risks human factors.
            Revealing reasons incidents, support acceptance solutions, simulation scenarios.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
