# NVIDIA NCP-AIO Practice Simulator — R14.90

An unofficial, independent, offline browser-based practice simulator for the NVIDIA Certified Professional AI Operations (NCP-AIO) certification. It models selected Slurm, Kubernetes, NVIDIA GPU tooling and Base Command Manager workflows. It is not affiliated with NVIDIA, contains original practice scenarios rather than official exam items, and does not execute real infrastructure commands.

## Run locally

1. Extract the ZIP.
2. Open `static/index.html` in Chrome or Edge. No installation, server, internet connection, GPU or cluster is required.
3. Use the simulated terminal, `help`, `man`, and the YAML editor. Submit to assess final state.

## Contents

- 79 standalone practical labs (55 core labs and 24 additional labs).
- 50 knowledge practice questions and five timed full mock exams (150 knowledge question slots and 15 practical assessment slots).
- Blind troubleshooting scenarios integrated into mock exams; these are not a separate standalone practice menu.
- Browser-local progress, bookmarks, latest submitted exam results, and navigation preferences.
- An offline HTML app with separate CSS, scenario fixtures, command parsers, state transitions, reference help and graders.

## Storage and upgrade

Keep the same absolute `static/index.html` path, browser profile and file/HTTP origin. Back up the previous installation before replacing files. Browser localStorage is not stored inside this ZIP; behavior for file URLs depends on the browser. Private browsing, clearing site data or moving the file may lose access to previous records. A new submission replaces the previous result for that exam.

## Limitations

Finite simulation, not a general shell or full implementation of any vendor CLI. Practice scores and timing are not official NVIDIA grading criteria. Real deployment commands, compatibility and behavior must be checked against official documentation. Use fictional lab credentials only.

## Third-party notices

The bundled legacy terminal library is distributed with its original license in `THIRD_PARTY_LICENSE.txt`. Product names belong to their respective owners.

## Repository layout

```text
static/
  index.html       HTML entry point (open directly in a browser)
  css/             Stylesheets and terminal styles
  data/            Lab fixtures, internal troubleshooting scenarios and mock question data
  js/              Application, simulation engines, UI and reference help
    vendor/        Third-party terminal library
tests/            Optional browser smoke test
```

Scripts are classic JavaScript loaded in their original dependency order. Some legacy code uses shared globals; this is a source separation, not a rewrite into ES modules. Some scenario-specific fixtures remain alongside their engines. No build step or network fetch is needed. Keep the `static` directory intact. For optional tests, install Python Playwright and Chromium (`pip install playwright`, `playwright install chromium`), then run `python tests/smoke.py` from the repository root. These development dependencies are not required to use the app.

Personal result recovery and email contact were removed from this public edition. Review the source and choose a project license before public distribution.

The smoke test can use `MOCK_FILE_ORIGIN=1` to reassemble local assets in a restricted browser sandbox; this checks script order and startup but does not verify direct file loading or persistent browser storage.
