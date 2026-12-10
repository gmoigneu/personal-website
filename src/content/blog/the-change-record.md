---
title: 'The change record'
description: 'Why software teams need a record for the whole change, from intent and agent work to verification, risk, and release.'
pubDate: 2026-12-10
---

Using the pull request (PR) as the unit of delivery makes reviewers piece together the change before they can judge it. Agents can write the code, split the work, and run tests. The reviewer still has to work out what belongs together and whether it is ready to ship.

- **One big PR buries the important changes.** A reviewer has to find the few lines that change customer behavior among tests, generated files, and mechanical edits.
- **Several small PRs fragment the review.** Each can pass on its own while the combined change fails. Someone has to reconstruct the dependencies, test the right versions together, and work out the release order.
- **The reasoning is scattered.** The issue holds the goal, the agent session holds the decisions, and the PR holds the diff. The reviewer has to figure out which constraints and decisions still apply.
- **Green checks answer narrow questions.** A passing test tells you what worked under specific conditions. You still need evidence that the combined change meets its requirements and solves the original problem.
- **The diff is a poor measure of risk.** One line can expose a feature to every customer. The review needs to account for who can be affected, how quickly failure will show up, and what recovery takes.
- **PR approval answers the merge question.** Deployment, customer exposure, and rollout expansion each need a decision based on the version running and the evidence available at that point.

![The issue states the goal, the pull request shows the diff, the agent session holds the reasons, and the test run shows what passed.](/articles/the-change-record/fragmented-pr-review.svg)

I want a change record that keeps those decisions and their evidence together, from the first proposal through production.

## What teams gain

![A change record supports review of the whole change, release rules matched to risk, human oversight of approvals, and repeatable agent evaluations.](/articles/the-change-record/change-record-benefits.svg)

### Review the whole change

A reviewer can start with the intended outcome and see which parts of the code and configuration deliver it. When one patch changes, they can revisit the evidence that depends on that patch. If another person or agent takes over, they can see which decisions already have evidence and which questions are still open.

![Revision 4 keeps the screen build and changes the API build. Rerun tests that use the API. Independent screen test results can carry forward when their inputs match.](/articles/the-change-record/review-the-whole-change.svg)

### Match the release to the risk

Routine changes can reach production with fewer steps. If a change meets the team’s rules, the delivery system can use the recorded evidence to let it proceed. If it affects customer data, the team can require a recovery test and a release to a small group first. The record explains why the team required each step.

![A routine fix can proceed after standard tests. A change to customer data can require a recovery test and a release to a small group first.](/articles/the-change-record/release-by-risk.svg)

### Validate the review process

When agents handle routine PR reviews, human validation moves up a level. People set the acceptance criteria, decide which evidence is enough, and define which changes need their judgment. They can sample automated approvals and use the change records to see whether the evidence justified each decision. They can also compare those decisions with what happened in production.

![People set criteria and escalation rules. Agents review changes. People sample approvals and production outcomes and use the findings to update the rules.](/articles/the-change-record/human-validation.svg)

Suppose users keep giving up on an import after the team releases an updated screen. A person can review the evidence that led to approval. If the preview used much smaller files than customers upload, the team can require a more representative test before approving the next release.

### Improve agents over time

Review and production results give the team feedback on how its agents work. Record which versions of the authoring and reviewing agents ran. Link their instructions to the reviewer’s corrections, the tests that found problems, and the outcome after release. A production incident can reveal something that both agents missed.

![If an API change breaks an older client, turn the confirmed failure into a repeatable test. Use it and similar cases to measure a revised agent.](/articles/the-change-record/agent-improvement.svg)

If agents keep overlooking older clients when changing an API, turn a confirmed failure into an evaluation. An evaluation is a repeatable test of agent behavior. Try changes to the agent’s instructions, tools, or model against that case and similar ones. Measure whether the author catches the problem earlier and whether the reviewer finds it when the author misses it.

## What goes in the record

The change ID stays the same as the work progresses. Each new candidate gets its own revision. Evidence and release decisions point to the revision they cover.

![Change CHG-042 keeps its ID. Candidate revisions 3 and 4 identify their own builds, configuration, test results, and decisions.](/articles/the-change-record/record-and-revisions.svg)

### Intent

Who needs the change, and what needs to happen for it to be done? An agent needs that answer before it writes code. A reviewer needs the same answer when it reads the result. If the goal changes during the work, both need to know which version applies.

![For the import screen, the goal is to fix invalid rows without restarting. The acceptance criterion says to preserve valid rows when the user edits an invalid row.](/articles/the-change-record/intent-and-acceptance.svg)

Store the problem, the affected users or systems, the result you want, and who owns the decision. Include the constraints and the acceptance criteria. Acceptance criteria are conditions the result must meet. Give those criteria a revision so reviewers can see when someone changes them.

Take a change to an import screen. The goal can be to help users fix invalid rows without starting the import over. One acceptance criterion is that the screen preserves valid rows when a user corrects a bad one. That gives the agent a behavior to build and the reviewer a scenario to try.

### The candidate

The candidate is the exact set of changes under review. Its revision identifies the set the team plans to test or deploy. A commit is a saved revision in Git. A link to a PR helps you find the discussion. A commit ID tells you which version the reviewer saw.

Store the repositories, PR links, and exact commit IDs. Include the build outputs, deployment configuration, feature flags, and migrations that the change needs. A feature flag is a setting that controls when behavior is active. Identify each build output by its digest, a fingerprint of its contents.

Also record which components need to work together and in what order they can ship. If an agent updates one component, create a new candidate revision under the same change ID. Rerun the tests that cover the updated component or depend on it. Carry forward a result when its inputs and test conditions still match.

![Three pull requests contribute exact commits to one candidate revision. Review and tests cover that combination.](/articles/the-change-record/change-candidate.svg)

### Decisions and agent context

An agent session is the record of an agent’s work. A session can show why the agent chose an approach, which instructions it followed, or where someone corrected it. Those details matter when another agent resumes the work or when a reviewer needs to understand a choice.

![The agent session records the decision at step 24. The change record explains why the field stays and links to that step.](/articles/the-change-record/decision-context.svg)

Store the decisions that explain the candidate. Include who made each decision, what they considered, and which version of the relevant specification or instructions they used. Add a link to the relevant part of the session when you can. A single change can have several sessions, and a single session can contribute to several changes.

A session can explain why the agent kept an old API field or why it changed a requirement after feedback. I want to see that decision and the conversation that supports it. Keep full logs behind access controls and give them a retention period. They can contain source code, private data, and prompts that only some readers can see. [OpenTelemetry guidance on agent inputs and outputs](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md)

### Verification

Verification asks whether the candidate meets its stated requirements. A passing result means more when you can see which requirement the test covers. That matters when the same agent can write the implementation, write the tests, and summarize the result.

![An example test result links requirement V-02 to candidate revision 4, the combined preview environment, and the result of testing the screen against the API build.](/articles/the-change-record/verification-evidence.svg)

For each result, store the requirement ID, candidate revision, test name, tool or reviewer, environment, time, and outcome. Link to the test output. If a team skips a test, record the reason. Keep results from the author’s own tests and from any independent tests the reviewer runs. Preserve the result and its scope if the detailed output expires.

Say a new screen depends on a change to an API. A test of the screen can use a simulated response. A test of the API can evaluate the response it returns. I also want a result from running the screen against the exact API build that will ship with it. Record what each test covers so a reviewer can see which claims each result supports. [NASA on verification and validation](https://www.nasa.gov/reference/2-4-distinctions-between-product-verification-and-product-validation/)

### Validation

Validation asks whether the change solves the intended problem under real or representative conditions. An automated test can show that the import screen preserves valid rows. The team still needs to know whether users can find and fix the errors and finish their import.

![A user finds an invalid row, corrects it, and finishes the import. Observations from small files leave an open question about large files.](/articles/the-change-record/validation-in-use.svg)

Store the scenario you tried, the data or group of users it covers, and the expected and observed results. Include the starting measurement, the time window, and a link to the evidence. Tie each observation to a candidate revision and environment. Record open questions so the next reviewer knows what evidence to collect.

A preview environment lets someone try the import with a representative file. A canary is a release to a small part of production. It lets the team measure completion rates and how often people have to restart an import. If the first group uses only small files, record that before you use the result to approve a wider release. [Google SRE on canary releases](https://sre.google/workbook/canarying-releases/)

### Risk

Risk determines what evidence the team asks for and how it releases the change. Blast radius means the scope of a possible failure. The number of lines in a patch tells me little about how many stored records it can affect. Complexity also matters. A change across three services can require old and new versions to run together during the release.

![An illustrative group shows four users exposed in a limited rollout and all users exposed when the same flag is enabled broadly. Recovery must also consider work that users already started.](/articles/the-change-record/risk-blast-radius.svg)

Store the affected services, users, and data. For each main failure, record what can trigger it, who or what it affects, and how the team detects it. Describe the dependencies and mixed versions that make the change harder to assess. Include what you still need to learn. If you assign a risk level, record the reason and the reviewer who assigned it.

Recovery deserves a specific entry. A feature flag can stop new users from entering a workflow. Users who already started can still have work in progress. Record how to handle that work, what the team can restore, and how long recovery can take. Update the risk when more users gain access or when a step changes what the team can recover.

### Review, release, and outcome

The decision to merge and the decision to expose a change to users can happen days apart. One deployment can also carry several changes. You can deploy a build with a feature flag off, then turn it on for one group before expanding access. Each decision needs its own evidence.

![Verification supports candidate approval. Preview validation supports starting a canary. Canary results determine whether to expand exposure or pause and recover.](/articles/the-change-record/change-release-decisions.svg)

Store who or what approved each stage, the candidate revision, the target environment, and the version of the rules that applied. Record what you deployed, which users or systems saw it, and when. Keep the conditions for expanding, pausing, or reverting, along with the observed results. If someone grants an exception, keep their reason and the exact scope.

An authoring agent can assemble the record. A separate reviewer can read the original intent, examine the candidate, and run tests that the author missed. The pipeline can use that evidence to approve routine changes under rules the team sets. It can ask a person to decide when evidence is missing or recovery is uncertain. OpenAI reports using agent-to-agent review already. I want the decision itself to be readable six months later. [OpenAI’s account of agent-first development](https://openai.com/index/harness-engineering/)

## Where to store it

My starting point is one file for the record, with links to the original evidence. The file needs to work for a person reading it and for a tool deciding what to run next. The storage choice depends on who updates the record and how often.

![A file can suit one repo. A sidecar repo can hold a shared record across several repos. A delivery service can coordinate concurrent decisions. Git metadata can link commits to any of these.](/articles/the-change-record/storage-by-scope.svg)

### A file in the application repo

Keep a short Markdown or YAML file next to the code. Give each change its own ID and include that ID in the PR description. Let the test system write links to its results. This works well when one repo owns the change and a small team reviews it.

![The application repository contains its code, tests, and a change record. The pull request points to the record by change ID.](/articles/the-change-record/record-in-app-repo.svg)

For a one-line fix, the record can be the PR itself if it keeps the goal, the exact revision, and the relevant test result. A file helps when several PRs need to refer to the same record. If one change spans several repos, give one repo ownership of the record so each participant reads the same version.

### A separate Git repo for delivery records

Put each change record in its own directory in a separate repo. This is a sidecar repo, a repo that stores records alongside the code repos. Link the record to the exact commits and build outputs from each application. The delivery pipeline can write results back under the same change ID.

![The sidecar repo pins application commits and build outputs and links to evidence. The delivery pipeline reads the record and writes back its decisions.](/articles/the-change-record/change-sidecar-repo.svg)

This gives a team one place to review a cross-repo change and its history. It also gives the delivery team its own access rules. Set rules for concurrent updates so a later agent cannot replace a decision silently. Large traces and test outputs can stay in their own systems while the record keeps the evidence needed for review.

### Git metadata

Use a commit trailer for the change ID. A trailer is a structured line at the end of a commit message. For example, `Delivery-Change: CHG-042` lets someone find the record from a commit. If the team combines commits at merge, make sure that the final commit carries the ID.

![A commit trailer records the change ID in the commit message. A Git note can add a reference later. Both point to the same change history.](/articles/the-change-record/git-metadata-links.svg)

Git notes can attach extra data to a commit and leave its ID intact. A note can point to an agent session or a change record after the commit exists. The team needs to share the notes and handle commits that Git recreates during operations such as a rebase. I prefer trailers and notes as ways to find the record from Git history. The record itself can have its own revision and link to as many commits as the work needs. [Git trailers](https://git-scm.com/docs/git-interpret-trailers) · [Git notes](https://git-scm.com/docs/git-notes)

### A delivery service with evidence attached to builds

A delivery service can track the current state and store decisions as events. The build system can publish an attestation, a statement about a specific build output. For example, the statement can identify an image by digest and record which system ran its compatibility tests. The change record can link that evidence to the release decision.

![Build evidence identifies the exact image digest. Review approval identifies the candidate. Deployment results identify the environment. The service records these events and shows the current state.](/articles/the-change-record/delivery-service-events.svg)

This helps when several agents, repositories, and environments update the same record. A service can answer which changes are ready, which ones wait for evidence, and which ones production now runs. It costs more to build and operate. Start with Git. Add a service when the team needs those queries or needs to coordinate concurrent decisions. [in-toto Attestation Framework](https://github.com/in-toto/attestation/blob/main/spec/v1/statement.md)

## What the workflow needs beyond Git

Git can store the code, the intent, and the release plan. At the moment the pipeline enables a feature, it needs current facts. Which versions are running? What evidence covers those versions? Can the team still recover if the next group runs into trouble?

![Git holds the plan and links to exact builds. The delivery workflow also reads the versions and outcomes in production. It compares current evidence with release rules and records the decision.](/articles/the-change-record/delivery-beyond-git.svg)

That is where I think the software delivery workflow needs more than Git. It needs a system that can bring those facts together, apply the team’s rules, and record the decision. Git can be the place that system stores the record. The useful test is whether a reviewer can open it later and explain why the feature went live and what happened next.
