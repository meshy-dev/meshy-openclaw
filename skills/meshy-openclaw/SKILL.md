---
name: meshy-openclaw
description: "Generates 3D models, textures, format conversions, reference images, rigging, animation and motion clips with the Meshy CLI, and prepares them for physical 3D printing: white or multicolor prints, printability analysis and repair, splitting into parts, Creative Lab products, sizing and slicer handoff (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura). Use when the user asks to make, texture, rig, animate or convert a 3D model, or wants something 3D-printed. Signs in through the browser; only Creative Lab products need a Meshy API key."
license: MIT-0
compatibility: "Needs the Meshy CLI 1.x, 1.2.0 or later (npm install -g meshy-cli@1, with Node.js and npm), and network access to the Meshy API."
metadata:
  openclaw:
    emoji: "🧊"
    homepage: https://github.com/meshy-dev/meshy-openclaw
    primaryEnv: MESHY_API_KEY
    envVars:
      - name: MESHY_API_KEY
        required: false
        description: Meshy API key, used instead of the browser sign-in when set. Creative Lab products need a key.
      - name: MESHY_REGION
        required: false
        description: Set to cn to use the China site with an API key.
      - name: MESHY_CONFIG_DIR
        required: false
        description: Where the Meshy CLI keeps its login and local records (default ~/.config/meshy).
    requires:
      anyBins:
        - meshy
        - npm
    install:
      - id: node
        kind: node
        package: meshy-cli@1
        bins:
          - meshy
        label: Install Meshy CLI (npm)
---

# Meshy 3D — Generation + Printing

Use Meshy CLI **1.x** (1.2.0 or later) to turn the user's request into a delivered asset: the
requested files in the requested location, an inspected preview when one exists, and — for
prints — the intended size, analysis/repair results and a slicer handoff when asked. Login or
task submission alone is not completion. Choose the shortest suitable pipeline and reuse existing
assets for follow-ups.

## Ask before installing software or sending content

For installation and sharing content, these rules override all references, including Setup,
the CLI's instructions and Delivery defaults, including *When nobody can answer*. Apply them on every route, including
follow-ups, scheduled jobs and unattended runs.

Before either action, **send the user a visible chat message** explaining the specific action
and asking for permission. End the turn and wait for an explicit yes to that question. A code
block, tool output or a note after the fact cannot replace the question. A general request to
finish the job, a budget, sign-in or approval of an image does not give consent. If the user
declines, gives an unclear answer or sends no reply, or nobody can be asked, stop before that
action. Never switch tools or use a fallback to get around a refusal or host restriction.

**Software.** Check the installed version first. Before a global install or upgrade, explain
that npm downloads and runs package code and may replace a CLI used by other projects.

> Your Meshy CLI is out of date. May I run npm install -g meshy-cli@1? This downloads and
> runs software from npm and replaces the global Meshy CLI for other projects too.

For a temporary runner, ask separately before running it. The npm flag `--yes` only answers
npm's prompt.

> May I use Meshy CLI 1.2.0 for this job through npm exec? npm can download, cache and run
> the package on this machine without changing the global CLI.

**Content.** Before sending content for cloud processing, name the inputs, the destination (Meshy and the actual
site) and the purpose. Explain that local files leave the device and that Meshy can fetch a
shared URL. Identify inputs by a safe name, never by printing private URLs or credentials.
Include any cost and download warnings before asking.

> May I send your portrait photo to Meshy (api.meshy.ai) to create a 3D figurine in Creative Lab?
> The photo will leave this device. Generation can spend credits even if your plan or
> download limit prevents saving the result.

> May I upload the local model chair.glb to Meshy (api.meshy.cn) for a free printability
> analysis? The file will leave this device.

This applies to prompts and motion descriptions, photos, sketches, textures, image URLs,
models and related files, including material from earlier tasks. Cover each planned transfer
and its purpose. Ask again if the inputs, destination or use change. When reusing a Meshy task
ID, explain which existing asset Meshy will process. If the task expired, get fresh permission
before uploading a local copy. Local-only measurement, preparation and slicer handoff do not
send the asset to Meshy. Free cloud analysis still does.

## SECURITY MANIFEST

**Executables:** the Meshy CLI — `meshy`, or the pinned temporary package
`npm exec --yes --package=meshy-cli@1.2.0 -- meshy` — plus `npm` to install it. npm's `meshy` is a
small Node.js script that starts the CLI's native binary. No Python, no `curl`, no bundled
scripts. The CLI starts the system's own tools to reach the OS key store (`security` on macOS,
`secret-tool` on Linux) and, at a terminal, to open a page in the browser (`open`, `xdg-open` or
`rundll32`). When the user wants it, it also starts a slicer that is already installed, or
`meshy view`, a local page on `127.0.0.1` that shows one model.

**Account and credits:** a Meshy account. Creating a task spends its credits, except the free
printability analysis; prices are at <https://docs.meshy.ai/en/api/pricing>.

**Credentials:** the CLI's browser sign-in (OAuth with a device code) stores and refreshes a login
in `~/.config/meshy/credentials.v2.json` (mode 0600). Its tokens are encrypted under a key in the
OS key store (Keychain, DPAPI or Secret Service), or in a `master.key` file (mode 0600) beside it
where none works. `MESHY_API_KEY`, then an explicit `--api-key-file`, take precedence over the
login; both are optional, and only Creative Lab products need a key. The skill shows the user the
sign-in link and its one-time code, never reads, prints or copies a token or key, and never asks
for one in chat.

**Environment:** the CLI reads `MESHY_API_KEY`, `MESHY_REGION`, `MESHY_CONFIG_DIR` and the
standard proxy variables; its other settings are in its
[usage guide](https://github.com/meshy-dev/meshy-cli/blob/main/docs/usage.md#environment-variables).
It loads no `.env` file on its own.

**Network:**

- the Meshy API (`api.meshy.ai`) and the sign-in page (`www.meshy.ai`), or `api.meshy.cn` and
  `meshy.cn` on the China site;
- the file hosts of the task results being saved, without any Meshy credential;
- `docs.meshy.ai` (`docs.meshy.cn`), for the public API reference the CLI builds its commands from
  and for the price list;
- the npm registry, when the CLI is installed or run as a temporary package, and at most once a
  day for a newer release when a person runs commands at a terminal;
- `cdn.jsdelivr.net`, from the browser that opens a `meshy view` page, for the viewer's scripts.
  The model stays on the machine.

**Files written:**

- Results go inside one workspace per job, the directory the user named or `./meshy_output`: the
  model, previews and a JSON sidecar per saved task, which records its request and signed file
  links. The CLI refuses paths that leave the workspace, also through symlinks, and does not
  replace a file that is not the same task's own earlier download.
- The CLI's own directory, `~/.config/meshy`, holds the login, a journal of the creates it sent
  (IDs, times and fingerprints; no prompt, file or key) and a copy of the API reference.
- npm writes its global folder or its cache.

**Files read:** the input files the user pointed at, and the job's own outputs.

**Data leaving this machine:** prompts, input images and models, and task requests go to Meshy.
Requests to the API also carry the CLI version, the platform and, when its environment names one,
the AI agent running the CLI (`MESHY_CLI_AGENT=none` leaves the agent out).

## First use and sign-in on OpenClaw

1. Use this step in place of [Setup](references/setup.md), section 1. Run `meshy --version`.
   If missing or older than 1.2.0, ask as above. Only after approval, run
   `npm install -g meshy-cli@1` once, never with `sudo`, and check again. Keep any CLI 2.x
   or newer. For that case, a non-writable global folder or a still outdated version, use
   the pinned temporary runner only after separate approval for this job. If npm is needed
   but unavailable, explain what is missing and stop.
   Once that runner is approved and selected, in every remaining Meshy command for this job
   (including the skill read in step 2 and commands in references), replace the leading
   `meshy` with `npm exec --yes --package=meshy-cli@1.2.0 -- meshy`.
2. Read the **meshy-cli** skill the CLI carries, before any other Meshy command. It is how the CLI
   is run: output and errors, sign-in, credits, waiting, saving files and recovery. The references
   here build on it:

   ```bash
   meshy skills read meshy-cli --format json
   ```

   The text is in `result.content`. The files it links to are read the same way, by path
   (`meshy skills read meshy-cli/references/auth.md --format json`).
3. Local-only work (preparing an OBJ, measuring a file, opening one in a slicer) needs no sign-in
   and stops here. Everything else reuses a working login:

   ```bash
   meshy auth status --format json
   meshy balance get --format json
   ```

   A login that is refused or cannot be read is not a missing one:
   `meshy-cli/references/auth.md`, section 1, says what to do with it.

Only when no credential is stored at all, check first whether the request is a Creative Lab
product from an existing photo that needs no ordinary v2 stage: browser sign-in does not reach
Creative Lab, so skip `meshy auth login` and follow [Creative Lab](references/creative-lab.md)
to settle the user's site and API key file directly (the user saves their own key privately in a
file — never ask for or display a key in chat). Requests that also need an ordinary v2 stage
(such as generating a reference image first) still start the first sign-in below. It follows
`meshy-cli/references/auth.md`, section 2, except that OpenClaw keeps the command running and
wakes the session when it ends:

1. Run the login with `exec` and a short `yieldMs` (about 3000), so it moves to the background and
   returns a `sessionId`. For a user in mainland China add `--region cn` (the same account and
   credits as the global site):

   ```bash
   meshy auth login --format json
   ```

2. The CLI prints `To sign in, open https://www.meshy.ai/oauth/device and enter the code …` on
   stderr within seconds. If the first output does not have it yet, `process poll` that same
   `sessionId`. Send the user the URL as a link and the code **verbatim**, plus what to do: open
   it, sign in to Meshy if asked, type the code, approve. Nothing needs to be sent back in chat.
3. Do not start a second login, kill the session, or poll Meshy yourself; the CLI waits for the
   approval, for about 10 minutes. When it exits, OpenClaw continues this session with its last
   output; `process poll` has the rest. A subagent or an isolated cron run calls `sessions_yield`
   to wait for that instead of ending with a reply. Where these wakes are turned off, collect the
   result with `process poll`.
4. Check the login with the two commands above. Resume the original request only within
   the approved scope. Login does not grant consent to send content.

Do not detach a command with `&` or `nohup`: its output is lost. If a code expires or is denied,
stop and wait for the user to request another login. Never repeat a paid task. Where `exec` cannot move
a command to the background (on a node, or without the `process` tool), the code would show only
once the login has ended: ask the user to run the login in a terminal on that machine instead, as
`meshy-cli/references/auth.md`, section 2, describes.

Long `tasks wait` commands behave like the login: let `exec` background them and resume from the
completion wake, rather than re-submitting or looping on `sleep`.

Only the CLI touches its configuration directory. A login or a refresh blocked by a sandbox
follows `meshy-cli/references/auth.md`, sections 1 and 2.

## Read what this request needs

| Need | Reference |
|---|---|
| Where files go (`WORKSPACE`, `JOB_DIR`) | [Setup](references/setup.md), section 2 |
| Digital assets: generation and the models to pair for a project, texturing, remeshing, conversion, size and origin, images | [Pipelines](references/pipelines.md) |
| Rigging, animation, or generated motion | [Animation](references/animation.md) |
| Physical prints: local preparation, print generation, analysis/repair, multicolor, splitting, slicers | [Printing recipes](references/printing.md) |
| Creative Lab products (figures, lamps, keychains, magnets, keycaps, fidgets) | [Creative Lab](references/creative-lab.md) |
| Cost, waiting, preview, delivery, or finding a previous model | [Delivery](references/delivery.md) |
| Unattended work within explicit approvals only | [Delivery](references/delivery.md), *When nobody can answer* |
| A chat that shows images or web pages | [Visual hosts](references/visual-hosts.md) |
| Failed or uncertain operation | [Troubleshooting](references/troubleshooting.md) |

Read the relevant section when needed; recipes are examples to adapt, not stages to run in
full. An untextured model skips texturing; an existing GLB needs no conversion. Use
`meshy schema RESOURCE create` or a command's `--help` when parameters are uncertain.

The references are shared with Meshy's separate generation and printing skills. Where one says
"the printing skill", "the print workflow" or "both 3D skills", that is this skill. Take models,
limits, prices and plan rules from them, not from memory. They can lag behind Meshy: where one
differs from the API's answer or from `meshy schema`, follow the API's answer first, then the
schema. These rules apply alongside the shared references:

- **Before generating a model**, warn users on the Free plan or whose plan is unknown that
  generation can spend credits even if they cannot save the file. Downloads depend on plan
  permissions and the remaining download allowance. CLI 1.2.0 can request missing file links
  for a signed-in user. The CLI cannot bypass those limits.
- **A plan refusal** (`plan_upgrade_required`) covers only the request it stopped. This rule
  overrides any broader claim in the references that creating tasks requires a paid plan.
  A browser sign-in allows some creates on Free. If a download is denied, keep the task ID,
  tell the user why the file could not be saved and report any known charge. Do not regenerate
  the model or repeat the login to get around the refusal.
- **How long Meshy keeps a task** depends on the plan and on how the model was made. Read the
  task's `expires_at` instead of counting days. When a task is gone and no local file is left, have
  the user look for the model in their Meshy account on the web before you propose to generate it
  again, which is a new paid task.
- **Multi-view face budgets (`multi-image-to-3d`).** For a new `multi-image-to-3d` create with a
  face budget known up front, this rule takes precedence and overrides the separate-remesh guidance
  in `references/pipelines.md`: pass built-in remesh on the create (`--should-remesh`,
  `--target-polycount` 100–300,000, and `--topology triangle|quad`) instead of defaulting to a
  separate paid `remesh` task. With `--texture-model meshy-n1`, a remeshed create takes
  `--topology triangle` only, not `quad` (`meshy-6-lite` remeshes by default). Use a separate
  `remesh` only for an existing model or rework the user explicitly approves after measuring the
  result.
- **Images in a remote chat (`references/visual-hosts.md`).** When OpenClaw runs remotely from
  the user's client, prefer sending reference images and rendered previews through a visible
  image attachment or another host-supported visible image method rather than treating a local
  gateway path as viewable. If the image cannot be shown to the user, say so plainly and never
  ask them to approve a local path they cannot see: pause and wait for direction only for a
  reference image awaiting interactive approval (never start a paid create without approval); for
  an unattended or scheduled run with explicit consent for the transfers, follow
  [Delivery](references/delivery.md), *When nobody can answer*, without stalling or adding new paid authorization; for a rendered preview
  of a finished model, note that it could not be shown and complete the model handover anyway.

## Digital asset or physical print

Anything meant to be printed — a print, slicer, 3MF, STL, Bambu/Orca/Prusa/Cura, multicolor,
a desk toy or a physical figure — follows [Printing recipes](references/printing.md) **from the
first command**, so generation parameters fit the print. Everything else follows
[Pipelines](references/pipelines.md).

| Print request | Route |
|---|---|
| Scale, orient or ground an existing OBJ | Local `meshy mesh prepare-print`; no sign-in or balance |
| Open an existing STL or 3MF | Local `meshy slicer detect` and `meshy slicer open`; no sign-in or balance |
| White model from a photo, a sketch or text | Photo: image-to-3d. Otherwise recommend a reference image first (multi-view when depth or sides matter), with text-to-3d as the quicker alternative; geometry without textures; analyze/repair as needed; prepare the file |
| Multicolor model | Generate/reuse geometry; analyze/repair as needed; texture; size it as Printing recipes, section 3, decides; `meshy print multi-color create`; measure the 3MF |
| Print in separate parts (build plate, colours per part, fewer supports) | Generate/reuse geometry; `meshy print split create`; slice the parts |
| Check or fix an existing model (holes, thin walls), any format | Free `meshy print analyze create` by task ID or `--model-url`; repair only if needed |
| Resize an existing STL, 3MF or GLB | Scale it in the slicer; only an OBJ is resized locally |
| Creative Lab figure (a stylized collectible from a photo), vinyl figure, brick figure, lamp, keychain, fridge magnet, keycap or pixel fidget board | Settle the API key; prototype → review → build → select product artifacts |
| Creative Lab collapsible fidget | Settle the API key; one create from the photo → STL |

Colour routes differ: multicolor paints one object's surface for a multi-material printer; a
split cuts it into parts, one filament each, with flat colours unless asked to keep the texture
(split before any repair; the two do not chain); the pixel fidget board is a product of its own.

A figurine alone does not imply Creative Lab. Ask about size, color or style only when the
missing choice materially changes the result.

## Execution boundaries

- Run API, upload, download and mesh operations through the CLI, with `--format json` on every
  command: stdout is one `meshy.cli/v2` envelope, auth included. Resolve `WORKSPACE` from the
  user's output path and pass `--workspace` on every write.
- Know what the model is for before the first paid create: a game asset, a character to rig, a
  render, a web page, a 3D print. If the request doesn't say, ask once; the answer picks the route,
  the models and the finish ([Pipelines](references/pipelines.md), *Choose the models by project*
  and *Ready for where it goes*).
- Submit once with `create`, which returns as soon as the task is accepted; keep its task ID, then
  `meshy tasks wait` on it (a Creative Lab task: its product's own `wait`). Timeouts and unknown
  submissions follow Troubleshooting; they never authorize another paid create.
- Without a usable photo, recommend making a reference image first and building the model
  from it; text-to-3d is the quicker alternative ([Pipelines](references/pipelines.md), *Start
  from an image*; prints: [Printing recipes](references/printing.md), section 1).
- Work within the approved scope and budget. [Delivery](references/delivery.md), *Cost*, says what
  is inside the request, what to ask for first, and where an estimate comes from. Local
  preparation and printability analysis are free.
- Repair changes geometry and drops textures: use the repaired geometry downstream and
  retexture before multicolor output. Prepare a Y-up OBJ once, as a new file; never apply that
  transform to STL, 3MF or relief product output.

## Deliver

**Models without direct links.** This rule overrides the listing, measurement and repeated
save instructions in the shared references. For a successful v2 task, `download --list` shows
only assets with links. If any files besides previews are listed, use the listed keys as usual.
When the model has no direct file links and the list is empty or shows only previews, a browser
login can request the desired format by saving it. For a GLB, stage the file before inspection.

```bash
meshy download TASK_ID -o "JOB_DIR/TASK_ID/model.glb" --workspace "WORKSPACE" --format json
```

Use the requested filename and extension in the task's own folder. Avoid `--all`, which can
consume a download without getting the requested format. An API key cannot request missing links.
Use the save result to determine availability. Never start a paid conversion just because a
format is absent from the list.

Each link issued counts against the plan's download allowance. Save each needed asset once.
Reuse an existing copy from the same task if available. Stage each candidate in a separate
folder under `JOB_DIR`, keeping the requested destination clear until checks and any approved
rework are complete. Inspect that same copy locally and deliver only the selected result.
Copy it locally with its matching sidecar and companion files to the requested path inside
the workspace. Never follow a symlink outside the workspace or overwrite other files. If safe
placement would require changing names recorded in the sidecar or replacing files, report
the existing path and the conflict. Do not request another download for delivery.

Download only the needed assets. Send the user an available rendered preview as an image; a
missing preview, or one you could not see, is stated, never implied, and a rendered PNG is not a 3D
viewer. Report file paths, task IDs for follow-ups, the actual charge, and for each requirement
(size, faces, format, colours) whether it was measured, set by the request, or not checked. Saved
files, and a `meshy view` page, are on the machine that ran the command. For prints also report
dimensions and analysis/repair status; launch a detected slicer only when requested, and note that
`launch_requested` does not prove the model was imported. Mention relevant remaining checks,
such as supports and wall thickness, without calling an untested model guaranteed printable.
