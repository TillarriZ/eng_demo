/**
 * Appendix A — IATA Pilot Competency Framework from:
 * IATA, "Flight Path Management Recommendations" (White Paper), Appendix A — printed pages 40–42
 * (PDF file pages as extracted: indices 42–44).
 *
 * Observable behaviour numbering (OB 0.x … 8.x) follows the white paper, not the demo matrix codes (KNO-01, etc.).
 */

export type WhitePaperOb = { id: string; text: string };

export type WhitePaperPilotCompetencyBlock = {
  description: string;
  observableBehaviors: WhitePaperOb[];
};

export const WHITE_PAPER_APPENDIX_A_BY_CODE: Record<string, WhitePaperPilotCompetencyBlock> = {
  KNO: {
    description:
      "Demonstrates knowledge and understanding of relevant information, operating instructions, aircraft systems and the operating environment.",
    observableBehaviors: [
      { id: "OB 0.1", text: "Demonstrates practical and applicable knowledge of limitations and systems and their interaction" },
      { id: "OB 0.2", text: "Demonstrates required knowledge of published operating instructions" },
      {
        id: "OB 0.3",
        text: "Demonstrates knowledge of the physical environment, the air traffic environment including routings, weather, airports and the operational infrastructure",
      },
      { id: "OB 0.4", text: "Demonstrates appropriate knowledge of applicable legislation" },
      { id: "OB 0.5", text: "Knows where to source required information" },
      { id: "OB 0.6", text: "Demonstrates a positive interest in acquiring knowledge" },
      { id: "OB 0.7", text: "Is able to apply knowledge effectively" },
    ],
  },
  PRO: {
    description:
      "Identifies and applies appropriate procedures in accordance with published operating instructions and applicable regulations.",
    observableBehaviors: [
      { id: "OB 1.1", text: "Identifies where to find procedures and regulations" },
      { id: "OB 1.2", text: "Applies relevant operating instructions, procedures and techniques in a timely manner" },
      { id: "OB 1.3", text: "Follows SOPs unless a higher degree of safety dictates an appropriate deviation" },
      { id: "OB 1.4", text: "Operates aeroplane systems and associated equipment correctly" },
      { id: "OB 1.5", text: "Monitors aircraft systems status" },
      { id: "OB 1.6", text: "Complies with applicable regulations." },
      { id: "OB 1.7", text: "Applies relevant procedural knowledge" },
    ],
  },
  COM: {
    description: "Communicates through appropriate means in the operational environment, in both normal and non normal situations.",
    observableBehaviors: [
      { id: "OB 2.1", text: "Determines that the recipient is ready and able to receive information" },
      { id: "OB 2.2", text: "Selects appropriately what, when, how and with whom to communicate" },
      { id: "OB 2.3", text: "Conveys messages clearly, accurately and concisely" },
      { id: "OB 2.4", text: "Confirms that the recipient demonstrates understanding of important information" },
      { id: "OB 2.5", text: "Listens actively and demonstrates understanding when receiving information" },
      { id: "OB 2.6", text: "Asks relevant and effective questions" },
      { id: "OB 2.7", text: "Uses appropriate escalation in communication to resolve identified deviations" },
      {
        id: "OB 2.8",
        text: "Uses and interprets non-verbal communication in a manner appropriate to the organizational and social culture",
      },
      { id: "OB 2.9", text: "Adheres to standard radiotelephone phraseology and procedures" },
      { id: "OB 2.10", text: "Accurately reads, interprets, constructs and responds to datalink messages in English" },
    ],
  },
  FPA: {
    description: "Controls the flight path through automation.",
    observableBehaviors: [
      { id: "OB 3.1", text: "Uses appropriate flight management, guidance systems and automation, as installed and applicable to the conditions" },
      { id: "OB 3.2", text: "Monitors and detects deviations from the intended flight path and takes appropriate action" },
      { id: "OB 3.3", text: "Manages the flight path safely to achieve optimum operational performance" },
      { id: "OB 3.4", text: "Maintains the intended flight path during flight using automation while managing other tasks and distractions" },
      { id: "OB 3.5", text: "Selects appropriate level and mode of automation in a timely manner considering phase of flight and workload" },
      { id: "OB 3.6", text: "Effectively monitors automation, including engagement and automatic mode transitions" },
    ],
  },
  FPM: {
    description: "Controls the flight path through manual control.",
    observableBehaviors: [
      { id: "OB 4.1", text: "Controls the aircraft manually with accuracy and smoothness as appropriate to the situation" },
      { id: "OB 4.2", text: "Monitors and detects deviations from the intended flight path and takes appropriate action" },
      {
        id: "OB 4.3",
        text: "Manually controls the aeroplane using the relationship between aeroplane attitude, speed and thrust, and navigation signals or visual information",
      },
      { id: "OB 4.4", text: "Manages the flight path safely to achieve optimum operational performance" },
      { id: "OB 4.5", text: "Maintains the intended flight path during manual flight while managing other tasks and distractions" },
      { id: "OB 4.6", text: "Uses appropriate flight management and guidance systems, as installed and applicable to the conditions" },
      { id: "OB 4.7", text: "Effectively monitors flight guidance systems including engagement and automatic mode transitions" },
    ],
  },
  LTW: {
    description: "Influences others to contribute to a shared purpose. Collaborates to accomplish the goals of the team.",
    observableBehaviors: [
      { id: "OB 5.1", text: "Encourages team participation and open communication" },
      { id: "OB 5.2", text: "Demonstrates initiative and provides direction when required" },
      { id: "OB 5.3", text: "Engages others in planning" },
      { id: "OB 5.4", text: "Considers inputs from others" },
      { id: "OB 5.5", text: "Gives and receives feedback constructively" },
      { id: "OB 5.6", text: "Addresses and resolves conflicts and disagreements in a constructive manner" },
      { id: "OB 5.7", text: "Exercises decisive leadership when required" },
      { id: "OB 5.8", text: "Accepts responsibility for decisions and actions" },
      { id: "OB 5.9", text: "Carries out instructions when directed" },
      { id: "OB 5.10", text: "Applies effective intervention strategies to resolve identified deviations" },
      { id: "OB 5.11", text: "Manages cultural and language challenges, as applicable" },
    ],
  },
  PSD: {
    description: "Identifies precursors, mitigates problems; and makes decisions.",
    observableBehaviors: [
      { id: "OB 6.1", text: "Identifies, assesses and manages threats and errors in a timely manner" },
      { id: "OB 6.2", text: "Seeks accurate and adequate information from appropriate sources" },
      { id: "OB 6.3", text: "Identifies and verifies what and why things have gone wrong, if appropriate" },
      { id: "OB 6.4", text: "Perseveres in working through problems while prioritizing safety" },
      { id: "OB 6.5", text: "Identifies and considers appropriate options" },
      { id: "OB 6.6", text: "Applies appropriate and timely decision-making techniques" },
      { id: "OB 6.7", text: "Monitors, reviews and adapts decisions as required" },
      { id: "OB 6.8", text: "Adapts when faced with situations where no guidance or procedure exists" },
      { id: "OB 6.9", text: "Demonstrates resilience when encountering an unexpected event" },
    ],
  },
  SAW: {
    description: "Perceives, comprehends and manages information and anticipates its effect on the operation.",
    observableBehaviors: [
      { id: "OB 7.1", text: "Monitors and assesses the state of the aeroplane and its systems" },
      { id: "OB 7.2", text: "Monitors and assesses the aeroplane's energy state, and its anticipated flight path." },
      { id: "OB 7.3", text: "Monitors and assesses the general environment as it may affect the operation" },
      { id: "OB 7.4", text: "Validates the accuracy of information and checks for gross errors" },
      { id: "OB 7.5", text: "Maintains awareness of the people involved in or affected by the operation and their capacity to perform as expected" },
      { id: "OB 7.6", text: "Develops effective contingency plans based upon potential risks associated with threats and errors" },
      { id: "OB 7.7", text: "Responds to indications of reduced situation awareness" },
    ],
  },
  WLM: {
    description: "Maintain available workload capacity by prioritizing and distributing tasks using appropriate resources.",
    observableBehaviors: [
      { id: "OB 8.1", text: "Exercises self-control in all situations" },
      { id: "OB 8.2", text: "Plans, prioritizes and schedules appropriate tasks effectively" },
      { id: "OB 8.3", text: "Manages time efficiently when carrying out tasks" },
      { id: "OB 8.4", text: "Offers and gives assistance" },
      { id: "OB 8.5", text: "Delegates tasks" },
      { id: "OB 8.6", text: "Seeks and accepts assistance, when appropriate" },
      { id: "OB 8.7", text: "Monitors, reviews and cross-checks actions conscientiously" },
      { id: "OB 8.8", text: "Verifies that tasks are completed to the expected outcome" },
      { id: "OB 8.9", text: "Manages and recovers from interruptions, distractions, variations and failures effectively while performing tasks" },
    ],
  },
};
