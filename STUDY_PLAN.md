# AI Engineering Study Plan

Dec 20, 2026 · @Hen Ty

## How to use this plan

This plan takes 30 weeks (about 7 months) at 2 hours a day, 6 days a week. You start with Python. You keep TypeScript and Next.js for the frontends of your projects, and you can use TypeScript again for the MCP server in Week 17.

Why Python first: most AI tools for evals, RAG, agents and fine-tuning are Python-first, and the reference pack assumes Python. Your TypeScript and Java experience will make Python quick to learn. Think of Pydantic as Zod, `async`/`await` as Promises, and FastAPI as a light Spring Boot.

**A normal week**

| Day | What you do |
| --- | --- |
| Day 1 | Read the links for the week. Take short notes. |
| Day 2 | Do small exercises to try the new ideas. |
| Days 3 to 5 | Build the week’s part of the project. |
| Day 6 | Run your evals, do the checkpoint, write a short note. |
| Day 7 | Rest, or catch up if you are behind. |

**A normal 2-hour session**

1. 15 minutes: read yesterday’s notes and plan today.
2. 75 minutes: read or build.
3. 20 minutes: write a test or add eval cases.
4. 10 minutes: commit to Git and write 3 lines in your learning log.

**Rules**

- Build every week. Do not only read.
- Every project has an eval set from its first day. Start with 10 cases and grow it.
- If a week takes longer, add a catch-up week. Do not skip the checkpoint.
- Use one Git repo for exercises (`ai-exercises`) and one repo for each portfolio project.
- Check the current docs before you copy code. AI APIs change fast.
- Keep API keys in a `.env` file. Never commit them to Git.

## Overview

The plan has 8 phases. Each phase covers roadmap modules and ends with a finished portfolio project you can show.

| Phase | Weeks | Roadmap modules | Portfolio project | What you can show at the end |
| --- | --- | --- | --- | --- |
| 1. Foundations | 1 to 3 | 01, 02 | Exercises only | Tested Python LLM scripts and your first eval |
| 2. Chat platform | 4 to 7 | 03, 04, 05 | Project 1: Multi-Model AI Chat Platform | Streaming chat across providers, with cost tracking |
| 3. RAG | 8 to 12 | 06 | Project 2: Enterprise Knowledge Assistant | Answers with citations and an eval report |
| 4. Agents | 13 to 16 | 07 | Project 3: Agent Orchestration Platform | An agent that pauses, resumes and asks for approval |
| 5. MCP | 17 to 19 | 08 | Project 4: MCP Server & Agent Skills | A published MCP server with skills |
| 6. Evals and observability | 20 to 22 | 09 | Project 5: AI Evaluation & Observability | Traces, dashboards and a baseline for Projects 2 and 3 |
| 7. Security, deploy, advanced | 23 to 25 | 10, 11, 12 | Make Projects 1 to 5 stronger | A threat model, a deployed service, a model choice note |
| 8. Capstone | 26 to 30 | All | Project 6: Enterprise AI Automation Capstone | A deployable end-to-end AI product |

## Phase 1: Foundations (Weeks 1 to 3)

You learn Python the AI way and understand what happens inside an LLM call.

### Week 1: Python for AI and your first LLM call

**Topic:** Python basics for a TypeScript developer: types, lists, dicts, functions, classes, and a project with uv. LLM basics: tokens, context window and temperature.

**Read:** [Python tutorial](https://docs.python.org/3/tutorial/) chapters 3 to 5 and 9. [uv](https://docs.astral.sh/uv/) getting started. The quickstart and the structured output page in the [Claude API docs](https://platform.claude.com/docs/) or the [OpenAI API docs](https://developers.openai.com/api/docs/). [Pydantic](https://docs.pydantic.dev/latest/) models.

**Build:** `extract.py`, a small command-line tool. It takes a short text (for example a job post) and returns JSON: `title`, `company`, `skills`, `remote`. Validate the JSON with a Pydantic model. Print the token usage. Run the same input 5 times at temperature 0 and 5 times at temperature 1, and compare the answers. Note: some newer models do not allow you to change temperature.

**Eval:** Write 10 example texts in `evals/cases.jsonl` with the expected fields. A script counts valid JSON and correct fields. Write the score down.

- [ ] I can explain token, context window and temperature in my own words.
- [ ] My tool returns valid JSON for 10 of 10 cases.

### Week 2: Python engineering habits

**Topic:** Type hints, `async`/`await`, Pydantic, error handling, pytest, uv projects and Git.

**Read:** [Python tutorial](https://docs.python.org/3/tutorial/) chapter 8 (errors). [uv](https://docs.astral.sh/uv/) projects guide. [Pydantic](https://docs.pydantic.dev/latest/) validation. [Pytest](https://docs.pytest.org/en/stable/) getting started.

**Build:** Turn the Week 1 script into a small package. Process 20 texts at the same time with `asyncio`, with a limit on parallel calls. If the JSON is broken, retry once. Write pytest tests with a fake LLM client, so tests run without the network.

**Eval:** Grow the set to 20 cases. Add 5 hard cases: empty text, text in another language, a post with no skills listed.

- [ ] `pytest` passes with no network.
- [ ] Every eval run is saved in `results.md` with model name, prompt version and score.

### Week 3: How LLMs work

**Topic:** Next-token prediction, tokenization, embeddings, attention and the Transformer (high level), top-p and top-k, reasoning models (extended thinking and reasoning effort), hallucinations.

**Read:** [Hugging Face Learn](https://huggingface.co/learn) LLM course, chapter 1 (Transformer models). The pages on tokens, embeddings and extended thinking in the [Claude API docs](https://platform.claude.com/docs/) or [OpenAI API docs](https://developers.openai.com/api/docs/).

**Build:** Three small experiments in `ai-exercises`:

1. Count tokens for the same text in English and in your first language.
2. Embed 20 sentences and find the closest pairs with cosine similarity.
3. Ask 5 logic questions with and without reasoning. Record accuracy, time and cost.

**Eval:** Write 10 questions where the correct answer is “I don’t know”. Measure how often the model invents an answer.

- [ ] I can explain the full life of an LLM request, from prompt to tokens to answer (Module 02 outcome).
- [ ] I know when a reasoning model is worth the extra time and cost.

## Phase 2: Project 1, Multi-Model AI Chat Platform (Weeks 4 to 7)

You build a chat service that works with many providers, streams answers and survives errors.

### Week 4: Provider adapters

**Topic:** OpenAI, Claude and Gemini SDKs, Ollama local models, streaming, tool calling and structured output.

**Read:** [OpenAI API docs](https://developers.openai.com/api/docs/) (streaming, function calling). [Claude API docs](https://platform.claude.com/docs/) (messages, streaming, tool use). [Gemini API docs](https://ai.google.dev/gemini-api/docs) quickstart. [Ollama docs](https://docs.ollama.com/) quickstart.

**Build:** Create the repo `ai-chat-platform`. Write a `ChatProvider` interface with `chat()` and `stream()`. Add adapters for 2 cloud providers and Ollama. A command-line flag switches the provider.

**Eval (day one):** Write `evals/golden.jsonl` with 15 prompts and simple checks (contains a word, matches a JSON schema, under a length limit). Run it on every provider. Make a table with pass rate, time and cost.

- [ ] The same code runs on 3 providers.
- [ ] The eval table is in the README.

### Week 5: A strong API service

**Topic:** FastAPI, async endpoints, SSE streaming. Retries with exponential backoff, rate limits, timeouts and fallback to another provider. Token and cost tracking, prompt caching and batch APIs.

**Read:** [FastAPI tutorial](https://fastapi.tiangolo.com/) (first steps, request body, async). The errors, rate limits and prompt caching pages in the [Claude API docs](https://platform.claude.com/docs/). The batch API page in the [OpenAI API docs](https://developers.openai.com/api/docs/).

**Build:** A `POST /chat` endpoint with SSE streaming. Retry on errors, then fall back to a second provider. Log tokens, cost and time for each request.

**Tests and eval:** pytest with fake providers that time out, return HTTP 429, or return broken JSON. Run the golden set through the API and add 2 fallback cases.

- [ ] With a wrong API key for one provider, the chat still answers through the fallback.

### Week 6: Prompt and context engineering

**Topic:** System and user instructions, few-shot examples, structured prompts, token budgets, context order and compression, short-term and long-term memory, “Lost in the Middle”, prompt injection.

**Read:** The prompt engineering guide in the [Claude API docs](https://platform.claude.com/docs/). The prompting guide in the [OpenAI API docs](https://developers.openai.com/api/docs/). Prompt injection in [OWASP GenAI](https://genai.owasp.org/).

**Build:** Conversation history with a token budget: keep the last turns and summarize the older ones. Store prompts as versioned files (`prompts/v1.md`, `prompts/v2.md`).

**Eval:** Compare prompt v1 and v2 on the golden set. Add 5 multi-turn cases (does it remember a name from turn 1?) and 3 prompt injection cases.

- [ ] I pick v1 or v2 from the numbers, not from a feeling.

### Week 7: Finish Project 1

**Topic:** PostgreSQL, Redis, authentication, Docker Compose, and a Next.js frontend.

**Read:** [PostgreSQL docs](https://www.postgresql.org/docs/) tutorial. [Redis docs](https://redis.io/docs/latest/) (rate limiting, caching). [Docker get started](https://docs.docker.com/get-started/) (Compose).

**Build:** Save conversations and usage in Postgres. Use Redis for a rate limit per user. Add simple auth. Build a Next.js chat page with a provider switch, streaming and a usage panel. `docker compose up` starts everything.

**Eval:** Run the full golden set (now about 30 cases) with one command, `make eval`.

- [ ] Project 1 is done: a user can switch providers, stream answers, see usage, and the app recovers from provider errors.
- [ ] The README has an architecture diagram, setup steps and the eval table.

## Phase 3: Project 2, Enterprise Knowledge Assistant (Weeks 8 to 12)

You build a RAG assistant that answers from documents and shows its sources. You write the eval set before the search code.

### Week 8: Ingestion and the eval set first

**Topic:** How RAG works, document parsing, PDF text, OCR for scanned pages, cleaning, and chunking strategies.

**Read:** The embeddings and retrieval pages in the [OpenAI API docs](https://developers.openai.com/api/docs/) or [Gemini API docs](https://ai.google.dev/gemini-api/docs). [pgvector](https://github.com/pgvector/pgvector) README, overview part.

**Build:** Create the repo `knowledge-assistant`. Choose 20 to 50 public documents (for example company handbooks or product manuals). Build the pipeline: upload, parse PDF, use OCR when a page has no text, clean, then chunk. Try two ways to chunk: fixed size and by heading. Save each chunk with its file name and page.

**Eval (first!):** Write 30 questions. For each one, write the correct answer and the file and page where it is.

- [ ] Every chunk knows its file and page.
- [ ] The 30-question golden set is ready before any search code.

### Week 9: Embeddings and vector search

**Topic:** Embedding models, pgvector, cosine distance and HNSW indexes.

**Read:** [pgvector](https://github.com/pgvector/pgvector) README (querying, indexing). [PostgreSQL docs](https://www.postgresql.org/docs/) on indexes. The embeddings page of your provider.

**Build:** Embed all chunks, save them in pgvector, and write `search(query, k)`. Compare your two chunk methods.

**Eval:** Measure recall@5 (is the right page in the top 5?) and MRR on your 30 questions, for each chunk method.

- [ ] I know which chunk method is better, and by how much.

### Week 10: Hybrid search

**Topic:** BM25 and full-text search, hybrid search with reciprocal rank fusion, metadata filters and query rewriting.

**Read:** The Full Text Search chapter in the [PostgreSQL docs](https://www.postgresql.org/docs/). The hybrid search part of the [pgvector](https://github.com/pgvector/pgvector) README.

**Build:** Add Postgres full-text search next to vector search and merge the results. Add filters (document type, date). Add an LLM step that rewrites unclear questions.

**Eval:** Add 10 keyword questions (product codes, names). Compare recall@5 for vector, keyword, hybrid, and hybrid with rewriting.

- [ ] A table in the README shows which search method wins.

### Week 11: Reranking, grounding and citations

**Topic:** Cross-encoder reranking, grounded answers, citations, and saying “not found” when the documents have no answer.

**Read:** Find a reranker model and read its model card on the [Hugging Face Hub](https://huggingface.co/docs/hub). [Transformers](https://huggingface.co/docs/transformers) pipelines. The citations page in the [Claude API docs](https://platform.claude.com/docs/).

**Build:** Take the top 20 results, rerank them, and keep 5. The answer prompt uses only these sources and adds `[1]`, `[2]` citations. Add a FastAPI endpoint and a Next.js page that shows the source passages.

**Eval:** Add 5 questions that have no answer in the documents. Check that every citation points to a real chunk, and that the no-answer questions get “not found”.

- [ ] Every answer shows its source passage.

### Week 12: RAG evaluation and finish Project 2

**Topic:** Faithfulness, answer relevance, context precision and recall, and a first look at LLM-as-a-Judge.

**Read:** [Promptfoo docs](https://www.promptfoo.dev/docs/) (RAG evaluation). [Langfuse docs](https://langfuse.com/docs) (evaluation overview).

**Build:** One eval command that computes retrieval scores and a judge score for faithfulness. It writes `eval_report.md` with the weakest questions. Fix 2 weak spots and run it again.

- [ ] Project 2 is done: answers cite the right passages, and the report shows weak retrieval and unsupported answers.
- [ ] The README has the architecture, setup steps and the before and after scores.

## Phase 4: Project 3, Agent Orchestration Platform (Weeks 13 to 16)

You build an agent workflow with clear state, small tools and human approval. You start without a framework, so you understand what frameworks do for you.

### Week 13: Agent basics without a framework

**Topic:** Agent vs workflow, the agent loop, tool calling, tool schema design and planning patterns.

**Read:** The tool use pages in the [Claude API docs](https://platform.claude.com/docs/). Function calling in the [OpenAI API docs](https://developers.openai.com/api/docs/). [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview) overview (ideas only).

**Build:** A plain Python agent loop in about 150 lines. Give it 3 small tools: `search_docs` (from Project 2), and two fake tools such as `get_order` and `create_ticket`. Set a maximum number of steps. Log every step.

**Eval:** 10 tasks, each with the expected tools in order. Check that the agent picks the right tools and stays under the step limit.

- [ ] I can explain when a fixed workflow is better than an agent.

### Week 14: LangGraph, state and checkpoints

**Topic:** Explicit graph and state design, memory, checkpointing, resume and error recovery.

**Read:** [LangGraph docs](https://docs.langchain.com/oss/python/langgraph/overview): overview, quickstart, persistence and durable execution.

**Build:** Create the repo `agent-platform`. Pick one workflow, for example a refund request: classify, look up the order, decide, draft a reply. Keep the state in a typed model. Use a Postgres checkpointer. Stop the process in the middle and resume it.

**Eval:** A trajectory eval with 10 cases. Check the path through the graph and the final state.

- [ ] The workflow resumes after a crash.
- [ ] A failing tool causes a retry or a safe stop, not a crash.

### Week 15: Human approval, guardrails and handoffs

**Topic:** Human-in-the-loop interrupts, guardrails, least-privilege tools, handoffs between agents, shared state, and how frameworks compare.

**Read:** Human-in-the-loop in the [LangGraph docs](https://docs.langchain.com/oss/python/langgraph/overview). Handoffs and guardrails in the [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/). The agents intro in [Pydantic AI](https://pydantic.dev/docs/ai/).

**Build:** Add an approval step before refunds over a set amount. Add API endpoints to approve or reject. Add a handoff to a specialist agent (for example billing). Give each run a trace ID.

**Eval:** Add cases where the agent must ask for approval, cases where it must not call a tool without approval, and cases where the user text tries to skip the approval (prompt injection).

- [ ] Zero sensitive actions run without approval in all eval cases.

### Week 16: Finish Project 3

**Topic:** Background runs, traceable execution, and a small UI.

**Read:** [Redis docs](https://redis.io/docs/latest/) (streams or queues). [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview) overview again: compare it with what you built.

**Build:** Run the agent as a background job through FastAPI and Redis. A Next.js page shows the steps and an approve button. The README has a diagram of the graph.

**Eval:** Grow the trajectory set to 20 or more cases. Record pass rate, average steps and cost per run.

- [ ] Project 3 is done: the workflow can pause, resume, recover from a tool failure and ask for human approval.

## Phase 5: Project 4, MCP Server & Agent Skills (Weeks 17 to 19)

You build and publish an MCP server, plus Agent Skills that teach an agent to use it. TypeScript is a good choice here, because of npm publishing and your experience. Python also works.

### Week 17: MCP basics

**Topic:** Host, client and server; tools, resources and prompts; the stdio transport.

**Read:** [MCP docs](https://modelcontextprotocol.io/docs) (architecture, build a server). [MCP SDKs](https://modelcontextprotocol.io/docs/sdk). [MCP specification](https://modelcontextprotocol.io/specification/latest) overview.

**Build:** A server with 3 useful tools. One idea: wrap the Project 2 knowledge search. Connect it to an MCP client such as Claude Code or the MCP Inspector.

**Eval:** Unit tests for every tool. 10 natural-language tasks: does the agent pick the right tool with the right arguments?

- [ ] A client can discover and call all tools.

### Week 18: Streamable HTTP and security

**Topic:** The Streamable HTTP transport and the current stateless spec, OAuth 2.1 and token checks, tool permissions, prompt injection and tool poisoning.

**Read:** Transports, authorization and the changelog in the [MCP specification](https://modelcontextprotocol.io/specification/latest). [OWASP GenAI](https://genai.owasp.org/).

**Build:** Add the HTTP transport. Validate every input with a schema. Make tools read-only by default. Check OAuth tokens. Connect your Project 3 agent to the server.

**Eval:** Security cases: bad inputs, very large inputs, path tricks like `../`, and a review of tool descriptions for hidden instructions.

- [ ] Each tool has a written note on what it can access and why.

### Week 19: Agent Skills and release

**Topic:** Agent Skills (SKILL.md), versioning, publishing and CI.

**Read:** [Agent Skills](https://agentskills.io/). [GitHub Actions](https://docs.github.com/en/actions). Publishing in the [MCP docs](https://modelcontextprotocol.io/docs).

**Build:** Write 2 or 3 skills that teach an agent when and how to use your tools. CI runs tests on every pull request. Tag `v0.1.0` and publish to npm or PyPI. Write install, setup and security docs.

**Eval:** Run 10 agent tasks with and without the skills. Compare the success rate.

- [ ] Project 4 is done: a client finds and calls the tools, an agent uses the skills well, and releases are versioned and documented.

## Phase 6: Project 5, AI Evaluation & Observability (Weeks 20 to 22)

You do not build a new app here. You add tracing and a full eval suite to Projects 2 and 3, so every change can be compared with a baseline.

### Week 20: Tracing

**Topic:** Traces and spans, trace IDs across model and tool calls, and OpenTelemetry ideas.

**Read:** [Langfuse docs](https://langfuse.com/docs) (get started, tracing). [OpenTelemetry docs](https://opentelemetry.io/docs/) (concepts: traces, spans). [LangSmith docs](https://docs.langchain.com/langsmith/home) as an alternative.

**Build:** Add tracing to Projects 2 and 3. One trace per request shows retrieval, model calls, tool calls, tokens and cost.

**Eval:** Move the golden sets of Projects 2 and 3 into Langfuse datasets.

- [ ] I can open one trace and explain every span in it.

### Week 21: The eval suite and LLM-as-a-Judge

**Topic:** Golden sets, prompt and output evals, RAG and tool-call evals, LLM-as-a-Judge (strengths, limits, calibration) and regression tests.

**Read:** [Promptfoo docs](https://www.promptfoo.dev/docs/) (getting started, configuration, model-graded metrics). Evaluation in the [Langfuse docs](https://langfuse.com/docs).

**Build:** A Promptfoo config for Projects 2 and 3. Add an LLM judge for faithfulness. Calibrate it: grade 30 answers yourself, then compare your grades with the judge.

- [ ] The judge agrees with me on at least 80% of answers, or I know why it does not.

### Week 22: Baselines, dashboards and a CI gate

**Topic:** Baselines, regression checks, dashboards for latency, tokens, cost and errors, and user feedback.

**Read:** [GitHub Actions](https://docs.github.com/en/actions) (workflows). Dashboards in the [Langfuse docs](https://langfuse.com/docs).

**Build:** Save a baseline score. A GitHub Action runs the evals on every pull request and fails if the score drops too much. Add dashboards and a thumbs up or down button. Then change the model or prompt in Project 2 and compare with the baseline.

- [ ] Project 5 is done: a prompt or model change in Project 2 or 3 is compared with a baseline before release.

## Phase 7: Security, deployment and advanced topics (Weeks 23 to 25)

You make your projects safe and ready for production, and you learn how to choose and adapt models.

### Week 23: AI security

**Topic:** Direct and indirect prompt injection, data leaks, PII, secrets, tenant isolation, output checks, audit logs, human approval, OWASP Top 10 for LLM Applications and the NIST AI RMF.

**Read:** [OWASP GenAI](https://genai.owasp.org/) (Top 10 for LLM Applications). [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) overview. Red teaming in the [Promptfoo docs](https://www.promptfoo.dev/docs/).

**Build:** Write a one-page threat model for Projects 2 and 3: what you protect, the threats, and your safeguards. Red-team both with Promptfoo. Fix the top 3 problems. Hide PII in logs.

**Eval:** Add the red-team tests to CI.

- [ ] I can threat-model an AI feature and show layered safeguards (Module 10 outcome).

### Week 24: Deployment and infrastructure

**Topic:** Production architecture, cloud vs local inference, CPU vs GPU, vLLM and Ollama, queues, caching, model routing, scaling, CI/CD, monitoring and backups.

**Read:** [Docker get started](https://docs.docker.com/get-started/) (production builds). Deployment in [GitHub Actions](https://docs.github.com/en/actions). [vLLM docs](https://docs.vllm.ai/en/latest/) quickstart. [Ollama docs](https://docs.ollama.com/).

**Build:** Deploy Project 1 or 2 to a cloud host you like. Add a deploy pipeline, health checks, Postgres backups and a response cache. Write a runbook: what to do when a provider is down. Optional: serve a small open model with Ollama or vLLM and compare speed and cost with an API.

- [ ] My service is deployed, monitored, and has written steps for failures (Module 11 outcome).

### Week 25: Choosing and adapting models

**Topic:** Model selection and benchmarks, Hugging Face and model cards, quantization, fine-tuning with LoRA and QLoRA, RAG vs fine-tuning, multimodal (vision, speech-to-text, text-to-speech), KV cache and batching.

**Read:** [Hugging Face Learn](https://huggingface.co/learn) LLM course (fine-tuning chapter). [Hugging Face Hub](https://huggingface.co/docs/hub) model cards. [Transformers](https://huggingface.co/docs/transformers). The vision pages in your provider’s docs.

**Build:** Three small tasks:

1. Test 3 models (one open model with Ollama) on the Project 2 golden set. Compare quality, time and cost.
2. Fine-tune a small model with LoRA on a free cloud GPU for the Week 1 extraction task. Compare it with prompting.
3. Add image input to Project 1.

- [ ] I wrote a one-page note: prompting vs RAG vs fine-tuning for one real use case (Module 12 outcome).

## Phase 8: Project 6, Enterprise AI Automation Capstone (Weeks 26 to 30)

You join everything into one product that solves a real business problem. You reuse code from Projects 2 to 5.

### Week 26: Design and eval set

**Topic:** Choosing a workflow with clear user value. Examples: IT helpdesk triage, invoice approval, contract review, HR policy questions with leave requests.

**Read:** The portfolio presentation checklist in the reference pack. Your own notes from Weeks 1 to 25.

**Build:** A short design doc: the user, the problem, a success number, an architecture diagram, roles, and a threat model.

**Eval (first!):** 30 end-to-end cases with the expected result.

- [ ] The design doc and the 30-case eval set are ready.

### Week 27: Knowledge and tools

**Build:** RAG over approved business documents (reuse Project 2). An MCP server with limited tools for the workflow (reuse Project 4).

**Eval:** Retrieval scores and tool tests run in CI.

- [ ] The agent can find the right documents and call only the allowed tools.

### Week 28: Agent workflow and access control

**Build:** A LangGraph workflow (reuse Project 3) with approval checkpoints, role-based access and an audit log table.

**Eval:** Trajectory cases, plus permission cases: a user without the right role must be blocked.

- [ ] Every sensitive action has an approval and an audit log row.

### Week 29: Product and deployment

**Build:** A Next.js UI with login. A deploy pipeline. Tracing and dashboards (reuse Project 5). A light load test.

- [ ] The product is deployed and I can see traces and costs for real requests.

### Week 30: Polish and present

**Build:** The full eval report, an operations guide (runbook), a README with diagram and screenshots, a 3 to 5 minute demo video, and a short “what I would improve next” section.

- [ ] Project 6 is done: a deployable product shows security, reliability, observability and measured task quality.
- [ ] Every project passes the portfolio presentation checklist.

## Evals from day one

Every project gets its eval set before its main features. Use the same simple pattern each time:

1. Write cases in `evals/cases.jsonl`: the input, the expected result, and the type of check.
2. Start with simple checks: valid JSON, contains a word, exact field match, right tool called.
3. Add LLM-as-a-Judge only from Week 12, and always compare it with your own grades.
4. Save every run in `evals/results.md`: date, model name and version, prompt version, settings, score and cost.
5. When you find a bug, first add a case for it, then fix it.

| Project | Eval starts | First eval set | Grows to |
| --- | --- | --- | --- |
| Exercises | Week 1 | 10 extraction cases | 20 cases and a 10-question “I don’t know” set |
| Project 1 | Week 4 | 15 prompts with simple checks | About 30, with multi-turn, injection and fallback cases |
| Project 2 | Week 8 | 30 questions with source pages | 45, with keyword and no-answer questions |
| Project 3 | Week 13 | 10 tasks with expected tools | 20 or more trajectories, with approval and injection cases |
| Project 4 | Week 17 | 10 tool-choice tasks | Security cases and a with or without skills test |
| Project 5 | Week 20 | Project 2 and 3 sets in Langfuse | A CI gate, a calibrated judge and red-team tests |
| Project 6 | Week 26 | 30 end-to-end cases | The full suite in CI |

## Learning log and done rule

After each session, write 3 lines in a `LEARNING_LOG.md` file: what I learned, what I built, what is still unclear. At the end of each week, add the eval score.

A week is done when you can explain its key ideas without notes, your build works without copying a full tutorial, your tests and evals run, and you can name one security or operations risk. This rule comes from the roadmap’s definition of done.

Source: AI_Engineer_Reference_Pack_v2 (roadmap, portfolio projects and reference links). All links in this plan come from that pack.
