import Link from "next/link";

export default function CbtaBackLink() {
  return (
    <Link href="/copilot/cbta" className="text-sm text-[var(--accent)] hover:underline inline-block">
      ← CBTA (Pilots)
    </Link>
  );
}
