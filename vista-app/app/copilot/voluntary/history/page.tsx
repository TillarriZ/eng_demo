"use client";

import { useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "@/components/ui/Card";

type Message = {
  id: string;
  subject: string;
  sentAt: string; // ISO date
  sentTime: string;
  body: string;
  responseAt: string | null;
  responseTime: string | null;
  response: string | null;
};

const MOCK_MESSAGES: Message[] = [
  {
    id: "1",
    subject: "Apron conditions",
    sentAt: "2025-02-10",
    sentTime: "14:32",
    body: "During passenger disembarkation in Zone 12, lighting was insufficient and part of the stairs was in shadow. Please consider adding supplemental lighting.",
    responseAt: "2025-02-11",
    responseTime: "10:15",
    response:
      "Message received. The request has been forwarded to the operations support team. Expected completion is by the end of the month. Thank you for reporting this.",
  },
  {
    id: "2",
    subject: "Other",
    sentAt: "2025-02-05",
    sentTime: "09:18",
    body: "Departure was delayed due to late onboard catering delivery. This is the third occurrence this month on flights to Domodedovo.",
    responseAt: "2025-02-06",
    responseTime: "16:00",
    response:
      "Logged. Ground handling management will review this with the contractor. We will provide follow-up results separately.",
  },
  {
    id: "3",
    subject: "Safety",
    sentAt: "2025-01-28",
    sentTime: "18:45",
    body: "An unsecured item was found in the baggage compartment during preflight inspection. It was secured before departure.",
    responseAt: "2025-01-29",
    responseTime: "11:20",
    response: "Thank you for the prompt report. The incident has been added to the safety record. Securing recommendations were communicated to the shift.",
  },
];

function formatDate(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function VoluntaryHistoryPage() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <Link href="/copilot/voluntary" className="text-sm text-[var(--accent)] hover:underline">
        ← Voluntary Safety Reporting System (VSRS)
      </Link>
      <h1 className="text-xl font-bold text-slate-800">Message History</h1>
      <p className="text-slate-600 text-sm">
        Previously submitted messages and responses.
      </p>
      <div className="space-y-2">
        {MOCK_MESSAGES.map((msg) => {
          const isOpen = openId === msg.id;
          return (
            <Card key={msg.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : msg.id)}
                className="w-full text-left px-6 py-4 flex items-center justify-between gap-2 hover:bg-slate-50/50 transition-colors rounded-t-xl"
              >
                <span className="font-medium text-slate-800">{msg.subject}</span>
                <span className="text-slate-500 text-sm">
                  {formatDate(msg.sentAt)}, {msg.sentTime}
                </span>
                <span className={`shrink-0 text-xs text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                  ▼
                </span>
              </button>
              {isOpen && (
                <CardBody className="pt-0 border-t border-[var(--border)] space-y-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1">Sent</p>
                    <p className="text-slate-600 text-sm">
                      {formatDate(msg.sentAt)} at {msg.sentTime}
                    </p>
                    <p className="text-slate-700 mt-2 whitespace-pre-wrap">{msg.body}</p>
                  </div>
                  {msg.response && (
                    <div className="pl-3 border-l-2 border-[var(--accent)]">
                      <p className="text-xs font-medium text-slate-500 mb-1">Response</p>
                      <p className="text-slate-600 text-sm">
                        {msg.responseAt && msg.responseTime
                          ? `${formatDate(msg.responseAt)} at ${msg.responseTime}`
                          : "—"}
                      </p>
                      <p className="text-slate-700 mt-2 whitespace-pre-wrap">{msg.response}</p>
                    </div>
                  )}
                </CardBody>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
