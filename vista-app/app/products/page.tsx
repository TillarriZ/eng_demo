import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";

const modules = [
  { href: "/rca", title: "RCA (Анализ первопричин)" },
  { href: "/copilot", title: "CoPilot (ассистент) сотрудника" },
  { href: "/calculator", title: "Калькулятор ЧФ" },
  { href: "/anomalies", title: "Детектор аномалий в реальном времени" },
  { href: "/digital-twin", title: "Цифровой двойник и стратегический симулятор" },
];

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Решения</h1>
      <p className="text-slate-600">Модули платформы Vista AI-Human Factor.</p>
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
