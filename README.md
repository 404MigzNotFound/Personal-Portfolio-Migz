# Integration Command Center

A personal portfolio by Miguel Karlo Albaniel. Walk through an Apple device rollout, inspect an attendance request, or repair a simulated network. The courtyard is built in Three.js. Navigation and the project exercises use HTML and JavaScript.

[**Open the courtyard**](https://404migznotfound.github.io/Personal-Portfolio-Migz/) · [Low-data version](https://404migznotfound.github.io/Personal-Portfolio-Migz/?lite=1) · [Résumé](https://404migznotfound.github.io/Personal-Portfolio-Migz/resume/) · [Work samples](https://404migznotfound.github.io/Personal-Portfolio-Migz/samples/)

[![Browser checks and deployment](https://github.com/404MigzNotFound/Personal-Portfolio-Migz/actions/workflows/deploy.yml/badge.svg)](https://github.com/404MigzNotFound/Personal-Portfolio-Migz/actions/workflows/deploy.yml)

[![Interactive portfolio preview](portfolio.jpg)](https://404migznotfound.github.io/Personal-Portfolio-Migz/)

## Choose a tour

| Role | What to try |
| --- | --- |
| [Integration engineer](https://404migznotfound.github.io/Personal-Portfolio-Migz/#role/integration) | Follow an app assignment and diagnose a sign-in problem. |
| [Full-stack developer](https://404migznotfound.github.io/Personal-Portfolio-Migz/#role/development) | Retry a check-in, inspect the result and run the project experiments. |
| [IT support](https://404migznotfound.github.io/Personal-Portfolio-Migz/#role/support) | Work through a missing app ticket. |
| [Solutions engineer](https://404migznotfound.github.io/Personal-Portfolio-Migz/#role/solutions) | Review the pilot scope, demo and handover. |

All practice records and client scenarios are fictional. Project previews are isolated from production systems.

### Try the caption editor

[Shift a four-second selection](https://404migznotfound.github.io/Personal-Portfolio-Migz/#projects/splicewing) across a caption. The timeline shows what survives the trim. [Open Splicewing](https://404migznotfound.github.io/splicewing/) to use your own video.

## Design decisions

The reader needs working links and selectable content even on a phone without a usable graphics context. [The navigation module](journal.js) resolves each route independently of the renderer. Each drawer loads its own controller. Switching views retires the previous request so a slower import cannot replace the latest selection.

```mermaid
flowchart TD
  R[URL or station] --> J[HTML navigation]
  J --> P[Project previews]
  J --> L[Rollout and ticket simulations]
  J --> D{Rendering mode}
  D -->|Still or data saver| S[Static courtyard]
  D -->|Auto or selected quality| G[Three.js stage]
  G -->|Graphics unavailable| S
```

Choose **Still** in Graphics quality to bypass 3D assets on a slow connection. To compare the rendering cost on your device, open [Portfolio](https://404migznotfound.github.io/Personal-Portfolio-Migz/#projects/portfolio) and inspect performance. The frame rate reflects the current device.

## Development

Run `python -m http.server 8000` in the repository root. Open [localhost](http://localhost:8000/). The 3D scene uses Three.js from jsDelivr. The still view, exercises and résumé use local assets.

Use Node 24 and Chrome to run the same checks as CI.

```sh
npm install --prefix ../portfolio-checks --ignore-scripts playwright-core@1.58.2
NODE_PATH=../portfolio-checks/node_modules CHROME_BIN="$(command -v google-chrome)" node --test tests/*.cjs
```

For navigation changes, include the starting URL and test the narrow layout. The Pages workflow checks the five previews and deliberately blocks the graphics CDN to exercise the fallback. Successful main deployments publish the newest [changelog entry](CHANGELOG.md) once per version.
