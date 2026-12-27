# Backend Modules

This document maps the backend responsibilities described in the PRD to the current TypeScript server. These are logical modules inside one backend project, not a plan to split the app into microservices.

## Module map

| Module | Responsibility | Main work | Current or planned location |
| --- | --- | --- | --- |
| API and HTTP | Expose the versioned JSON and SSE endpoints. | Route requests, run request validation, call controllers, return responses, and forward errors. Keep business rules out of this layer. | `src/routes/`, `src/controllers/`, `src/middlewares/`, `src/schemas/`, `src/index.ts` |
| Identity and tenant access | Authenticate staff and customers, then scope access to one organization. | Staff signup/login/logout and roles; staff JWT cookie; signed short-lived widget identity; derive `orgId` from verified identity and enforce it on every data query. | `src/services/auth.service.ts`, `src/controllers/`, `src/routes/`, `src/middlewares/`, `src/models/`, `src/schemas/` |
| Organization and account data | Store each tenant, staff user, customer, and their account data. | Organization and user records; demo customer, subscription, and payment records; tenant-scoped reads. | `src/models/`, `src/services/`, `src/types/`; mock billing API is a later integration boundary |
| Knowledge management | Accept company documents and URLs and track their processing lifecycle. | Validate source and size, create a document record, enqueue work, show processing/ready/failed status, retry, re-index, and delete. Block private/internal URL targets, including after redirects. | API routes/controllers/schemas plus the background worker and document services |
| Ingestion worker | Process uploaded or linked sources outside the request cycle. | Parse PDF, DOCX, TXT, and web pages; clean and split text into heading-aware chunks of about 500-800 tokens with 10-15% overlap; create embeddings; store chunks; update document status and failure reason. | BullMQ/Redis job integration, worker entry point, parsing and ingestion services; worker file placement is still to be decided |
| RAG and knowledge retrieval | Find relevant tenant-owned chunks and provide evidence for answers. | Query Qdrant dense and sparse vectors, always filter by `orgId`, return top evidence with document/page/heading metadata, and support relevance and groundedness checks. | `src/services/rag/` (planned), Qdrant integration, document/chunk types |
| Conversation and chat | Manage widget messages, conversation history, and customer-visible response status. | Verify customer identity, save messages, maintain recent context and `Conversation.summary`, accept chat messages, and stream status/replies with SSE. | Chat routes/controllers, `src/services/`, conversation/message models, widget-facing API |
| Agent orchestration | Coordinate the support workflow and decide what work to do next. | Use LangGraph to verify identity, load memory, classify the request, retrieve evidence, call permitted tools, draft and check a reply, create a ticket when needed, and pause for human approval. | `src/services/agent/` (planned), LangGraph, MongoDB checkpointer, configured Gemini models |
| Customer and subscription tools | Give the agent controlled access to account facts. | Read customer, subscription, and payment data from the session customer ID; never trust an ID produced by chat text or the model. Version 1 tools are read-only. | Agent tool functions and mock billing/account service |
| Drafts, approval, and escalation | Keep a human in control of every version 1 reply. | Store cited drafts; let an agent approve, edit, or reject with a reason; create or update tickets; escalate for missing evidence, failed tools, risky topics, or a request for a person. | Draft/ticket models and services, routes/controllers, agent approval interrupt |
| Tickets | Track cases that need follow-up. | Store category, priority, summary, conversation, status, and assignee; support the lifecycle from open through resolved/closed. | Ticket model, service, controller, routes, and agent ticket tool |
| Observability and evaluation | Make behavior measurable and explainable. | Save one run trace with retrieved chunks, tool calls, escalation reason, token use, latency, and outcome; evaluate retrieval and answer grounding against a fixed question set. | `AgentRun` model, agent services, structured logs, evaluation scripts and fixtures |
| Admin analytics | Show support activity and documentation gaps. | Summarize volume, escalations, approval rate, unanswered questions, and conversation history; provide run trace views. | Analytics/conversation/run services and admin API endpoints; dashboard UI is outside this backend document |
| Configuration and integrations | Centralize connection settings and external-system boundaries. | Read secrets and model names from validated environment config; connect MongoDB, Qdrant, Redis, Gemini, and the mock billing API; redact secrets and sensitive headers from logs. | `src/config/`, integration services, `.env.example` |
| Delivery and operations | Run and ship the API and worker consistently. | Docker Compose, CI checks, deployment configuration, retry/backoff, rate limits, and operational health. | Project scripts and deployment files; not yet implemented |

## Request and job flow

```mermaid
flowchart TD
  Client[Widget or staff client] --> API[API and HTTP layer]
  API --> Services[Feature services]
  Services --> Mongo[MongoDB]
  Services --> Agent[Agent orchestration]
  Agent --> RAG[RAG retrieval]
  RAG --> Qdrant[Qdrant]
  Agent --> Tools[Read-only account tools]
  Agent --> Draft[Draft and ticket services]
  Agent --> Mongo
  Draft --> Review[Human approval]
  Review --> API
  API --> Client

  Admin[Admin uploads a source] --> API
  API --> Queue[BullMQ and Redis]
  Queue --> Worker[Ingestion worker]
  Worker --> Parse[Parse, clean, chunk, embed]
  Parse --> Mongo
  Parse --> Qdrant
```

The API handles quick request/response work. Ingestion runs in a worker so uploads do not wait for parsing and embeddings. The PRD recommends one Node API and one worker; the modules above can stay in this project without becoming separate microservices.

## Project phases from the PRD

1. **MVP:** staff authentication and tenants, document ingestion, retrieval with citations, chat, and conversation memory.
2. **Agent workflow:** customer/subscription tools, classification, tickets, human approval, and escalation.
3. **Operations:** dashboard, run trace viewer, evaluation suite, and deployment.
4. **Integrations:** Slack, Gmail, CRM, and order history.
5. **Optional SaaS:** self-service signup, billing, and usage limits.

Voice support, automatic refunds or plan changes, custom model training, mobile apps, and tenant self-service billing are outside version 1. Keep the first pass focused on the grounded support loop and invented TaskFlow data.

## Current code versus planned modules

The codebase currently has the API skeleton, environment configuration, MongoDB connection, auth models and endpoints, and shared error/request-validation middleware. The authenticated-user lookup queries by both user ID and organization ID. Automated tests are deferred for now; each tenant data endpoint will need a cross-tenant access test when testing is added. The next product work is knowledge management and its background ingestion flow. RAG, chat, agent orchestration, tools, approval, analytics, and evaluation remain planned modules.

Folder responsibilities stay aligned with `backend-AGENT.md`: controllers handle HTTP input/output, services own business rules and database operations, models define Mongoose data shapes, schemas define Zod validation, types hold shared TypeScript declarations, and middleware handles cross-cutting request protections. Future `services/rag` and `services/agent` subfolders fit this plan; no additional top-level source folder is required by this document.
