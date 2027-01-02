# Drafts

The idea behind the project: architecture, design and decisions that are planned but may still change. Use these documents to understand the intent, not as a description of what is already built.

## Documents

Number the files in reading order (`01-architecture.md`, `02-features.md`) and list them here:

| Document | Read it to learn about |
|---|---|
| [revisao-vocabulario.md](revisao-vocabulario.md) (pt-BR) | The 27 starting words, how to run the review session, and the form for the review by two speech therapists, plus the new wording of the caregiver history screens and the first steps guide. The three newest words are in the app as **Proposed** |
| [validacao-de-som.md](validacao-de-som.md) (pt-BR) | How to test sound and response time on real devices, with a blank results table |
| [validacao-do-design.md](validacao-do-design.md) (pt-BR) | How to check the new design on real devices, with screen readers and with adults who have never seen the drawings, with blank results tables and what the simulator already showed. Uses [cenas-sem-rotulo.html](cenas-sem-rotulo.html) |
| [versoes-de-teste.md](versoes-de-teste.md) (pt-BR) | How to build and send test versions to TestFlight and Google Play, and how to check that an update keeps the data |
| [fichas-das-lojas.md](fichas-das-lojas.md) (pt-BR) | Store listing texts, answers for the privacy and children's forms, name check and points for legal review |
| [teste-com-familias.md](teste-com-familias.md) (pt-BR) | The four-week test with 5 to 8 families: invitation, conversation scripts, what to do when something fails, and how to decide |
| [termo-de-consentimento.md](termo-de-consentimento.md) (pt-BR) | Consent form for that test. Not to be used before legal review |

## Status labels

Mark each item with one of these labels:

| Label | Meaning | What you can do |
|---|---|---|
| **Decided** | Confirmed choice | Build on it |
| **Proposed** | Suggested, not confirmed | Confirm it before you build on it |
| **Open** | Needs a decision or a test | Don't assume an answer |

## Keeping drafts useful

- Give every new item a status label.
- Use the terms from the [glossary](../GLOSSARY.md).
- Edit the existing document when an idea changes, instead of adding a second version.
- When a decision meets the [ADR criteria](../adr/README.md), record it there and link to it from the draft.
- When a feature is built, update or remove its draft so the two don't disagree.
