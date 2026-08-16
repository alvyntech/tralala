# Prototype

Interactive HTML prototypes, used to try out flows and screens before building them.

## Open it

Open `v0.html` in a browser. There is nothing to install.

`v0.html` is **v0** of Tralalá, a single-file prototype that came before the React Native app. It is kept as history; the current requirements are in [`prd-tralala-v6.md`](../prd-tralala-v6.md).

- **Covers:** tapping a card to speak its label, the sentence strip, the initial boards, and caregiver mode with daily usage records and CSV export.
- **Limits:** it speaks with the browser's own voice and keeps records only in that browser (`localStorage`). There is no account, backend or payment.

[`LEIA-ME-v0.md`](LEIA-ME-v0.md) (in Portuguese) explains how to use it and how to replace the drawings.

## Add or change screens

Prefer one file per route or screen, with `index.html` as the entry point that links to the others:

```
prototype/
├── index.html
├── login.html
├── signup.html
└── dashboard.html
```

These names are examples; use the app's real screens.

- Keep every page working when opened straight from disk, with no build step or server.
- Make the main path clickable from start to finish, including empty and error states that matter to the decision.
- Use made-up data. Never include real names, customer data or API keys.
- Use the terms from the [glossary](../GLOSSARY.md) in the interface.

## Prototype code is disposable

A prototype answers a question; it is not the start of the app. Once it has an answer, record it in [`drafts/`](../drafts/README.md), or in [`adr/`](../adr/README.md) if it is an architecture decision.
