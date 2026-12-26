# Design

Visual material for the project: images, brand and the design rules that people and AI coding agents should follow.

Create a subfolder when you have the first file for it.

| Folder | What goes in it | Examples |
|---|---|---|
| `media/` | Images about the repository or used in the documentation | Preview, Open Graph image, screenshots |
| `branding/` | Brand definition and the studies behind it | Color palette, logo, concepts |
| `conventions/` | Design rules to follow when building the interface | Spacing, typography, component states, tone of voice |
| `assets/` | Source files used by the app or the prototypes | Icons, illustrations, fonts |

## Guidelines

- Name files in lowercase with hyphens, and say what they show: `checkout-empty-cart.png`, not `image1.png`.
- Write conventions as rules someone can apply and check. Give the value and the reason: "Make touch targets at least 44 px, because smaller ones are easy to miss."
- Remove personal data from screenshots before you add them.
- Check that the license allows us to use any third-party font, icon or image, and note the source.

## Repository social preview

`media/social-preview.png` (1280 × 640) is the image GitHub shows when someone shares the repository link. It also opens the root README. Its source is `assets/social-preview.html`, which uses the drawings, logo and font from `site/`.

To change it, edit the HTML, open it in Chrome with a 1280 × 640 viewport at 1x scale, and capture the screenshot over the PNG. Then upload the PNG in the repository's **Settings → General → Social preview**, because GitHub does not read it from the code.

Interactive screens go in [`prototype/`](../prototype/README.md).
