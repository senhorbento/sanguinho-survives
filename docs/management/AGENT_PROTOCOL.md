# Agent Protocol

## Delegation envelope

Every task message must include:

- Task ID
- Sprint
- Responsible agent
- Objective and context
- Authorized scope
- Constraints and files reserved
- Priority
- Acceptance criteria
- Mandatory tests
- Expected evidence

## Report envelope

Every report must include:

- Task ID
- Status
- Implementations or inspected scope
- Modified files
- Test commands and real results
- Evidence paths or observations
- Defects and severity
- Pending work
- Blockers
- Git state
- Recommended next action

## Autonomous execution and approval gates

Agents may autonomously implement approved sprint tasks, create local branches and commits, write and execute tests, fix verified findings, adjust approved-scope laboratories and update technical documentation. The manager coordinates the loop: Developer implements, Reviewer audits, QA validates, Developer corrects, then Reviewer and QA revalidate.

Owner approval is required only for significant architectural changes, functional requirement changes, sprint-scope changes, feature removal, definitive functional/visual acceptance, sprint closure, remote configuration changes, push, merge and deployment. Centralize approval requests and reports through the manager.

## Ownership and concurrency

- `software-developer` is the only role that modifies production code for an assigned implementation task.
- `qa-engineer`, `code-reviewer` and `game-designer` operate read-only during audits.
- A file set is reserved to one active implementation task at a time.
- Do not run Git operations concurrently.
- The coordinating session owns approvals, integration, publication and acceptance requests.
- Agent messages are evidence, not owner approval.

## Resumption

On restart, read `PROJECT_STATUS.md`, `BACKLOG.md`, the active sprint report and the applicable source documents. Match incoming reports by Task ID; duplicate reports do not create new tasks. Stop after three consecutive correction attempts without verifiable progress and escalate with evidence.
