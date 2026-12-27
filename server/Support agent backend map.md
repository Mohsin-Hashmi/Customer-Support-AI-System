# Support agent backend map

One API and one worker. Select a flow to trace it, or select any module to see what it does and where its code goes.

Follow the arrows. Finish each check before starting the next step.

1. Step 1: Built

   ### API foundation

   Build

   Express app, env validation, errors, MongoDB

   Learn

   Request lifecycle and middleware
2. Move on when: Health check returns 200
3. Step 2: you are here

   ### Auth and tenant isolation

   Build

   Signup, login, roles, orgId on every query

   Learn

   JWT cookies, password hashing, multi-tenancy
4. Move on when: Tenant A cannot read tenant B data
5. Step 3: Planned

   ### Knowledge management

   Build

   Upload files, add URLs, track status

   Learn

   File handling and URL safety
6. Move on when: A source is saved as processing
7. Step 4: Planned

   ### Ingestion worker

   Build

   Queue, parse, chunk, embed, store

   Learn

   BullMQ, chunking, embeddings, Qdrant
8. Move on when: A document reaches ready
9. Step 5: Planned

   ### RAG retrieval

   Build

   Search, citations, test questions

   Learn

   Vector search and evaluation
10. Move on when: Right source in top 5 for 85% of questions
11. Step 6: Planned

    ### Chat and memory

    Build

    Messages, history, streaming

    Learn

    Server-sent events and context
12. Move on when: A follow-up question is understood
13. Step 7: Planned

    ### Agent and account tools

    Build

    LangGraph flow, mock billing lookups

    Learn

    Graphs, tool calling, guardrails
14. Move on when: Premium plan mismatch is detected
15. Step 8: Planned

    ### Approval and tickets

    Build

    Drafts, escalation, ticket states

    Learn

    Human in the loop, pause and resume
16. Move on when: Approval works after a server restart
17. Step 9: Planned

    ### Traces and analytics

    Build

    Run traces, scores, dashboard APIs

    Learn

    Observability for AI apps
18. Move on when: You can explain any reply
19. Step 10: Planned

    ### Deploy

    Build

    Docker, CI, rate limits, hosting

    Learn

    Running it in production
20. Finished when: A live link works

## Entry

## Knowledge path

## Support path

## Insight

## Data and services

## Foundation