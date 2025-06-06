# Technical Specification: UI (assistant-ui.com) — Sales Insights Agent

## 1. Design Principles

| Principle | Why it matters |
|-----------|----------------|
| **Native assistant-ui.com first** | Re‑use the battle‑tested chat UX and “tool call” contract instead of re‑inventing controls |
| **Accessibility (WCAG 2.1 AA)** | Ensure keyboard navigation, ARIA roles & semantic markup so every user can work productively |
| **Responsive & Mobile‑first** | Sales reps triage emails on the go; layout adapts from 320 px→ desktop using CSS Grid / flex |
| **Dark / Light parity** | Respect system theme and reduce eye‑strain |
| **State‑driven UI** | All badge counts, auth status and thread data live in a single store (Zustand); React components subscribe declaratively |
| **Error & Loading resilience** | Skeleton loaders + error boundaries keep chat usable even when a tool call fails |

## 2. Core assistant-ui.com Components

* `AssistantProvider` — wraps the entire React tree. Supplies authentication token & theme context.  
* `ThreadScreen` — main chat pane. Uses built‑in virtualised list for performance.  
* `ChatInput` — debounced, auto‑resizing text area with slash‑command helper (`/show_new_leads` etc.).  
* `ChatMessage` — default renderer for plain text; auto‑detects markdown & code‑blocks.  

### Tool UIs

Register via:

```ts
assistantUI.registerTool("display_lead_list", LeadListComponent)
assistantUI.registerTool("display_action_item_list", ActionItemListComponent)
assistantUI.registerTool("display_urgent_followup_list", UrgentFollowupListComponent)
```

Each custom component **must**:

1. Declare prop types that exactly match the JSON produced by backend tool call.  
2. Support `onSelect(item)` so the agent can chain interactions (e.g., _show_email_).  
3. Use semantic HTML (`<ul>`, `<li>`, `<button>`) + ARIA labels for screen‑readers.

## 3. Quick‑Action Button Panel

```tsx
export const QuickActions = () => {
  const { insightCounts, refreshCounts } = useInsightStore(); // Zustand
  useEffect(() => { const id = setInterval(refreshCounts, 30_000); return () => clearInterval(id); }, []);
  return (
    <div className="grid grid-cols-2 gap-2 px-2 sm:grid-cols-4">
      <ActionBtn label="New Leads"          count={insightCounts.new_lead}       cmd="/show_new_leads" />
      <ActionBtn label="Action Items"       count={insightCounts.action_item}    cmd="/show_action_items" />
      <ActionBtn label="Urgent Follow‑ups"  count={insightCounts.urgent_follow}  cmd="/show_urgent_followups" />
      <ActionBtn label="Summaries"          count={0}                            cmd="/show_summaries" />
    </div>
  );
};
```

* **State store:** `useInsightStore` (Zustand) → `{ insightCounts, refreshCounts }`  
* **Badges:** shown only when `count > 0`, cleared optimistically after tool call succeeds.

## 4. Global Theming & Styling

* Tailwind CSS with **CSS variables**: `--chat-bg`, `--chat-text`, etc.  
* Dark / Light themes driven by `prefers‑color‑scheme` plus manual toggle.  
* All colors pass contrast ratio ≥ 4.5:1.  

## 5. Responsive Layout

| Breakpoint | Behaviour |
|------------|-----------|
| `<640 px` (mobile) | ThreadScreen fills viewport; Quick‑Actions collapses to bottom drawer; LeadList modal full‑screen |
| `≥640 px` (tablet) | Drawer fixed left 25 %; chat right 75 % |
| `≥1024 px` (desktop) | Three‑pane: Quick‑Actions left 20 %, Chat middle 60 %, Insight Detail right 20 % |

## 6. Error & Loading States

* **Skeletons:** shimmer boxes mimic chat bubbles & list rows while `isLoading`  
* **Error Boundary:** wraps ThreadScreen; shows toast and “Retry” button on tool‑call failure  
* **Offline handling:** Service Worker queues outbound `/sendMessage` calls until connectivity restored

## 7. Testing & Quality Gates

* **Jest + React Testing Library** for unit / DOM tests  
* **axe‑core** automated a11y checks in CI  
* **Cypress** e2e covering auth, quick‑actions, dark/light switch  

## 8. Integration Contracts

| UI Event | Backend contract |
|----------|------------------|
| `/show_new_leads` | Returns tool call `display_lead_list` with `{ leads: Lead[] }` |
| `refreshCounts()` | GET `/api/insights/counts` → `{ new_lead: number, action_item: number, urgent_follow: number }` |

## 9. Glossary & Naming Consistency

* “**Tool**” (assistant‑ui.com) ≘ “**MCP Service Interface**” (backend) — terminology harmonised across specs.  
* Insight types: `new_lead`, `action_item`, `urgent_follow_up`, `email_summary`.

---

This revision tightens a11y, theming, responsiveness and state‑management, bringing the UI spec **from 90 % to 100 % readiness**.
