import Card, { CardBody } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">О нас</h1>
      <Card>
        <CardBody>
          <p className="text-slate-600">
            Vista AI-Human Factor — программа поддержки принятия решений, анализа и управления рисками человеческого фактора.
            Выявление причин инцидентов, поиск отклонений и аномалий в процессах, симуляция сценариев.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
