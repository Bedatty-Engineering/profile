---
locale: en
translationKey: owner-runners
pathSlug: developer-machine-ci-platform
title: "Developer-Machine CI Platform"
description: "A secure, resilient GitHub Actions platform that runs eligible pull request jobs on developers’ machines, with isolated single-use runners and automatic fallback to a central pool."
seo_title: "Developer-Machine CI Platform | Lucas Bedatty"
seo_description: "A GitHub Actions platform for secure ephemeral runners on developer machines, with layered policy, outbound-only control, and automatic fallback."
technologies:
  - Go
  - GitHub Actions
  - Scale-set API and JIT runners
  - Docker and sysbox
  - Lima and KVM/libvirt
  - nftables
  - Tailscale
  - Prometheus
  - Supply Chain Security
  - Platform Engineering
architecture_notes: "A central Go broker receives job demand through per-owner GitHub Actions scale sets, applies eligibility policy, issues single-use JIT configs, and owns fallback decisions. A Go controller inside a dedicated Lima or KVM VM claims work over outbound HTTPS and starts one isolated container per job. Runners receive no organization secrets, and denied, unavailable, or retried jobs return to the central pool."
---

# Developer-Machine CI Platform

Ephemeral, single-use GitHub Actions runners on the pull request author's own machine, with layered isolation, no secrets on the host, and automatic fallback to a central pool.

## Overview

Heavy CI lanes (unit tests, integration suites with many containers, determinism and custom checks) are the most expensive part of a pull request, and they queue on shared runners. At the same time, most engineers work on machines with idle CPU and memory while they wait for CI.

The shortcut, "I ran it locally, skip CI", trades auditable evidence for personal trust, which is not acceptable for financial software. This platform takes the other path: it runs the real CI job, in a clean and versioned environment, on the author's machine, and the result is still recorded by GitHub against the commit. Only first-attempt pull request runs from the author's own branches can reach their machine; re-runs, forks, other authors and every job that writes or needs a secret run on the central pool.

## Architecture and boundaries

The system has three components with strict responsibilities:

- **Central broker (Go).** One service for every owner. It listens to GitHub demand through the Actions scale-set API (one scale set per owner, no webhooks), applies the job policy, mints single-use JIT runner configs, and owns every fallback decision. It is the only component that holds GitHub administrative credentials.
- **Controller (Go).** Runs on the owner's machine inside a dedicated VM (Lima on Apple Silicon, KVM/libvirt on Linux). It heartbeats free slots, long-polls for claims, starts one container per job, reports the outcome, adopts its own containers after a restart and drains before shutting down.
- **Runner image.** A disposable container with its own Docker daemon (sysbox runtime), isolated from the host. It serves exactly one job and is destroyed. A job-started hook validates the job before its first step.

The controller only makes outbound HTTPS calls over a private overlay network; the broker never calls the machine, and the machine exposes no port.

```mermaid
flowchart TB
accTitle: Developer-machine CI architecture
accDescr: GitHub sends job demand to a central broker through per-owner scale sets. A controller on the owner's machine claims jobs over an outbound connection, receives a single-use JIT config and starts one isolated runner container per job. When the owner cannot take a job, the broker falls back to the central pool.
  subgraph github["GitHub"]
    direction TB
    pr["📦 Pull request run"]
    route["🧭 Route job<br/>reserve owner slots"]
    queue["⏳ Job demand<br/>per-owner scale set"]
  end
  subgraph central["Central services"]
    direction TB
    broker["🎛️ Broker (Go)<br/>policy · JIT · fallback"]
    pool["🖥️ Central runner pool<br/>ephemeral VMs"]
    mirror["🪞 Read-only image mirror"]
  end
  subgraph owner["Owner machine"]
    direction TB
    vm["🔒 Dedicated VM<br/>egress-filtered"]
    ctrl["🛰️ Controller (Go)<br/>heartbeat · claim · drain"]
    runner["🧪 Single-use runner<br/>container + own Docker"]
  end
  pr --> route --> queue --> broker
  ctrl -- "outbound only" --> broker
  broker -- "JIT config" --> ctrl
  ctrl --> runner
  vm --- ctrl
  mirror --> vm
  broker -- "fallback / spill" --> pool
```

## Job flow

Each pull request run follows a fixed sequence. Routing is an optimization: any failure on the path sends the job to the pool and never fails the run.

```mermaid
flowchart TB
accTitle: Job routing sequence
accDescr: A route job checks whether the PR author has a registered machine and reserves slots. The broker hands a JIT config to the controller, which runs one isolated container per job and reports back. Jobs that cannot be served in time go to the central pool.
  start["🔍 PR opened or updated"] --> check{"👤 Author has<br/>a registered machine?"}
  check -->|No| pool["🖥️ Central pool"]
  check -->|Yes| reserve["🎫 Reserve slots<br/>OIDC-authenticated"]
  reserve --> claim["📡 Controller claims<br/>long-poll"]
  claim --> jit["🔑 Single-use JIT config"]
  jit --> run["🧪 One container per job<br/>destroyed at the end"]
  run --> report["🧾 Result recorded<br/>in GitHub"]
  reserve -->|"no slot / machine down"| pool
```

1. Routing: a lightweight job on the pool checks whether the author owns a registered machine and reserves owner slots for eligible lanes, authenticating with the run's OIDC token.
2. Demand: GitHub assigns the job to the owner's scale set; the broker receives it through its scale-set session.
3. Claim: the controller long-polls the broker for work over an outbound connection.
4. Execution: the broker mints a single-use JIT config; the controller starts a fresh runner container with it.
5. Teardown: the runner serves one job and exits; the controller reports `started` and `finished` and the container is removed.

## Security model

The owner's machine runs pull request code, so the design treats it as untrusted, both for the organization and for the owner. Four layers decide what a machine may run, each covering what the previous one cannot:

- **Runner group (server side).** GitHub only routes jobs from selected repositories and selected reusable workflows to owner scale sets.
- **Broker policy.** Repository, event, workflow ref and run attempt are checked before a job is acquired; denied or unverifiable jobs fail closed.
- **Job-started hook.** Before the first step, the runner refuses forks, another author's pull request, re-runs and unlisted events.
- **Fallback.** A denied job is cancelled and re-run on the pool.

Credentials and data:

- **No secrets on the machine.** A routed job receives only its own short-lived `GITHUB_TOKEN`. Private Go modules are downloaded on the pool and handed over; build caches are warmed by a trusted process with a one-hour token and mounted read-only into jobs, so one pull request cannot poison the next.
- **Per-machine identity.** Each machine has its own bearer token, generated inside the VM during enrollment. Only its SHA-256 leaves the machine; the central side stores hashes only, and a token can see nothing outside its own scale set.
- **Network isolation.** Jobs reach the public internet but not the private network, the overlay network or cloud metadata (dedicated nftables rules). Only the container daemon reaches the image mirror.
- **Verified artifacts.** Images are pulled from a read-only mirror and checked against digests published with each release. Self-updates verify every downloaded file before running it.
- **Host protection.** The VM has no access to the owner's files, and jobs never see the host Docker socket.

## Resilience and fallback

GitHub Actions has no native fallback: a job whose label nobody serves can sit in the queue for up to 24 hours. The broker closes that gap:

- **Machine down.** No heartbeat and no active runner: queued jobs go to the pool immediately.
- **Queue timeout.** A job waiting longer than a configured limit goes to the pool, unless the owner is already working on that run.
- **Runner lost mid-job.** Laptops sleep, change networks or shut down. When the broker saw the runner disappear and no step failed on its own, only the lost jobs are re-run on the pool; a genuine test failure is never retried.
- **Start breaker.** After five consecutive container start failures, the controller stops claiming, advertises zero slots and probes its own health with exponential backoff before resuming.
- **Spillover.** When an owner is saturated, ephemeral pool VMs are registered into the same scale set and pick up the overflow, with no cancel and no re-run.

Every fallback re-run is a second attempt, which the routing rules always send to the pool. That prevents cancel/re-run loops on a broken machine and turns a flaky re-run into independent evidence.

## Self-service operations

- **One-line install.** A single command creates the VM, installs the container runtime and the controller, and joins the private network.
- **Approved enrollment.** The owner requests a machine, an administrator approves it, and a one-time code finishes enrollment. The token is born inside the VM.
- **Elastic capacity.** The owner chooses the number of slots and the resources per slot, and can resize later without reinstalling.
- **Diagnostics.** `status` and `doctor` commands check the VM, runtime, network and broker reachability and print the fix for each problem found.
- **Automatic updates.** The machine follows a version set centrally, waits for running jobs to finish and verifies the release before switching.
- **Multiple machines.** One owner can serve the same scale set from several machines (for example a Linux server and a laptop); losing one does not stop the others.
- **Hot reload.** New owners are added without restarting the broker.

## Results

Measured from the broker's own Prometheus metrics over a 48-hour window of normal work days, with 6 machines and 30 slots online:

- **~1,160 CI jobs and ~4,700 job-minutes** (about 78 runner-hours) executed on developer machines instead of paid hosted runners.
- **Queue wait:** p50 8 s, p95 19 s from assignment to start.
- **Runner start:** p50 2.5 s, p95 8 s from claim to an online runner, because there is no VM to boot.
- **Job duration:** p50 3.4 min, p95 11 min.
- **~60% of reserved lanes** were served by owners, and about 80 extra jobs were absorbed by spillover instead of waiting.
- **One fallback** in the window, a queue timeout, handled without human action.

### Cost impact

At managed-runner list prices (USD 0.008 per minute for 4 vCPU and 0.016 for 8 vCPU), those ~2,350 job-minutes per work day correspond to roughly **USD 400 to 850 per month** of avoided spend at the current adoption, on hardware the company already pays for. Against GitHub-hosted larger runners (USD 0.012 to 0.022 per minute), the same volume is worth roughly **USD 600 to 1,150 per month**.

The marginal cost of an extra slot is close to zero, so savings grow with adoption rather than with a bill: each new owner adds capacity instead of consuming it. Minutes moved off the central pool also free its capacity, which matters because the pool host was already running at its memory ceiling during peaks.

### Other benefits

- **Faster feedback.** Containers start in seconds and run on modern workstation CPUs, with no VM boot and no shared-pool queue.
- **Less pressure on shared capacity.** Heavy lanes leave the pool, so everyone else's jobs wait less.
- **Evidence preserved.** Every result is still a GitHub check tied to the commit, produced by a clean single-use runner, and any re-run lands on the central pool as independent evidence.
- **Supply-chain posture.** No organization secret, registry credential or admin token ever reaches a developer machine.

## Engineering trade-offs

The central constraint was using people's machines without turning them into an attack vector for the delivery pipeline. That drove the outbound-only design, single-use JIT runners, hashed per-machine tokens, read-only caches and the rule that any job which writes (comments, publishing, releases, anything with a secret) stays on the pool.

The second constraint was reliability on hardware that is not a server. Laptops sleep and drop networks mid-job, so fallback had to be a first-class part of the broker: deterministic signals from the broker, never a guess from logs, decide whether a job was lost or genuinely failed.

Environment parity between Apple Silicon, Linux x86 and the central pool required one container image per architecture, verified by digest, and CPU limits by cpuset rather than quota, so test scripts that read `nproc` behave the same everywhere. Finally, self-service onboarding and clear diagnostics were treated as product features: if adoption depends on someone from infrastructure, capacity stops growing with the team.

## Focus areas

- Go
- GitHub Actions
- Scale-set API and JIT runners
- Docker and sysbox
- Lima and KVM/libvirt
- nftables
- Tailscale
- Prometheus
- Supply Chain Security
- Platform Engineering
