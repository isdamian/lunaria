---
"@lunariajs/core": minor
---

Redesigns the default dashboard UI:

- Adds an overall completion summary and one compact row per locale with its percentage and pending files.
- Uses SVG icons for statuses by default.
- Keeps the header row and file column of the status by file table visible while scrolling.
- Improves the mobile layout and accessibility.
- Adds the `overview.summaryFormat` UI option.

Customization through `customCss`, slots, overrides and the `--ln-*` variables keeps working, but since the markup changed you may need to update:

- CSS selectors or overrides that rely on the previous class names and elements.
- Calls to `ProgressBar` that pass the `size` option, which no longer exists.
- Code that reads the `status.emoji*` options, which are now `undefined` unless configured. Use the `StatusIcon` component to render a status instead.

Custom `status.emoji*` values are still displayed in place of the icons.
