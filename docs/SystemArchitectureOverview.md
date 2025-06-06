# System Architecture Overview: Sales Insights Agent

## 1. Components Diagram

```mermaid
classDef infra fill:#eaf;
graph TD
    Q[Message Queue / Job Broker]:::infra;
    A[User via assistant-ui.com Frontend] -- HTTPS --> B(Backend Application Server);
    B -- OAuth 2.0 / MCP --> C(Gmail API);
    B -- Publishes Jobs --> Q
    Q -- Triggers --> D(Google Gemini API);
    B -- SQL / REST --> E(Supabase Database);
    F[assistant-ui.com Library] --> A;

    subgraph "Browser (Client-Side)"
        A
        F
    end

    subgraph "Cloud Infrastructure"
        B
        C
        D
        E
    end
```

## 2. Component Descriptions

* **User (via `assistant-ui.com` Frontend):**
    * Interacts with the system through a web interface built using the `assistant-ui.com` library.
    * Initiates requests, views chat history, receives structured data displays, and interacts with "Tool UIs" and "Quick Action" buttons.
* **`assistant-ui.com` Library:**
    * Provides the chat UX components, message rendering, input handling, thread display, and mechanisms for rendering "Tool UIs" and interactive elements.
    * Manages frontend state for dynamic elements like badges on "Quick Action" buttons when integrated into a React application.
* **Backend Application Server (e.g., Node.js, Python/FastAPI):**
    * **Orchestration Hub:** Manages all application logic.
    * **Authentication & Session Management:** Handles user authentication (integrates with Supabase Auth).
    * **Gmail Model-Context-Protocol (MCP) Server Implementation:** Acts as the MCP server for Gmail interaction. Fetches emails, parses them, and structures them according to the defined Model.
    * **Gemini API Client:** Formulates requests to Google's Gemini API (REST) using structured prompt templates. Securely manages API keys.
    * **Supabase Client:** Interfaces with Supabase for all CRUD operations (user data, email data, insights, conversation logs).
    * **API Endpoints:** Exposes APIs for the `assistant-ui.com` frontend (e.g., for sending messages, fetching state for dynamic UI elements like badges on "Quick Action" buttons).
    * **Background Processing Engine:** Handles periodic email fetching and initial analysis by Gemini.
* **Gmail API (via MCP):**
    * Accessed securely using OAuth 2.0.
    * The MCP layer on the Backend Application Server acts as the interface, exposing Gmail data and actions as "tools" or structured data for the LLM.
    * Provides raw email data (headers, body, attachments metadata).
* **Google Gemini API (REST):**
    * Performs advanced NLP tasks: email analysis, insight extraction, summarization, lead identification, action item detection.
    * Receives input (MCP-structured email data, raw text, prompt templates) from the Backend Server.
    * Returns structured data (e.g., JSON) to the Backend Server.
* **Supabase Database (Cloud SQL):**
    * **Data Persistence:** Stores all application data:
        * User accounts and credentials (leveraging Supabase Auth).
        * OAuth tokens for Gmail access (encrypted).
        * Processed email metadata and content (or references).
        * Extracted insights (leads, actions, summaries, sentiments, etc.).
        * Conversation logs between users and the agent.
        * User feedback and preferences.
        * Configuration for MCP models (if dynamic).
    * **Relational Data Store:** Enables complex queries for insights and reporting.
    * Provides RESTful APIs via PostgREST for data access if needed, alongside direct SQL.

## 3. Core Data & Control Flow (Reactive User Query Example)

1. **User Input:** User types a query (e.g., "Any new leads today?") or clicks a "Quick Action" button (e.g., "View New Leads") in the `assistant-ui.com` interface.
2. **Frontend to Backend:** The frontend sends the query/command to the Backend Application Server.
3. **Backend Logic:**
    * The Backend Server interprets the query/command.
    * It queries Supabase for pre-processed leads associated with the user, filtered for "today" (or relevant criteria).
    * If further LLM analysis is needed on the retrieved leads (e.g., for summarization or re-ranking based on query nuances), it prepares data and calls the Gemini API.
4. **Gemini API (if called):** Processes the data and returns structured results.
5. **Backend Response Prep:** The Backend Server formats the final response (from Supabase data and/or Gemini output), potentially preparing a "Tool Call" for `assistant-ui.com`.
6. **Backend to Frontend:** The Backend Server sends the structured response / tool call back to the `assistant-ui.com` frontend.
7. **UI Rendering:** `assistant-ui.com` renders the response, using specific "Tool UIs" (custom React components) to display lists of leads with properties.

## 4. Core Data & Control Flow (Backend Email Processing - ongoing)

1. **Scheduled/Triggered Fetch:** The Backend Application Server periodically (or via Gmail Push Notifications if implemented in a later phase) fetches new emails for authenticated users via the Gmail API (using its MCP server logic).
2. **MCP Processing:** Emails are processed by the MCP layer: structured data is extracted according to the defined model.
3. **Initial Gemini Analysis:** The backend sends the MCP-structured data and email text to the Gemini API with prompts designed for initial insight extraction (e.g., lead flagging, urgency detection, action item identification, summarization).
4. **Data Storage:** Gemini's structured output (insights) is stored in Supabase, linked to the user and the specific email. `is_new_for_user` flag is set to `true`.
5. **Badge Update Trigger (Indirect):** The storage of new insights in Supabase with `is_new_for_user=true` means that when the frontend polls its dedicated endpoint for new insight counts, these new insights will be included in the count, thereby updating badges on "Quick Action" buttons.

## 5. Key Principles for Cursor

* Strict adherence to the `assistant-ui.com` framework for UI development.
* All Gmail interaction MUST be routed through an MCP layer implemented on the Backend Application Server.
* Gemini API calls MUST be made from the Backend Application Server, not the client. API keys MUST be secured on the backend.
* Supabase is the mandated database. Leverage its features (Auth, PostgREST, SQL, RLS) appropriately.
* The UI is reactive; proactive elements are limited to "Quick Action" button badges indicating new backend-processed data, which the user then chooses to view.


### Scalability & Observability Addendum

* **Horizontal scaling:** Backend & worker pods run stateless; session persisted in Supabase / JWT.  
* **Message queue (`Q`)** enables fan‑out processing of high‑volume email fetch + LLM jobs (e.g., Google Pub/Sub, AWS SQS).  
* **Observability stack:** OpenTelemetry tracing → Grafana/Loki; structured JSON logs with request‑id propagate across services.  
* **SLOs:**  P95 tool‑call latency ≤ 1.5 s; daily email throughput baseline 50k, stress 250k.
