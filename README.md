# Meshy for OpenClaw

The [Meshy](https://www.meshy.ai) skill for OpenClaw: 3D generation and
3D printing in one skill, driven by the [Meshy CLI](https://github.com/meshy-dev/meshy-cli). It is
published on ClawHub as [Meshy 3D Agent](https://clawhub.ai/arlieeee/skills/meshy-3d-agent):

```bash
openclaw skills install @arlieeee/meshy-3d-agent
```

The skill needs Meshy CLI 1.x (1.2.0 or later) for Meshy API v2. It tells the agent to ask before
installing or upgrading the CLI globally or running a temporary npm package.
To update it yourself, run `npm install -g meshy-cli@1`
and check `meshy --version`. A browser login made with CLI 0.8 keeps working. An existing
`MESHY_API_KEY` is honoured but required only for Creative Lab products.

Before sending content to Meshy, the agent should tell you what it will send, where and why,
then wait for your explicit approval. Measuring a local file keeps it on your device.
Checking its printability in the cloud sends it to Meshy, even when the check is free.

With a browser login, CLI 1.2.0 can request download links when a task has none. On the Free
plan, generation can spend credits even if your plan or remaining downloads prevent you from
saving the model.
If a download is denied, keep the task ID. Generating the model again can cost more credits.

Versions up to 0.9.6 run on the Meshy API v1, whose generation endpoints stop working on
March 15, 2027. Update an installed copy before then:

```bash
openclaw skills update @arlieeee/meshy-3d-agent
```

On any other agent (Claude Code, Codex, Cursor, Hermes Agent and others), use the separate
generation and printing skills in [meshy-3d-agent](https://github.com/meshy-dev/meshy-3d-agent)
instead.

## Layout

- `skills/meshy-openclaw/SKILL.md` is written here: the security manifest, the first use and
  sign-in on OpenClaw, the Free plan download warning and the routing between digital assets
  and prints.
- `skills/meshy-openclaw/references/` is vendored from meshy-3d-agent's generation and printing
  skills, pinned by `package.json` `meshy.skills`. Sync applies OpenClaw's higher CLI minimum to
  the setup and printing instructions from 1.2.1. Change the references upstream, release
  meshy-3d-agent, then move the pin here and run `npm run sync`. CI checks the exact output.
- `package.json` `meshy.cli` is the CLI range the skill installs and `meshy.minCli` the oldest
  release it accepts. CI checks every documented command, its flags and its known values
  against both.

```bash
npm run sync                                          # copy from the pinned release
node scripts/sync-references.mjs --from ../meshy-3d-agent   # copy from a local checkout
npm run check                                         # references match the pin, SKILL.md is valid
npm test                                              # the reader of the documented commands

npm install --prefix /tmp/meshy-cli meshy-cli@1       # every documented command exists, offline
MESHY_CLI_BIN=/tmp/meshy-cli/node_modules/.bin/meshy npm run check:commands
```

## Releasing

Bump `version` in `package.json` and `CHANGELOG.md`, tag `vX.Y.Z`, then publish the tagged commit
to ClawHub:

```bash
npx clawhub publish skills/meshy-openclaw --slug meshy-3d-agent --name "Meshy 3D Agent" \
  --version X.Y.Z --source-repo meshy-dev/meshy-openclaw \
  --source-commit "$(git rev-parse vX.Y.Z^{commit})" --source-ref vX.Y.Z \
  --source-path skills/meshy-openclaw --changelog "…"
```

The new version stays hidden until ClawHub's scan passes; `npx clawhub inspect meshy-3d-agent`
then shows it as clean.

## License

[MIT-0](LICENSE)
