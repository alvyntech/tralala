# Diagrams

Diagrams that explain how the system works at a glance, for new developers and for people who don't write code.

## What to draw

Draw the parts that are complex or depend on something external:

| Type | Question it answers |
|---|---|
| Use case | Who uses the system, and to do what? |
| Application | What are the main parts, and how do they talk to each other? |
| Sequence | What happens, step by step, in one flow? |
| Domain | What are the main concepts, and how do they relate? |
| Database | What is stored, and how is it connected? |

## How to add one

1. Create one Markdown file per diagram, named after what it shows: `order-payment.md`.
2. Open with one or two sentences that explain the diagram in plain language.
3. Draw it in [Mermaid](https://mermaid.js.org) when possible. GitHub renders it, and changes show up in the diff.
4. If you use another tool, commit the editable source next to the exported image.

Example:

````md
# Paying for an order

The API creates the charge, and the payment provider confirms it later.

```mermaid
flowchart LR
    App --> API
    API -->|creates the charge| Provider[Payment provider]
    Provider -->|confirms payment| API
    API --> DB[(Orders)]
```
````

## Guidelines

- Keep one idea per diagram. Split it when it gets hard to read.
- Use the terms from the [glossary](../GLOSSARY.md).
- Update the diagram in the same change that makes it outdated.
- If it shows something not built yet, say so in the opening sentences.
