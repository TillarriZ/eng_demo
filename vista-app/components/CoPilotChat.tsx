"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Card, { CardBody } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

type Message = {
  id: string;
  sender: "ai" | "user";
  text: string;
  type?: "report" | "question" | "link";
  reportData?: { strengths: string[]; improvements: string[] };
  questionData?: { question: string; answer: string };
  linkData?: { href: string; label: string };
  timestamp: Date;
};

const B777_REPORT = {
  strengths: [
    "Excellent crew communication (CRM) - clear reports, mutual control",
    "High quality of FO preflight flow and before start procedures",
    "Good work with CDU (legs, engine pages), correct navigation settings",
    "Confidently manage system failures without unnecessary stress",
    "Compliance with checklists and checks before takeoff and landing",
    "Correct operation with TCAS, weather radar, indicators",
  ],
  improvements: [
    "It is recommended to increase manual landing training in difficult weather conditions (B777 IOE requires 2 actual auto landings in the first 100 hours, but manual mode is also important)",
    "Attention to managing workload when rapidly changing scenarios - sometimes lags with attention switching between displays",
    "Reinforcement of ECAM/EICAS procedures for multiple failures - additional simulator session recommended",
    "Improve brevity and structure of radio communications in busy spaces",
    "Consolidation: 100 hours of line flights within 120 days after completion of training - it is important not to stretch the deadline",
  ],
};

const DAILY_QUESTION = {
  question: "What is the minimum mask oxygen level that must be checked during a co-pilot's preflight flow on a B777?",
  answer: "100%. Oxygen tested to 100 percent as part of FO's Preflight Flow. This is standard procedure before departure.",
};

function ReportModal({
  data,
  onClose,
}: {
  data: { strengths: string[]; improvements: string[] };
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">
            Report by results gym checks B777 (second pilot)
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close ×
          </Button>
        </div>
        <div className="p-6 overflow-y-auto sidebar-scroll flex-1 space-y-6">
          <section>
            <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Strong sides
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {data.strengths.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-slate-400">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Moments, on which important reverse attention
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {data.improvements.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-slate-400">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function CoPilotChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<"init" | "wiki_waiting" | "waiting_yes" | "report_sent" | "waiting_mode" | "quiz_sent">("init");
  const [reportOpen, setReportOpen] = useState(false);
  const [revealedQuestions, setRevealedQuestions] = useState<Set<string>>(new Set());
  const [reportDataForModal, setReportDataForModal] = useState(B777_REPORT);
  const searchParams = useSearchParams();
  const fromWikiHints = searchParams.get("from") === "wiki-hints";
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    if (step !== "init" || messages.length > 0) return;
    if (fromWikiHints) {
      //Transition from Wiki: after 1 second we show the “yes/no” scenario
      const t = setTimeout(() => {
        setMessages((m) => {
          if (m.length > 0) return m;
          return [
            {
              id: "wiki-1",
              sender: "ai" as const,
              text: "Do you need help with a situation? found in the documentation? Answer: yes/no",
              timestamp: new Date(),
            },
          ];
        });
        setStep("wiki_waiting");
      }, 1000);
      return () => clearTimeout(t);
    }
    //Direct entry into Employee CoPilot: message about the simulator in 2 seconds
    const t = setTimeout(() => {
      setMessages((m) => {
        if (m.length > 0) return m;
        return [
          {
            id: "1",
            sender: "ai" as const,
            text: "Last week you successfully completed the simulator. Congratulations! Information about the results appeared in the system. I can analyze for you and make a report on your strengths and points that you would like to improve. Do?",
            timestamp: new Date(),
          },
        ];
      });
      setStep("waiting_yes");
    }, 2000);
    return () => clearTimeout(t);
  }, [step, messages.length, fromWikiHints]);

  useEffect(() => scrollToBottom(), [messages]);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    if (step === "wiki_waiting") {
      if (/^yes\.?\s*$/i.test(trimmed)) {
        const linkMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: "Go to Information Search",
          type: "link",
          linkData: { href: "/copilot/search", label: "Search for information" },
          timestamp: new Date(),
        };
        setTimeout(() => setMessages((m) => [...m, linkMsg]), 500);
        setStep("init");
      } else if (/^No\.?\s*$/i.test(trimmed)) {
        const simulatorMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: "Then I recommend taking a training course on procedures and scenarios - this will help you consolidate your skills and prepare for non-standard situations. The results of the simulator will then appear here, and I can prepare a personal analysis for you.",
          timestamp: new Date(),
        };
        setTimeout(() => setMessages((m) => [...m, simulatorMsg]), 500);
        setStep("init");
      } else {
        const aiReply: Message = {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: "Please answer “yes” or “no”: do you need help with the situation or search in the documentation?",
          timestamp: new Date(),
        };
        setTimeout(() => setMessages((m) => [...m, aiReply]), 400);
      }
      return;
    }

    if (step === "waiting_yes" && /^yes\.?\s*$/i.test(trimmed)) {
      const reportMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: "📋 B777 simulator test report - click to open",
        type: "report",
        reportData: B777_REPORT,
        timestamp: new Date(),
      };
      setTimeout(() => {
        setMessages((m) => [...m, reportMsg]);
        setStep("report_sent");
      }, 600);
      return;
    }

    if (step === "waiting_mode" && /every day|daily|daily/i.test(trimmed)) {
      const quizMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: "Accepted. First question today.",
        type: "question",
        questionData: DAILY_QUESTION,
        timestamp: new Date(),
      };
      setTimeout(() => {
        setMessages((m) => [...m, quizMsg]);
        setStep("quiz_sent");
      }, 500);
      return;
    }

    if (step === "waiting_yes") {
      const aiReply: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: "Write \"Yes\" if you want to receive the report.",
        timestamp: new Date(),
      };
      setTimeout(() => setMessages((m) => [...m, aiReply]), 400);
    }

    if (step === "waiting_mode") {
      const aiReply: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: "I can send you one question per day. Write “every day” to receive daily questions.",
        timestamp: new Date(),
      };
      setTimeout(() => setMessages((m) => [...m, aiReply]), 400);
    }
  };

  const onReportClosed = () => {
    setReportOpen(false);
    if (step === "report_sent") {
      const followUp: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: "I can prepare a short test of questions and answers and send one question per day. Or write in what mode you want to receive.",
        timestamp: new Date(),
      };
      setMessages((m) => [...m, followUp]);
      setStep("waiting_mode");
    }
  };

  const openReport = (data: { strengths: string[]; improvements: string[] }) => {
    setReportOpen(true);
    setReportDataForModal(data);
  };

  return (
    <>
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-800">Fast chat with AI</h2>
        <Card>
          <CardBody className="p-0">
            <div className="h-[360px] overflow-y-auto p-4 space-y-4 sidebar-scroll">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 ${
                      msg.sender === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {msg.type === "link" && msg.linkData ? (
                      <p className="text-sm whitespace-pre-wrap">
                        {msg.text}{" "}
                        <Link
                          href={msg.linkData.href}
                          className="text-[var(--accent)] font-medium underline hover:no-underline"
                        >
                          {msg.linkData.label}
                        </Link>
                      </p>
                    ) : msg.type === "report" && msg.reportData ? (
                      <button
                        onClick={() => openReport(msg.reportData!)}
                        className="text-left underline decoration-dotted hover:decoration-solid"
                      >
                        {msg.text}
                      </button>
                    ) : msg.type === "question" && msg.questionData ? (
                      <div className="space-y-2">
                        <p className="font-medium">{msg.text}</p>
                        <div className="rounded-lg border border-slate-200 bg-white p-3 text-slate-700 text-sm">
                          <p className="font-medium text-slate-800 mb-1">Question:</p>
                          <p>{msg.questionData.question}</p>
                          <button
                            onClick={() =>
                              setRevealedQuestions((s) => new Set(s).add(msg.id))
                            }
                            className="mt-2 text-[var(--accent)] hover:underline text-xs font-medium"
                          >
                            {revealedQuestions.has(msg.id)
                              ? "Correct answer:"
                              : "Show answer"}
                          </button>
                          {revealedQuestions.has(msg.id) && (
                            <p className="mt-1 text-slate-600">
                              {msg.questionData.answer}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="border-t border-slate-200 p-3 flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                placeholder="Write a message..."
                className="flex-1"
              />
              <Button onClick={sendMessage} disabled={!input.trim()}>
                Send
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      {reportOpen && (
        <ReportModal
          data={reportDataForModal}
          onClose={onReportClosed}
        />
      )}
    </>
  );
}
