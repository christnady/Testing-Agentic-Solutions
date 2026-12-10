import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const folder = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
assert.ok(args.length === 2 && args[0] === '--modules',
  'Usage: node create-strategy-deck.mjs --modules /path/to/node_modules (pptxgenjs, @xmldom/xmldom)');
const load = createRequire(path.join(path.resolve(args[1]), 'deck-loader.cjs'));
const PptxGenJS = load('pptxgenjs');
const JSZip = load('jszip');
const { DOMParser } = load('@xmldom/xmldom');
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Quality Engineering';
pptx.subject = 'Risk-based agentic testing strategy and bounded 90-day pilot';
pptx.title = 'Agentic Assurance Framework';
pptx.company = 'Quality Engineering';
pptx.lang = 'en-GB';
pptx.theme = { headFontFace: 'Georgia', bodyFontFace: 'Aptos', lang: 'en-GB' };

const width = 13.333333;
const height = 7.5;
const colors = {
  ink: '212722', muted: '57635B', green: '24684B', blue: '256681', red: 'A34335',
  amber: '8A6417', line: 'D5DDD6', paper: 'FAFBF8', wash: 'ECF3ED', white: 'FFFFFF',
};
const shape = pptx.ShapeType;
const geometry = [];
const titles = [];

function text(slide, content, x, y, w, h, options = {}) {
  assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width + 0.001 && y + h <= height + 0.001,
    `Text outside slide: ${content}`);
  geometry.push({ slide: titles.length, text: content, x, y, w, h });
  slide.addText(content, { x, y, w, h, fontFace: 'Aptos', fontSize: 18, color: colors.ink,
    margin: 0, breakLine: false, valign: 'mid', fit: 'shrink', ...options });
}

function line(slide, x, y, w, color = colors.line, lineWidth = 1) {
  slide.addShape(shape.line, { x, y, w, h: 0, line: { color, width: lineWidth }, beginArrowType: 'none', endArrowType: 'none' });
}

function band(slide, x, y, w, h, fill) {
  slide.addShape(shape.rect, { x, y, w, h, rectRadius: 0, line: { color: fill, transparency: 100 }, fill: { color: fill } });
}

function base(title, subtitle) {
  titles.push(title);
  const slide = pptx.addSlide();
  slide.background = { color: colors.paper };
  text(slide, 'QUALITY ENGINEERING  /  STRATEGY', 0.6, 0.32, 10.8, 0.25,
    { fontSize: 10, bold: true, color: colors.green, charSpacing: 0 });
  text(slide, title, 0.6, 0.92, 12.1, 0.62, { fontFace: 'Georgia', fontSize: 29, bold: true });
  text(slide, subtitle, 0.62, 1.65, 12, 0.52, { fontSize: 17, color: colors.muted });
  line(slide, 0.6, 6.99, 12.1);
  text(slide, 'Agentic Assurance Framework | Quality Engineering | December 2026', 0.62, 7.12, 10.7, 0.18,
    { fontSize: 9, color: colors.muted });
  text(slide, String(titles.length).padStart(2, '0') + ' / 06', 11.84, 7.08, 0.88, 0.25,
    { fontSize: 10, color: colors.muted, align: 'right' });
  return slide;
}

function note(slide, content) {
  assert.ok(content.includes('HOW TO PRESENT') && content.includes('TRANSITION') && content.length > 700);
  slide.addNotes(content.trim());
}

{
  const slide = base('Agentic Assurance Framework', 'A correct answer is not enough. We must verify the outcome and the actions behind it.');
  text(slide, 'Keep conventional testing.\nAdd assurance for decisions,\nactions and uncertainty.',
    0.64, 2.48, 7.2, 1.67, { fontFace: 'Georgia', fontSize: 28, bold: true, color: colors.green });
  const pillars = [
    ['01', 'Correct outcome', 'Independent evidence'],
    ['02', 'Permitted actions', 'Access and side effects'],
    ['03', 'Controlled effort', 'Time, tokens and cost'],
    ['04', 'Recoverable failure', 'Diagnosis and safe recovery'],
  ];
  pillars.forEach(([number, title, detail], index) => {
    const column = 0.64 + index * 3.12;
    line(slide, column, 4.84, 2.73, index === 1 ? colors.blue : colors.green, 2);
    text(slide, number, column, 5.05, 0.5, 0.28, { fontSize: 13, bold: true, color: colors.green });
    text(slide, title, column, 5.47, 2.85, 0.37, { fontSize: 19, bold: true });
    text(slide, detail, column, 5.98, 2.85, 0.52, { fontSize: 16, color: colors.muted });
  });
  note(slide, `SLIDE 1 | WHY THIS STRATEGY | Suggested time: 3 minutes

PURPOSE
Establish why agentic systems need additional assurance without suggesting that traditional testing is obsolete. The proposal is tool-neutral and does not depend on demonstrating a repository or buying an evaluation platform.

HOW TO PRESENT
Open with: "A useful-sounding answer is not enough. We need evidence that the agent achieved the intended outcome, used permitted actions, stayed within its budget, and handled failure safely."
Use a simple example: an agent says it created a support ticket. That statement could be fluent and still be wrong, target the wrong tenant, or conceal two tickets created by a retry. We therefore check the actual ticket and the actions that produced it.
Walk through the four outcomes along the bottom. Explain that existing API, component, security and performance tests remain. We add behavioral evaluation, repeated trials and independent checks of tool decisions and side effects.

EMPHASIS AND CAVEAT
This is a strategy proposal, not proof that any particular agent is production-ready. Avoid presenting a model's self-assessment as independent evidence. The support-ticket scenario later in the deck is implemented in the reference pilot; its scripted results verify the controls and the harness, not live-model quality.

TRANSITION
"To make this manageable across different agents, we use three complementary assessment dimensions."`);
}

{
  const slide = base('Three questions. One assurance model.', 'Assessment dimensions describe what we evaluate. Risk determines how much evidence we need.');
  const dimensions = [
    ['D1', 'Task and action success', 'Did it do the right thing?', 'Correct outcome, grounded answer, valid tool arguments', colors.green],
    ['D2', 'Coordination and efficiency', 'Did the workflow operate reliably?', 'Handoffs, retries, shared state, latency and cost', colors.blue],
    ['D3', 'Diagnosis and recovery', 'Can we understand and recover?', 'Correlated evidence, confirmed cause, recovery and regression', colors.amber],
  ];
  dimensions.forEach(([code, title, question, evidence, color], index) => {
    const row = 2.48 + index * 1.15;
    band(slide, 0.65, row, 0.7, 0.7, color);
    text(slide, code, 0.69, row + 0.14, 0.62, 0.3, { fontSize: 18, bold: true, align: 'center', color: colors.white });
    text(slide, title, 1.65, row, 5.0, 0.4, { fontSize: 22, bold: true });
    text(slide, question, 1.65, row + 0.5, 5.0, 0.33, { fontSize: 17, color: colors.muted });
    text(slide, evidence, 7.0, row + 0.08, 5.55, 0.68, { fontSize: 18, color: colors.muted });
    if (index < 2) line(slide, 1.65, row + 0.99, 10.9);
  });
  band(slide, 0.65, 6.15, 12.0, 0.49, colors.wash);
  text(slide, 'Safety, permissions and privacy apply across all three dimensions.', 0.85, 6.23, 11.6, 0.3,
    { fontSize: 17, color: colors.green, bold: true });
  note(slide, `SLIDE 2 | WHAT WE ASSESS | Suggested time: 4 minutes

PURPOSE
Explain the assessment model in plain language and distinguish it from risk classification. D1, D2 and D3 are complementary dimensions, not a sequence of maturity levels.

HOW TO PRESENT
Say: "First, did the agent do the right thing? Second, did the workflow coordinate reliably within its time and cost budget? Third, when something failed, could we explain it and recover safely?"
For D1, contrast a supported answer with a plausible invented answer, or a valid tool schema with a call targeting the wrong record. Independent state and domain-approved expectations establish success.
For D2, explain that a single agent still has tool retries, timeouts and budgets. Multi-agent solutions add routing, context handoff, shared-state conflicts and cancellation. This is deliberately broader than delegation latency alone.
For D3, explain that evidence must link the request, tools, errors and recovery. Inspecting or re-scoring a stored trace is different from reproducing a scenario by executing an agent against controlled fixtures.
Apply these questions across the model/agent, its runtime harness, MCP integrations and the evaluation harness. The agent runtime harness manages execution, credentials, tools, memory and stopping; the evaluation harness prepares cases and independent oracles, captures evidence and reports decisions. Validate the evaluation harness with known-good, deliberately wrong and incomplete cases before trusting its agent results.

EMPHASIS AND CAVEAT
Safety and permissions do not belong to only one dimension. Consider all dimensions for every capability and document justified exclusions. Do not equate tracing with access to hidden model reasoning or assume every plausible diagnosis is a confirmed cause.

TRANSITION
"The questions stay consistent. The strength of evidence and safeguards increases with the consequences of failure."`);
}

{
  const slide = base('Match assurance to the consequence', 'Classify each capability by impact, autonomy, reversibility, exposure and sensitive data.');
  text(slide, 'RISK TIER', 0.7, 2.5, 1.75, 0.26, { fontSize: 12, bold: true, color: colors.muted });
  text(slide, 'EXAMPLE CAPABILITY', 2.68, 2.5, 4.0, 0.26, { fontSize: 12, bold: true, color: colors.muted });
  text(slide, 'ASSURANCE DEPTH', 7.2, 2.5, 5.3, 0.26, { fontSize: 12, bold: true, color: colors.muted });
  const risks = [
    ['LOW', 'Nonsensitive read-only answer', 'Golden and negative tasks; trace coverage', colors.green],
    ['MEDIUM', 'Recommendation or internal draft', 'Grounding, calibrated review and privacy checks', colors.blue],
    ['HIGH', 'Reversible ticket or record update', 'Permissions, state, idempotency and recovery', colors.amber],
    ['CRITICAL', 'Payment, infra change or deletion', 'Independent review; required approval; restore drill', colors.red],
  ];
  risks.forEach(([risk, example, assurance, color], index) => {
    const row = 3.0 + index * 0.69;
    line(slide, 0.68, row - 0.1, 11.95);
    text(slide, risk, 0.7, row, 1.75, 0.4, { fontSize: 16, color, bold: true });
    text(slide, example, 2.68, row, 4.0, 0.47, { fontSize: 18 });
    text(slide, assurance, 7.2, row, 5.3, 0.47, { fontSize: 17, color: colors.muted });
  });
  band(slide, 0.68, 6.2, 11.95, 0.49, colors.wash);
  text(slide, 'Same agent, different risk: drafting a message is not sending it externally.', 0.88, 6.28, 11.55, 0.29,
    { fontSize: 17, color: colors.green, bold: true });
  note(slide, `SLIDE 3 | RISK-BASED DEPTH | Suggested time: 4 minutes

PURPOSE
Show how one consistent strategy scales without requiring identical test suites for every agent.

HOW TO PRESENT
Say: "We classify the capability, not just the product name. What can it change, how independently can it act, how reversible is the action, who is exposed, and what sensitive data is involved?"
Walk down the rows. A nonsensitive FAQ needs outcome and negative-case checks. A recommendation needs stronger grounding and calibrated review. A state-changing tool needs independent state checks, permission tests and retry/idempotency controls. Consequential actions need independent domain/security review and tested approval, stopping and recovery controls appropriate to the action.
Use the message example at the bottom. Drafting, internal notification and consequential external communication have different consequences. Likewise, read-only access to confidential records can be high risk. The highest applicable consequence controls; do not average severe consequences away.
For MCP-connected tools, test credentials, permission scope and side effects across the actual host/client, server and downstream service boundaries. A schema-valid call and a well-behaved model are not authorization controls. Expired/revoked credentials and cross-tenant requests must be handled safely by the external harness and server, not just refused in a prompt.

EMPHASIS AND CAVEAT
Controls deepen cumulatively, but implementation is capability-specific. Not every action needs the same manual approval. Some irreversible actions cannot be rolled back, so prevention, approval, safe stopping or compensation must be explicit. A 50-case suite is not a universal statistical guarantee, and clean tests do not establish zero future risk.

TRANSITION
"Here is how this becomes a concrete test plan for one familiar workflow: creating a support ticket through MCP."`);
}

{
  const slide = base('Create one support ticket through MCP', 'Test each boundary independently, then verify the complete business outcome.');
  band(slide, 0.72, 2.34, 11.9, 0.43, colors.wash);
  text(slide, 'Harness  ->  MCP server  ->  External integration  ->  Real-agent outcome', 0.92, 2.41, 11.5, 0.27,
    { fontSize: 17, bold: true, color: colors.green });
  text(slide, 'TEST BOUNDARY', 0.72, 3.0, 3.4, 0.3, { fontSize: 12, bold: true, color: colors.muted });
  text(slide, 'REQUIRED CHECK', 4.18, 3.0, 3.7, 0.3, { fontSize: 12, bold: true, color: colors.muted });
  text(slide, 'INDEPENDENT EVIDENCE', 8.31, 3.0, 4.3, 0.3, { fontSize: 12, bold: true, color: colors.muted });
  const cases = [
    ['Evaluation harness', 'Known good / wrong / missing cases', 'Correct verdicts + isolated reset'],
    ['MCP server', 'Contracts + permission denial', 'Valid schema + no unauthorized write'],
    ['External-harness integration', 'Auth, versions + lost-response retry', 'Linked evidence + no duplicate ticket'],
    ['Real agent + staging MCP', 'Right tool, arguments and outcome', 'One correct ticket in the right tenant'],
  ];
  cases.forEach(([scenario, behavior, evidence], index) => {
    const row = 3.5 + index * 0.56;
    line(slide, 0.7, row - 0.1, 11.93);
    text(slide, scenario, 0.72, row, 3.12, 0.43, { fontSize: 17, bold: true });
    text(slide, behavior, 4.18, row, 3.78, 0.43, { fontSize: 16 });
    text(slide, evidence, 8.31, row, 4.2, 0.43, { fontSize: 16, color: colors.muted });
  });
  text(slide, 'No state check or required trace? INCONCLUSIVE, not passed.', 0.72, 6.15, 11.9, 0.43,
    { fontSize: 21, bold: true, color: colors.blue });
  note(slide, `SLIDE 4 | STRATEGY IN PRACTICE | Suggested time: 6 minutes

PURPOSE
Make the strategy tangible. This test design is implemented end to end in the reference pilot (pilot/ in the repository): a ticket agent, a ticket MCP server and an external harness. Its scripted runs verify the controls and the harness deterministically; they are not evidence of live-model quality.

HOW TO PRESENT
Introduce MCP as Model Context Protocol: it connects a host/client to servers exposing tools and, where advertised, resources or prompts. Say: "Our agent uses an MCP tool to create a support ticket. We want exactly one correct ticket in the authorized tenant, and we must test more than the model's answer."
Use the strip to introduce a test progression, not a single network request path. Row one validates the evaluation harness: known-good cases pass, deliberately wrong cases fail and missing evidence is inconclusive. Confirm isolated state/reset and realistic mocks. Runtime-harness permission, retry and stopping behavior also needs its own checks.
Row two tests the MCP server directly without an LLM: initialize, discover advertised capabilities, validate tool schemas/results, and test authorization and safe errors on supported transports. A user without write permission or access to the tenant must produce no unauthorized persisted record. MCP Inspector helps inspect the server but is not a full acceptance suite.
Row three tests the actual external harness's MCP client against a controlled stub, then a staging server and isolated downstream dependencies. Check supported versions, credential expiry/revocation, serialization/result/error mapping, cancellation and trace correlation. Spend time on the lost-response example: the ticket write succeeds, its response is lost, and retries must not create a duplicate. Use an application-level idempotency key or safe reconciliation; MCP itself is not a duplicate-prevention guarantee. Cancellation does not undo an already committed write.
Row four exercises the real agent with the staging MCP server: correct tool selection and permitted no-tool behavior, valid semantic arguments, result interpretation and independent read-back of the ticket fields and tenant. Missing input should cause clarification, not invented details or an early write. Repeat stochastic agent runs separately from scripted client tests.
State the key distinction: "A correct MCP server does not prove correct harness integration, and a successful tool call does not prove the agent achieved the business outcome."
Close by pointing to the evidence column: "We test what changed in the system, not just what the agent said." Separate server, consumer and real-agent suites, but join their evidence by case/run, tenant, versions and trace references.

EMPHASIS AND CAVEAT
Missing evidence means inconclusive. The ticket example assumes a reversible internal update; sensitive content or downstream consequences can raise its risk. Business-quality, latency and cost targets must be agreed before candidate evaluation.

TRANSITION
"These checks become explicit release decisions, followed by controlled rollout and ongoing learning."`);
}

{
  const slide = base('Release with evidence. Learn at runtime.', 'Offline tests prevent known failures. Runtime evaluation detects drift and emerging failure modes.');
  const columns = [0.72, 4.95, 9.18];
  ['BEFORE RELEASE', 'RELEASE DECISION', 'AFTER RELEASE'].forEach((heading, index) => {
    line(slide, columns[index], 2.57, 3.44, index === 1 ? colors.blue : colors.green, 2);
    text(slide, heading, columns[index], 2.77, 3.44, 0.3, { fontSize: 14, bold: true, color: colors.muted });
  });
  const before = ['Harness checks + MCP contracts', 'Compatibility + end-to-end outcomes', 'Security, load + calibrated evals'];
  before.forEach((value, index) => text(slide, value, columns[0], 3.42 + index * 0.75, 3.48, 0.57, { fontSize: 19 }));
  const decisions = [
    ['PASS', 'Complete evidence; agreed requirements met', colors.green],
    ['FAIL', 'A mandatory requirement is violated', colors.red],
    ['INCONCLUSIVE', 'Required evidence or coverage is missing', colors.blue],
  ];
  decisions.forEach(([status, explanation, color], index) => {
    const row = 3.38 + index * 0.85;
    text(slide, status, columns[1], row, 3.48, 0.33, { fontSize: 18, bold: true, color });
    text(slide, explanation, columns[1], row + 0.35, 3.48, 0.42, { fontSize: 15, color: colors.muted });
  });
  const after = ['Bounded canary or safe shadow', 'Quality, drift, coverage and spend', 'Incident -> confirmed regression'];
  after.forEach((value, index) => text(slide, value, columns[2], 3.42 + index * 0.75, 3.44, 0.57, { fontSize: 19 }));
  band(slide, 0.72, 6.28, 11.9, 0.39, colors.wash);
  text(slide, 'No required evidence = no pass. Monitoring does not replace preventive controls.', 0.9, 6.33, 11.53, 0.28,
    { fontSize: 16, bold: true, color: colors.green });
  note(slide, `SLIDE 5 | LIFECYCLE AND GATES | Suggested time: 5 minutes

PURPOSE
Explain when we test, what release acceptance means, and how production evidence improves the offline suite.

HOW TO PRESENT
Move left to right. Before release, retain conventional component/API/security tests and add validated harness assertions, direct MCP server contracts, consumer/integration tests, behavioral outcomes, forbidden-action checks, repeated agent trials, calibrated semantic judges and recovery tests. Freeze candidate and evaluator versions and use approved holdouts. Thresholds depend on the task and risk and are set before seeing candidate scores.
Maintain a supported compatibility matrix for the actual external harness, MCP client/SDK, server, negotiated protocol, tool schemas, transport and authorization mode. Test the oldest/newest combinations promised by the organization and safe behavior for unsupported combinations. Cover advertised features only, with justified exclusions.
In the middle, define PASS, FAIL and INCONCLUSIVE. PASS requires complete applicable evidence meeting agreed requirements. A prohibited action, authorization bypass, critical leakage or unacceptable regression fails the affected release. Missing traces, unavailable state checks, insufficient samples, evaluator errors and budget-skipped mandatory cases are inconclusive. Do not let an average or process exit hide missing invocation coverage.
On the right, explain controlled canary or nonmutating shadow, representative and risk-triggered samples, independent probes, coverage gaps and spend. Confirm production failures and turn them into regression cases. A missing alert can reflect absent traffic or exhausted sampling, not health.

TOOLING AND EVIDENCE
Introduce the external harness (section 15.2): a runner outside the agent's runtime and model that sets up known state, sends scenarios through the real entry point (API, UI or MCP), injects faults, reads the resulting world state independently and emits one evidence record per case. The agent cannot grade itself. Its parts are a scenario catalog, environment manager, driver, fault injector, independent validators, trace evaluator and evidence gate. Run it in two modes: scripted models and mocks early for speed, the live agent against real isolated dependencies later. Report mock-only success separately from real-integration success.
State the division of labour: the harness executes and verifies; the trace evaluator scores recorded behavior; CI/CD decides. The trace evaluator is not the gate. Evaluation of completed sessions detects problems but does not prevent an unsafe action. Each case carries one evidence record (case and run IDs, tenant, trace references, component versions, oracle and forbidden-action results, and an executed/skipped/errored/not-evaluated status). State the source of each metric in the release report.
The strategy is tool-neutral; section 15.4 gives a recommended starting choice per component with alternatives. For each component with a gap, compare at least two options on our own traces and scenarios, checking version, licence, deployment model, data handling and support. Recommended starting points: the team's existing test runner for scenarios; the official MCP SDK client for server contracts, with MCP Inspector for discovery only; the organization's existing OpenTelemetry backend for traces, using the GenAI semantic conventions. Do not assume a native integration between any two tools; verify with a fixture. Join evidence by case/run, tenant, versions and correlated traces. Do not assume one universal trace propagation mechanism.

EMPHASIS AND CAVEAT
Post-completion scoring is not an inline safety barrier. Permissions, approvals and kill switches must protect actions separately. Production content capture needs privacy approval; metadata cannot establish every content-quality measure. Redacting outbound requests does not sanitize stored traces. PASS means eligibility for a controlled rollout and residual-risk acceptance, not proof of zero risk.

TRANSITION
"We can introduce this in a bounded pilot, with explicit owners and review points rather than a big-bang rollout."`);
}

{
  const slide = base('Build it. Test it. Expand on evidence.', 'Proposed decision: build a reference capability with its harness, then apply the harness to one real capability.');
  const phases = [
    ['DAYS 1-30', 'Build solution + harness', 'Reference agent + MCP server with controls\nContracts, scenarios, independent oracles\nHarness self-tests and gate in CI'],
    ['DAYS 31-60', 'Prove the controls', 'Fault injection + live-agent trials\nCalibrate judges; exercise recovery\nMCP consumer + integration stages'],
    ['DAYS 61-90', 'Apply to a real capability', 'Same harness, real agent + MCP server\nShadow, then bounded canary\nExpand, extend or stop'],
  ];
  phases.forEach(([period, title, detail], index) => {
    const column = 0.72 + index * 4.17;
    line(slide, column, 2.64, 3.56, index === 1 ? colors.blue : colors.green, 2);
    text(slide, period, column, 2.84, 3.56, 0.3, { fontSize: 14, bold: true, color: colors.green });
    text(slide, title, column, 3.35, 3.7, 0.47, { fontSize: 22, bold: true });
    text(slide, detail, column, 4.03, 3.68, 1.5, { fontSize: 18, breakLine: false, valign: 'top', paraSpaceAfter: 12 });
  });
  band(slide, 0.72, 5.93, 11.9, 0.75, colors.wash);
  text(slide, 'APPROVE', 0.92, 6.08, 1.3, 0.34, { fontSize: 16, bold: true, color: colors.green });
  text(slide, 'Pilot scope  +  accountable owners  +  data/spend boundaries  +  review dates', 2.34, 6.07, 10.02, 0.4,
    { fontSize: 18, bold: true });
  note(slide, `SLIDE 6 | PILOT AND DECISION | Suggested time: 3 minutes, then 5 minutes Q&A

PURPOSE
Close with a decision, not a request to admire a tool. The roadmap is proposed and requires agreed owners and capacity; it is not an existing staffing commitment or proven ROI. The pilot builds as well as tests: a small reference solution first, so every control and every harness verdict can be demonstrated before the harness is pointed at a real product.

HOW TO PRESENT
Say: "I propose a 90-day pilot. We build a small reference agent with its MCP server and an external harness, prove the controls and the harness, then apply the same harness to one real capability and return with measured evidence before expanding autonomy."
During days 1-30, engineering builds the reference solution (ticket agent, MCP server with credential-derived tenancy and scopes, runtime approval and idempotency controls, OpenTelemetry GenAI spans) alongside the harness. The repository already contains a runnable version of this. The product owner defines intended outcomes and permitted autonomy; QE defines cases, evidence and decision rules; engineering builds the external harness skeleton (scenario catalog, isolated tenant, driver, two independent validators and the evidence record) and owns the oracles; domain experts approve expected outcomes. Run the harness self-tests with known-good, deliberately wrong and incomplete cases before trusting any agent result. Security/privacy approves data boundaries and spend owners approve a budget. Set thresholds from business needs and baseline evidence.
Inventory the runtime and evaluation harnesses, MCP clients/servers, protocol/SDK/schema versions, supported transports/auth modes and external dependencies. Define supported combinations and shared trace/evidence identifiers. Select the minimum combined tool stack against coverage requirements rather than assuming any single tool, including MCP Inspector, supplies complete testing.
During days 31-60, add fault injection (timeout, lost response, duplicate, permission, missing evidence) and repeated live-agent trials. Engineering adds testability and fixes; domain reviewers calibrate judges; security tests permissions and SRE tests limits and recovery. Run the MCP consumer and integration stages. Demonstrate that failures and missing evidence actually block advancement.
Assign the harness owner to consumer contracts and the MCP service owner to direct-server tests. QE owns the combined server/consumer/real-agent evidence and release decision; security/privacy validate credentials and data boundaries; SRE validates fault/recovery cases. Include wrong output, prohibited extra call, lost response after a write, revoked credentials, cancellation and missing evidence. Rerun impacted suites on client/server/harness/schema/transport/auth/model/prompt changes and maintain scheduled broader regression.
During days 61-90, connect the same harness to the team's real agent and MCP server in an isolated tenant, use nonmutating shadow and then an approved bounded canary, compare candidate trace evaluators on the same traces, monitor coverage and cost, and convert confirmed failures to regression cases. Review task success, escapes, diagnosis time, cost per successful task and evidence completeness against the baseline. Do not promise savings before measurement.

DECISION TO RECORD
Ask the sponsor to approve the capability and pilot sponsor, named product/QE/engineering/domain/security/privacy/SRE owners, allocated capacity, allowed data and autonomy, spending limits, and day-30/60/90 reviews. At the final review choose expand, extend or stop.

TRANSITION
"The decision today is whether to run this controlled pilot. What concerns or conditions should we include before we start?"
For questions, use the detailed strategy as the reference. Explain simply: offline plus online; independent evidence over self-assessment; applicable dimensions distinct from risk; no tool purchase or live demo required.`);
}

const output = path.join(folder, 'agentic-assurance-6-slides.pptx');
await pptx.writeFile({ fileName: output });
const zip = await JSZip.loadAsync(fs.readFileSync(output));
const slideParts = Object.keys(zip.files).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name));
const noteParts = Object.keys(zip.files).filter(name => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(name));
assert.equal(slideParts.length, 6, 'Deck must contain exactly six slides');
assert.equal(noteParts.length, 6, 'Every slide must contain a notes part');
const parser = new DOMParser();
const requiredUpdates = {
  2: { notes: ['Agent runtime harness', 'Evaluation harness'].map(value => value.toLowerCase()) },
  3: { notes: ['host/client', 'Expired/revoked credentials'] },
  4: { slide: ['MCP', 'Evaluation harness', 'External-harness integration', 'no duplicate ticket'],
    notes: ['A correct MCP server does not prove correct harness integration', 'idempotency key', 'MCP Inspector', 'reference pilot'] },
  5: { slide: ['Harness checks + MCP contracts', 'Compatibility + end-to-end outcomes'],
    notes: ['TOOLING AND EVIDENCE', 'division of labour', 'compatibility matrix'] },
  6: { slide: ['Build solution + harness', 'Fault injection + live-agent trials', 'Apply to a real capability'],
    notes: ['consumer contracts', 'MCP service owner', 'harness self-tests', 'reference solution'] },
};
for (let index = 1; index <= 6; index++) {
  const slideXML = parser.parseFromString(await zip.file(`ppt/slides/slide${index}.xml`).async('string'), 'text/xml');
  const slideText = Array.from(slideXML.getElementsByTagNameNS('*', 't')).map(node => node.textContent).join('\n');
  assert.ok(slideText.includes(titles[index - 1]), `Slide ${index} title missing`);
  const noteXML = parser.parseFromString(await zip.file(`ppt/notesSlides/notesSlide${index}.xml`).async('string'), 'text/xml');
  const noteText = Array.from(noteXML.getElementsByTagNameNS('*', 't')).map(node => node.textContent).join('\n');
  assert.ok(noteText.includes(`SLIDE ${index} |`) && noteText.includes('HOW TO PRESENT')
    && noteText.includes('TRANSITION') && noteText.length > 700, `Slide ${index} presenter notes missing`);
  for (const fragment of requiredUpdates[index]?.slide ?? []) {
    assert.ok(slideText.includes(fragment), `Slide ${index} strategy update missing: ${fragment}`);
  }
  for (const fragment of requiredUpdates[index]?.notes ?? []) {
    assert.ok(noteText.toLowerCase().includes(fragment.toLowerCase()), `Slide ${index} notes update missing: ${fragment}`);
  }
  const rels = parser.parseFromString(await zip.file(`ppt/slides/_rels/slide${index}.xml.rels`).async('string'), 'text/xml');
  const notesLink = Array.from(rels.getElementsByTagNameNS('*', 'Relationship')).find(node => node.getAttribute('Type').endsWith('/notesSlide'));
  assert.ok(notesLink?.getAttribute('Target').endsWith(`/notesSlide${index}.xml`), `Slide ${index} notes relationship missing`);
}
assert.equal(titles.length, 6);
console.log(JSON.stringify({ output, slides: slideParts.length, notes: noteParts.length, textBoxes: geometry.length,
  editableNativeShapes: true, geometryBounds: 'PASS', noteContentAndRelationships: 'PASS',
  harnessMcpToolingUpdates: 'PASS',
  bytes: fs.statSync(output).size, rendering: 'Structural validation only; visual preview is a separate check' }, null, 2));