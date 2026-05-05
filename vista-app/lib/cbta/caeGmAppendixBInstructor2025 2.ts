/**
 * Appendix B — Instructor/Evaluator Competencies from:
 * IATA, "Competency Assessment and Evaluation for Pilots, Instructors/Evaluators — Guidance Material", 4th edition (© 2025),
 * Appendix B — printed pages 32–33 (PDF indices 34–35).
 *
 * Observable behaviours are prefixed IOB in the GM; numbering follows the document.
 */

export type InstructorGmOb = { id: string; text: string };

export type InstructorGmBlock = {
  /** When set, shown as a single paragraph instead of description + OB list (e.g. PC). */
  inlineBody?: string;
  description: string;
  observableBehaviors: InstructorGmOb[];
};

export const CAE_GM_2025_APPENDIX_B_SOURCE =
  "IATA — Competency Assessment and Evaluation for Pilots, Instructors/Evaluators (Guidance Material, 4th ed., 2025), Appendix B (print pages 32–33).";

export const CAE_GM_2025_APPENDIX_B_BY_CODE: Record<string, InstructorGmBlock> = {
  PC: {
    description: "",
    observableBehaviors: [],
    inlineBody: "Refer to observable behaviors in the Pilot Competencies template.",
  },
  MLE: {
    description:
      "Ensures that the instruction, assessment and evaluation are conducted in a suitable and safe environment.",
    observableBehaviors: [
      { id: "IOB 2.1", text: "Applies TEM in the context of instruction/evaluation" },
      { id: "IOB 2.2", text: "Briefs on safety procedures for situations that are likely to develop during instruction/evaluation" },
      {
        id: "IOB 2.3",
        text: "Intervenes appropriately, at the correct time and level (e.g., progresses from verbal assistance to taking over control)",
      },
      { id: "IOB 2.4", text: "Resumes instruction/evaluation as practicable after any intervention" },
      { id: "IOB 2.5", text: "Plans and prepares training media, equipment and resources" },
      { id: "IOB 2.6", text: "Briefs on training devices or aircraft limitations that may influence training, when applicable" },
      {
        id: "IOB 2.7",
        text: "Creates and manages conditions (e.g., airspace, ATC, weather, time, etc.) to be suitable for the training objectives",
      },
      { id: "IOB 2.8", text: "Adapts to changes in the environment whilst minimizing training disruptions" },
      { id: "IOB 2.9", text: "Manages time, training media and equipment to ensure that training objectives are met" },
    ],
  },
  INS: {
    description: "Conducts training to develop the trainee's competencies.",
    observableBehaviors: [
      { id: "IOB 3.1", text: "References approved sources (operations, technical, and training manuals, standards and regulations)" },
      { id: "IOB 3.2", text: "States clearly the objectives and clarifies roles for the training" },
      { id: "IOB 3.3", text: "Follows the approved training program" },
      {
        id: "IOB 3.4",
        text: "Applies instructional methods as appropriate (e.g., explanation, demonstration, facilitation, discover with assistance, discover without assistance)",
      },
      { id: "IOB 3.5", text: "Sustains operational relevance and realism" },
      { id: "IOB 3.6", text: "Adapts the amount of instructor inputs to ensure that the training objectives are met" },
      { id: "IOB 3.7", text: "Adapts to situations that might disrupt a planned sequence of events" },
      { id: "IOB 3.8", text: "Continuously assesses trainee's competencies" },
      { id: "IOB 3.9", text: "Encourages the trainee to self-assess" },
      { id: "IOB 3.10", text: "Allows trainee to self-correct in a timely manner" },
      { id: "IOB 3.11", text: "Applies trainee-centered feedback techniques (e.g., facilitation, etc.)" },
      { id: "IOB 3.12", text: "Provides positive reinforcement" },
    ],
  },
  ITT: {
    description:
      "Supports the trainees' learning and development and demonstrates exemplary behavior (role model).",
    observableBehaviors: [
      { id: "IOB 4.1", text: "Shows respect for the trainees (e.g., for culture, language, experience)" },
      {
        id: "IOB 4.2",
        text: "Shows patience and empathy (e.g., by actively listening, reading non-verbal messages and encouraging dialogue)",
      },
      { id: "IOB 4.3", text: "Manages trainees' barriers to learning" },
      { id: "IOB 4.4", text: "Encourages engagement and mutual support" },
      { id: "IOB 4.5", text: "Coaches the trainees" },
      { id: "IOB 4.6", text: "Supports the goal and training policies of the operator/ATO and Authority" },
      { id: "IOB 4.7", text: "Shows integrity (e.g., honesty and professional principles)" },
      {
        id: "IOB 4.8",
        text: "Demonstrates acceptable personal conduct, acceptable social practices, content expertise, a model for professional and interpersonal behavior",
      },
      { id: "IOB 4.9", text: "Actively seeks and accepts feedback to improve own performance" },
    ],
  },
  AAE: {
    description:
      "Assesses the competencies of the trainee and contributes to continuous training system improvement.",
    observableBehaviors: [
      { id: "IOB 5.1", text: "Complies with Operator/ATOs and Authority requirements" },
      { id: "IOB 5.2", text: "Ensures that the trainee understands the assessment process" },
      { id: "IOB 5.3", text: "Applies the competency standards and conditions" },
      { id: "IOB 5.4", text: "Assesses trainee's competencies" },
      { id: "IOB 5.5", text: "Performs grading" },
      { id: "IOB 5.6", text: "Provides recommendations based on the outcome of the assessment" },
      { id: "IOB 5.7", text: "Makes decisions based on the outcome of the summative assessment" },
      { id: "IOB 5.8", text: "Provides clear feedback to the trainee" },
      {
        id: "IOB 5.9",
        text: "Reports strengths and weaknesses of the training system (e.g., training environment, curriculum, assessment/evaluation) including feedback from trainees",
      },
      { id: "IOB 5.10", text: "Suggests improvements for the training system" },
      { id: "IOB 5.11", text: "Produces reports using appropriate forms and media" },
    ],
  },
};
