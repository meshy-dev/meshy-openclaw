# Changelog

## [1.0.1] - 2027-01-02

### Changed

- Ask for explicit permission before installing or upgrading the global Meshy CLI or using
  a temporary npm package.
- Tell users which content goes to Meshy, where and why. Wait for consent before sending it,
  including during follow-ups and unattended work. Explain which operations stay local.

## [1.0.0] - 2027-01-02

Versions up to 0.9.6 run on the Meshy API v1, whose generation endpoints stop working on
March 15, 2027. Update before then.

### Changed

- The skill runs on the Meshy CLI 1.x (1.2.0 or later) and the Meshy API v2. A missing or older CLI
  is updated with `npm install -g meshy-cli@1`. A browser login made with CLI 0.8 keeps working.
- How the CLI is run (output, sign-in, credits, waiting, saving, recovery) comes from the meshy-cli
  skill the CLI carries, which the agent reads first.
- The references are vendored from meshy-3d-agent 1.2.1: current models and how to pair them by
  project, one-step text-to-3d, finishing for where the asset goes (size, origin, face count,
  format) with the file measured before it is handed over, sized multicolor prints, and defaults
  for runs where nobody can answer. SKILL.md no longer repeats limits of its own, and says to follow
  the API's answer, then `meshy schema`, where a reference differs.
- CLI 1.2.0 can request file links for a signed-in user when the task has none. The skill warns
  Free users before generation that it can spend credits even if the plan or download limit
  prevents saving the file. If a download is denied, the skill keeps the task ID and does not
  regenerate the model. If the task is gone, check the Meshy account on the web first.
- Creative Lab products take a Meshy API key instead of the browser login. The skill settles the key
  before the first Creative Lab command.
- The security manifest describes CLI 1.x: where the login and the journal of creates are kept,
  the programs the CLI starts, every host contacted, and what is sent. The optional environment
  variables are declared in the metadata.
- Waiting on a background command follows OpenClaw's current rules for subagents, isolated cron runs
  and hosts that cannot run a command in the background.

### Added

- CI checks every documented command, its flags and its known values against the Meshy CLI, without
  a login and without sending anything to Meshy.

## [0.9.6] - 2026-11-11

### Changed

- The skill moved here from meshy-3d-agent, so agents that install from that repository no longer
  pick up a third, combined copy of the generation and printing skills. The ClawHub listing and
  its install command are unchanged. The references are vendored from meshy-3d-agent 0.9.6:
  - A model from a description now starts with a recommended reference image, shown for
    approval before the model is built from it; text-to-3d stays available as the quicker
    alternative.
  - The skill text is shorter, without guidance that is not about Meshy.

Earlier versions are in the [meshy-3d-agent changelog](https://github.com/meshy-dev/meshy-3d-agent/blob/main/CHANGELOG.md).
