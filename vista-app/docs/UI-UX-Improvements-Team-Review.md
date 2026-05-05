# UI/UX: team report and suggestions for improvements

**Date:** 02/13/2025
**Attendees:** CPO, CTO, CMO, Risk Manager
**Object:** Vista AI-Human Factor web panel

---

## 1. CPO (Chief Product Officer) - product and user experience

### Which is already good
- Clear structure: header + sidebar + content; quick navigation through modules.
- A single green theme (--header, --accent) creates product recognition.
- The main page immediately offers a choice of task (RCA, calculator, CoPilot, etc.).

### Suggestions for improvement

| No. | Problem | Solution |
|---|----------|--------|
| 1 | **Duplicate navigation** - the same sections in the header and sidebar with different names (for example, “HF Analysis” vs “Home”, “RCA” vs “Root Cause Analysis”). | Unify names and roles: header - quick entry points (short labels), sidebar - full names + "Modules" / "Management" grouping. Add a tooltip when hovering in the header. |
| 2 | **Home Page** - Modules are listed with cards, but there is no obvious "next step" for a new user. | Add onboarding: “We recommend starting with...” (for example, RCA or HF Calculator), a short checklist “First steps” (downloading data, setting up scenarios). |
| 3 | **Blank/Minimal Pages** (Communication, Wiki) - just a title and one paragraph. | Either add a content skeleton (sections, placeholders), or an explicit CTA: “Coming soon: integrations”, “Knowledge base in development” + feedback form. |
| 4 | **No loading indication and feedback** - “Start analysis”, “Send message” buttons without a state. | Enter states: loading (spinner/disabled), success/error (toast or inline). A single pattern for all forms. |
| 5 | **Accessibility and mobility** - a header with 8 points on small screens goes into overflow. | On mobile: burger menu instead of a full list; The sidebar is collapsed by default or opens on top of the content. Check the contrast and size of the clickable areas (minimum 44px). |

**CPO Priority:** 1, 2, 4 - quick wins for product retention and clarity.

---

## 2. CTO (Chief Technology Officer) - UI technology and scalability

### Which is already good
- Unified CSS variables (--accent, --header, --border, --risk-*), Next.js App Router, Tailwind.
- Header and AppShell components removed, reusable grid (grid, max-w-[1600px]).

### Suggestions for improvement

| No. | Problem | Solution |
|---|----------|--------|
| 1 | **Data is hardcoded** - incidents, stream, early warnings in the form of constants in components. | Place it in the API layer (API routes / services), load it via fetch/SWR/React Query. Pages receive data by id/filters; preparation for real backends and caching. |
| 2 | **There is no single design language for the components** - buttons, inputs, cards are specified ad hoc (different indents, roundings). | Enter primitives: `<Button variant="primary|secondary|ghost">`, `<Card>`, `<Input>`, `<Badge>`. One source of truth in `components/ui/` + Tailwind classes from design tokens. |
| 3 | **Tables without virtualization** - when data grows (RCA, anomaly flow), the rendering of all rows may slow down. | For long lists: virtualization (for example, TanStack Virtual) or pagination on the backend. Filters and sorting in table headers. |
| 4 | **No single UI error handler** - API/network errors are not displayed centrally. | Error boundary at the layout or section level; global or sectional toast/notification for request errors. Logging on the client (optional) for debugging. |
| 5 | **Sidebar: state only in React state** - on reload, the sidebar is always expanded. | Store preference (collapsed/expanded) in localStorage and initialize from it; if necessary, in the user settings on the backend. |

**CTO priority:** 1, 2 - scaling basis; 3 - as large amounts of data become available.

---

## 3. CMO (Chief Marketing Officer) - brand and perception

### Which is already good
- The name “Vista AI-HF” and the green palette give associations with control, safety, growth.
- The description in the metadata and on the main page clearly positions the product (Human Factor risks, preventing consequences).

### Suggestions for improvement

| No. | Problem | Solution |
|---|----------|--------|
| 1 | **Visual uniformity** - a lot of gray (slate) and white; green is mainly in the header and buttons. | Strengthen the brand: accent blocks on the main page (for example, “Key metrics” with green numbers), section subheadings with a thin left border --accent, one recognizable graphic element (illustration/icon) on the landing page. |
| 2 | **There is no explicit value statement on the first screen** - the user sees “Welcome” and a grid of modules. | Add one short line above the greeting: “We reduce the risks of the human factor and the costs of incidents” (or according to the approved message). Subheading with figures/facts if available (for example, “Analysis of N+ incidents”). |
| 3 | **General icons (gear, user)** - do not distinguish the product from standard admin panels. | Replace the logo/icon in the header with a unique Vista symbol (graph, shield, eye - depending on positioning). A single set of icons for modules (RCA, CoPilot, Calculator, etc.) in navigation. |
| 4 | **User in header** - “Tillarriz” without context. | Either remove it until real authorization appears, or make a drop-down menu: profile, settings, exit. This makes the interface look more “product-like” and less like a demo. |
| 5 | **No social proof or trust** - for external presentations or sales. | In the footer or on a separate page: logos of partners/clients, short cases, a link to documentation or a demo video. On the inner panel - optional. |

**CMO priority:** 1, 2, 3 - strengthening the brand with minimal changes to the structure.

---

## 4. Risk manager - clarity of risks and actions

### Which is already good
- Risk colors are set (--risk-red, --risk-orange); in the anomaly stream, “Normal” vs “Error/Conflict” are visually distinguished.
- RCA has an “Important” block with data tips for cause-and-effect analysis.
- Early Warning is displayed as a separate block on the anomalies page.

### Suggestions for improvement

| No. | Problem | Solution |
|---|----------|--------|
| 1 | **No summary of risks at the top level** - the manager does not see the “big picture” without going into the modules. | Dashboard on the main page or a separate “Risk Panel”: counters (open incidents, active warnings, trend for the period), links to RCA/anomalies/calculator. Color indication (green/yellow/red) by thresholds. |
| 2 | **Risk is not ranked in the tables** - there is no explicit severity/priority in the RCA and anomaly flow. | Add columns “Criticality” / “Risk Level” with badges (high/medium/low) and colors (risk-red / risk-orange / neutral). Sorting and filtering by criticality. |
| 3 | **Early Warning list only** - no prioritization and connection with actions. | Design it as a list with level (high/medium/low), date, “Go to incident” or “Open RCA” link. Optional: “Accept for work” button and status. |
| 4 | **There is no obvious “what to do next” after analysis** - after viewing the incident or report. | In incident cards and in the RCA sidebar: CTA “Assign Responsible”, “Add Corrective Actions”, “Link to Scenario in Digital Twin”. Bridging the gap between analysis and action. |
| 5 | **Documentation and audit** - who entered the data and when, report versions. | In the future: attribution (author, date) for key entities; history of changes for critical fields. In the UI - the signature “Updated: date” and the “History” link where appropriate. |

**Priority of the risk manager:** 1, 2, 3 - quick orientation on risks and priorities; 4 - to close the “analysis → action” cycle.

---

## Summary table of priorities

| Priority | Action | Focus Owner |
|-----------|----------|------------------|
| P0 | Unify navigation (titles, header/sidebar roles) | CPO |
| P0 | Unified UI components (Button, Card, Input, loading/error states) | CTO |
| P1 | Dashboard/risk summary on home page or separate page | Risk Manager |
| P1 | Strengthening the value proposition and brand on the first screen | CMO |
| P1 | Connecting data via API, avoiding hardcoded arrays | CTO |
| P2 | Ranking of risks (criticality, filters) in tables | Risk Manager |
| P2 | Onboarding and “first steps” on the main page | CPO |
| P2 | Filling Communication/Wiki Pages with Skeleton and CTA | CPO |
| P3 | Mobile menu, accessibility, saving sidebar state | CPO/CTO |
| P3 | Unique logo and module icon set | CMO |

---

## Recommended implementation order

1. **Phase 1 (1–2 sprints):** unified UI components + button/form states; unification of navigation; risk dashboard on the main page.
2. **Phase 2:** RCA/Anomaly/Calculator Data API; criticality columns and filters; value proposition and visual accents on the main page.
3. **Phase 3:** onboarding, filling out Communications/Wiki, mobile menu, logo and accessibility polish.

The document can be used as a backlog for tickets in Jira/Linear or as an agenda for discussion with the team.
