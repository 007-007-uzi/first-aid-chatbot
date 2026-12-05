# Carely — First Aid Chatbot

[![Deploy to GitHub Pages](https://github.com/007-007-uzi/first-aid-chatbot/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/007-007-uzi/first-aid-chatbot/actions/workflows/deploy-pages.yml)

A calm, responsive first-aid companion with an instant browser-based chat, quick topic prompts, and an at-a-glance first-aid library.

## Live URL

Expected URL after GitHub Pages is enabled: **https://007-007-uzi.github.io/first-aid-chatbot/**

The deployment is not live until the repository's Pages source is set to **GitHub Actions** in **Settings → Pages**. After that, pushes to `main` deploy automatically.

## Features

- Responsive layout for desktop, tablet, and mobile.
- Instant chat guidance for the first-aid topics in [`intents.json`](./intents.json).
- Quick-start prompts, a first-aid library, and emergency keyword handling.
- No sign-up, backend, external AI service, or API key. Messages are not saved or sent to a server.
- Accessible labels, keyboard-friendly controls, and reduced-motion support.

## Run locally

The chatbot fetches its topic data, so open it through a local web server rather than directly as a `file://` URL:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy

GitHub Actions deploys the static site to GitHub Pages on every push to `main`. In the repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** if it is not already configured.

## Important medical note

Carely provides general educational information only. It is not a medical professional, does not diagnose conditions, and cannot replace emergency services. For a life-threatening emergency, call your local emergency number immediately and follow the operator's instructions.
