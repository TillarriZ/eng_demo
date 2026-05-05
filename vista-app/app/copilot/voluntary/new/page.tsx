"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const TOPICS = [
  "Flight safety",
  "Apron conditions / ground handling",
  "Work environment and ergonomics",
  "Documentation and procedures",
  "Aircraft technical condition",
  "Other",
];

export default function VoluntaryNewPage() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sent, setSent] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected?.length) return;
    setFiles((prev) => [...prev, ...Array.from(selected)]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="space-y-6">
        <Link href="/copilot/voluntary" className="text-sm text-[var(--accent)] hover:underline">
          ← Voluntary Safety Reporting System (VSRS)
        </Link>
        <Card accent>
          <CardBody>
            <h2 className="font-semibold text-slate-800 mb-2">Message Submitted</h2>
            <p className="text-slate-600 text-sm mb-4">
              Your message has been received. A response will be provided within the standard timeframe.
            </p>
            <Link href="/copilot/voluntary">
              <Button variant="secondary">Back to Section</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/copilot/voluntary" className="text-sm text-[var(--accent)] hover:underline">
        ← Voluntary Safety Reporting System (VSRS)
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Submit Message</h1>
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the issue or suggestion..."
                rows={5}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Attach file or photo
              </label>
              <label htmlFor="voluntary-file" className="block cursor-pointer">
                <span className="inline-block px-4 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90">Choose File</span>
              </label>
              <input
                id="voluntary-file"
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              {files.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No files selected</p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-[var(--risk-red)] hover:underline shrink-0"
                      >
                        remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Button type="submit">Submit</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
