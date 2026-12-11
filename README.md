# Testing Agentic Solutions

This repository holds an enterprise reference for testing AI agents, multi-agent systems and MCP integrations. It defines the **Agentic Assurance Framework (AAF)** and provides a runnable pilot that builds a small agentic solution and tests it with an external harness.

## Reading order

| Document | For | What it gives you |
| --- | --- | --- |
| [Whitepaper](whitepaper/agentic-assurance-whitepaper.md) | Engineering and QE leaders, external readers | The rationale: why agents need different assurance, what vendors and research show, the framework, metrics, threat model and release decision, with primary references |
| [Test strategy](strategy/agentic-assurance-test-strategy.md) | QE, engineering, security and SRE teams | The normative strategy: dimensions, risk tiers, test levels, data, metrics and gates, tooling, and an appendix of test techniques for each agent type |
| [Pilot playbook](pilot/playbook.md) | Pilot owners | The 90-day build → test → feed-back plan, coverage matrix, test recipes, case template and release checklist |
| [Reference pilot](pilot/README.md) and [runbook](pilot/runbook.md) | Engineers | The runnable TypeScript solution and harness, and how to run each mode |
| [Open gaps and claims](pilot/open-gaps-and-claims.md) | Anyone presenting a claim | What is still open, what may be claimed and on what basis, and what not to claim |
| [Executive session outline](pilot/executive-deck-outline.md) and [deck](decks/agentic-assurance-6-slides.pptx) | Leadership | A six-slide proposal with presenter notes and an optional live demo |

## The framework in one paragraph

Every capability is assessed on three dimensions:

- **D1**: task and action success.
- **D2**: coordination and efficiency.
- **D3**: diagnosis and recovery.

The amount of evidence required is scaled by risk tier (Low, Medium, High or Critical) and gathered across test levels, from MCP contract tests to live repeats and production sampling. An external harness drives the agent through its real entry point and checks outcomes against an independent system of record and the traces. It then gives **PASS**, **FAIL** or **INCONCLUSIVE**. Missing evidence is never a pass.

## Run the pilot

```bash
cd pilot
npm ci
npm test                  # MCP contract, transport, consumer-contract and harness self-tests
npm run harness:scripted  # deterministic run of every scenario plus the release gate
```

Live mode (`npm run harness:live`) needs model credentials. See the [pilot README](pilot/README.md).

## Regenerate the deck

```bash
npm install --prefix /path/to/tmp pptxgenjs jszip @xmldom/xmldom
node decks/create-strategy-deck.mjs --modules /path/to/tmp/node_modules
```
