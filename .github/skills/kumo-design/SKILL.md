---
name: kumo-design
description: Cloudflare Kumo design guidance for typography, spacing, icons, interaction states, and accessible UI.
---

# Kumo design

Source: [Cloudflare Kumo design skill](https://github.com/cloudflare/kumo/tree/main/skills/kumo-design).

Apply these rules when designing or reviewing this website. Keep its club-fair identity; do not copy Cloudflare product branding.

## Rules

1. **Use 14px for content.** Body text, buttons, data, and other interactables use 14px. Reserve 16px and above for headings and subheadings.
2. **Use sentence case for headings.** Do not uppercase or title-case headings; preserve product names.
3. **Do not adjust font tracking.** Avoid letter spacing overrides and tracking utility classes.
4. **Use moderate font weights.** Use semibold for headings and medium for emphasized inline text; avoid heavy bold styling.
5. **Keep related text close.** A title and its description should sit closer together than separate sections.
6. **Optically balance spacing.** Vertical spacing around text should usually be slightly tighter than horizontal spacing.
7. **Do not transition hover colors.** Hover color changes should happen immediately; animate only non-color properties when useful.
8. **Avoid borders combined with drop shadows.** Prefer a crisp border or ring; do not soften bordered cards with a shadow.
9. **Use concentric radii.** For nested borders, keep the outer radius equal to the inner radius plus the intervening padding.
10. **Align icons to the first line.** Inline icons should be text-sized and aligned with the first line when adjacent copy wraps.
11. **Reduce inline monospace size.** Use about 0.9em for code or identifiers embedded in larger text.
12. **Separate sticky elements.** Use a border to distinguish sticky headers from page content.
13. **Keep collapse content dimensions stable.** Closing animations should not cause inner content to resize or shift.
14. **Avoid nested surface cards.** Do not stack card components inside other card components.
15. **Keep dialogs mounted.** Toggle dialog visibility with its open state so close/open transitions remain available.

Kumo recommends `@phosphor-icons/react` as the icon peer dependency for its React components. Use its consistent icon family and align icons with nearby text.
