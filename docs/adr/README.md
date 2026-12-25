# Architecture Decision Records

Each file here records one architecture decision and why it was made, so nobody has to guess or reopen it by accident.

## When to write one

Write an ADR when all three are true:

1. **Hard to reverse:** changing your mind later has a real cost.
2. **Surprising without context:** a future reader would ask "why did they do it this way?"
3. **A real trade-off:** there were genuine alternatives, and you picked one for specific reasons.

If the decision is still open, write it in [`drafts/`](../drafts/README.md) instead.

## How to write one

1. Take the highest number in this folder and add one, starting at `0001`.
2. Name the file `NNNN-short-title.md`, for example `0001-ui-framework.md`.
3. Start from this template. One paragraph is often enough:

```md
# Short title of the decision

What the context is, what we decided, and why.
```

Add these only when they help the reader:

- **Considered options:** alternatives worth remembering, and why they lost.
- **Consequences:** effects that are not obvious.

## Changing a decision

Keep the old ADR. Write a new one, then add `Superseded by ADR-NNNN` at the top of the old file.
