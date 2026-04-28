<div align="center">

# ◬ &nbsp; CRUCIBLE

### *The honest framework migration tool*

<br>

[![Status](https://img.shields.io/badge/status-alpha-orange?style=flat-square)](#status)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#license)
[![Electron](https://img.shields.io/badge/Electron-32-47848F?style=flat-square&logo=electron&logoColor=white)](https://electronjs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![.NET](https://img.shields.io/badge/.NET-8-512BD4?style=flat-square&logo=.net&logoColor=white)](https://dotnet.microsoft.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

<br>

> **Convert what can be converted. Tell the truth about what can't.**

<br>

</div>

---

## What is Crucible?

**Crucible** is a desktop application that migrates entire projects between **similar frameworks** — like ASP.NET Core to Spring Boot, NestJS to Spring Boot, Django to Rails — by converting the code *you* wrote (controllers, entities, services, DTOs, validation, config) and producing an honest report of everything else that needs human attention.

It does **not** try to convert frameworks themselves. It maps your application code from one vocabulary to another, then tells you exactly which libraries to install and which patterns need manual rewriting.

<br>

## Why Crucible?

Every existing migration tool falls into one of two traps:

| Existing tools | The trap |
|---|---|
| Sintatic converters (Tangible, Sharpen) | Convert tokens. Result compiles but doesn't run as an app. |
| LLM-only translators (GPT-Migrate) | No determinism, no auditability, hallucinate framework code. |
| Same-stack upgraders (Amazon Q, Moderne) | Brilliant, but never cross-framework. |

Crucible takes a different bet: **frameworks that solve the same problem in similar ways have a finite, mappable surface area.** Map it once, deterministically, per pair — and let the human handle the rest with full context.

<br>

## Status

> **Alpha** — scaffold is complete, conversion pipeline is being wired up.

| Component | Status |
|---|---|
| Desktop shell (Electron + React + TypeScript) | Done |
| Multi-pair architecture (catalogs, IR, readers, writers) | Done |
| First catalog: ASP.NET Core ↔ Spring Boot | Annotations, types, idioms, warnings drafted |
| C# parser sidecar (.NET 8 + Roslyn) | Scaffolded, builds cleanly |
| Conversion orchestrator | Next up |
| Diff viewer (Monaco-based) | Planned |
| Validation (compile + run target project) | Planned |

<br>

## Architecture

```mermaid
flowchart LR
    UI[React UI<br/>Renderer]
    Main[Electron Main<br/>Process]
    Orch[Orchestrator<br/>core/orchestrator]
    IR[(Framework-neutral IR)]
    Reader[Reader Plugins<br/>per source language]
    Writer[Writer Plugins<br/>per target framework]
    Cat[Catalog YAMLs<br/>per pair]
    Sidecar[Roslyn Sidecar<br/>.NET 8]
    Store[(JSON Store)]

    UI <-->|IPC| Main
    Main --> Orch
    Orch --> Reader
    Reader --> Sidecar
    Reader --> IR
    IR --> Writer
    Writer --> Cat
    Main --> Store
```

The intermediate representation (`core/ir/types.ts`) is the contract: every reader emits it, every writer consumes it. Adding a new pair means writing one reader, one writer, and one catalog — nothing else changes.

<br>

## Supported pairs

| Pair | Direction | Status |
|---|---|:-:|
| ASP.NET Core 8 + EF Core | → Spring Boot 3.3 + JPA/Hibernate | experimental |
| NestJS 10 + TypeORM | → Spring Boot 3.3 + JPA | planned |
| Spring Boot | → ASP.NET Core | planned |
| Django | → Rails | planned |
| FastAPI | → Spring Boot | planned |

Pairs are intentionally limited to **frameworks that share architectural philosophy** (DI, MVC, ORM with annotations). Crucible refuses pairs whose models are too different (e.g., React → Angular).

<br>

## Quick start

### Prerequisites

- **Node.js 24+** (the LTS shipped via winget works)
- **.NET 8 SDK** (for the Roslyn sidecar)
- **Git**

> On Windows you can install both with one shot:
> ```powershell
> winget install -e --id OpenJS.NodeJS.LTS
> winget install -e --id Microsoft.DotNet.SDK.8
> ```

### Clone and install

```bash
git clone https://github.com/jardelva96/Crucible-.git
cd Crucible-
npm install
npm run sidecar:build
```

### Run in dev mode

```bash
npm run dev
```

The app opens with hot reload on the renderer and main process.

> If you launch from a VS Code terminal and Electron complains about `electron.app` being undefined, unset `ELECTRON_RUN_AS_NODE`:
> ```bash
> unset ELECTRON_RUN_AS_NODE && npm run dev
> ```

### Build a production bundle

```bash
npm run build          # bundles main, preload, renderer
npm run package:win    # produces a Windows installer in dist/
```

<br>

## Project structure

```
crucible/
├── electron/                    Main process + preload + IPC handlers
│   ├── main.ts                  App entry, BrowserWindow setup
│   ├── preload.ts               contextBridge → window.crucible API
│   └── ipc/
│       ├── index.ts             IPC handler registration
│       ├── project.ts           Project detection (csproj, package.json…)
│       ├── catalog.ts           Loads pair manifests
│       ├── migration.ts         Migration lifecycle
│       └── db.ts                JSON-backed local store
├── src/                         React renderer (Vite)
│   ├── App.tsx                  Router shell
│   ├── pages/
│   │   ├── Home.tsx             List of migrations
│   │   ├── NewMigration.tsx     Source pick + pair select + start
│   │   └── Review.tsx           Per-migration detail (diff viewer to come)
│   └── lib/ipc.ts               window.crucible typed wrapper
├── core/                        Framework-neutral migration engine
│   ├── ir/types.ts              Intermediate Representation (the contract)
│   ├── catalog/loader.ts        Reads pair YAMLs
│   ├── readers/                 (per source language — populated as pairs land)
│   └── writers/                 (per target framework)
├── sidecars/
│   └── csharp-parser/           .NET 8 + Roslyn → JSON IR via stdin/stdout
├── catalogs/
│   └── aspnet-spring/           First pair
│       ├── pair.yaml            Manifest
│       ├── annotations.yaml     [ApiController] → @RestController, …
│       ├── types.yaml           Guid → UUID, DateTime → LocalDateTime, …
│       ├── idioms.yaml          return Ok(x) → ResponseEntity.ok(x), …
│       └── warnings.yaml        Hangfire / Serilog / SignalR → manual steps
└── electron.vite.config.ts      Vite + electron-vite build config
```

<br>

## How a migration works

```
1. Detect       Crucible scans the source folder, identifies language,
                framework, version, and key dependencies.

2. Pick a pair  User chooses a target pair from the catalog
                (e.g. ASP.NET Core → Spring Boot).

3. Analyze      Dry-run estimates % automatic vs manual,
                lists detected components.

4. Convert      Reader → IR → Writer pipeline emits the target project.
                Direct mappings come from the catalog YAMLs.
                Items without 1:1 mapping are tagged in a report.

5. Review       Side-by-side diff viewer; accept / edit / reject per file.

6. Validate     Crucible runs the target project's build
                (mvn compile, dotnet build, …) and reports failures.

7. Report       Single document listing:
                - what was converted
                - which dependencies to add to pom.xml / package.json
                - which infra (auth, logging, jobs) needs manual setup
                - which patterns have no equivalent and need rewriting
```

<br>

## The catalog format

A pair lives in `catalogs/<pair-id>/` and consists of five YAML files:

```yaml
# pair.yaml
id: aspnet-spring
name: ASP.NET Core → Spring Boot
status: experimental
source: { framework: aspnet-core, version: "8.0" }
target: { framework: spring-boot, version: "3.3" }
```

```yaml
# annotations.yaml
"ApiController":  "@RestController"
"HttpGet":        "@GetMapping"
"FromBody":       "@RequestBody"
"Authorize":      "@PreAuthorize(\"isAuthenticated()\")"
```

```yaml
# warnings.yaml
- source: "Hangfire"
  reason: "No 1:1 equivalent. Spring options: @Scheduled or Quartz."
  suggestion: "quartz for persistence; @Scheduled for simple cron"
  install:
    - "org.springframework.boot:spring-boot-starter-quartz"
```

That's the whole contract. A new contributor adds a pair without touching TypeScript.

<br>

## Roadmap

- **v0.1** *(now)* — scaffold, multi-pair architecture, first catalog
- **v0.2** — orchestrator + reader/writer for ASP.NET Core → Spring Boot, end-to-end on a sample project
- **v0.3** — Monaco diff viewer + per-file accept/edit/reject
- **v0.4** — validation step (compile target project, report errors)
- **v0.5** — second pair (NestJS → Spring Boot), proves the architecture scales
- **v0.6** — LLM fallback (Claude) for trickier expressions, with prompt caching
- **v1.0** — installer, autoupdate, marketplace of community-contributed pairs

<br>

## Tech stack

| Layer | Choice |
|---|---|
| Desktop shell | Electron 32 |
| UI | React 18 + Vite 5 + TypeScript 5.6 |
| Bundler | electron-vite (main / preload / renderer in one config) |
| C# parsing | .NET 8 + Roslyn (Microsoft.CodeAnalysis.CSharp) |
| State | Local JSON store (no native deps) |
| LLM fallback (planned) | Anthropic SDK with prompt caching |
| Packaging | electron-builder |

<br>

## Contributing a new pair

1. Pick two frameworks with **similar architecture** (MVC + DI + ORM with annotations is the sweet spot).
2. Create `catalogs/<pair-id>/` with the five YAMLs above.
3. If the source language is new, add a sidecar parser under `sidecars/<lang>-parser/` and a reader under `core/readers/<lang>.ts`.
4. If the target framework is new, add a writer under `core/writers/<framework>.ts` that walks the IR and emits files.
5. Open a PR.

The IR (`core/ir/types.ts`) is the integration point. If your pair forces a change there, that's a signal it's worth discussing in an issue first.

<br>

## License

MIT — see [LICENSE](LICENSE).

<br>

<div align="center">

*Built with the conviction that a tool that admits its limits is more useful than one that hides them.*

<br>

**[Issues](https://github.com/jardelva96/Crucible-/issues) · [Discussions](https://github.com/jardelva96/Crucible-/discussions)**

</div>
