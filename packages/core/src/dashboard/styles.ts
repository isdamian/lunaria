import { html } from './html.ts';

export const Styles = html`
	<style>
		:root {
			/** Fonts */
			--ln-font-fallback: -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif,
				Apple Color Emoji, Segoe UI Emoji;
			--ln-font-body: system-ui, var(--ln-font-fallback);
			--ln-font-mono: 'IBM Plex Mono', Consolas, 'Andale Mono WT', 'Andale Mono', 'Lucida Console',
				'Lucida Sans Typewriter', 'DejaVu Sans Mono', 'Bitstream Vera Sans Mono', 'Liberation Mono',
				'Nimbus Mono L', Monaco, 'Courier New', Courier, monospace;

			/* Light theme colors */
			--ln-color-white: #f9fafb;
			--ln-color-gray-1: #f3f4f6;
			--ln-color-gray-2: #e5e7eb;
			--ln-color-gray-3: #d1d5db;
			--ln-color-gray-4: #9ca3af;
			--ln-color-gray-5: #6b7280;
			--ln-color-gray-6: #4b5563;
			--ln-color-gray-7: #374151;
			--ln-color-black: #030712;
			--ln-color-blue: #3b82f6;
			--ln-color-orange: #f97316;
			--ln-color-purple: #a855f7;

			/** Contextual colors */
			--ln-color-background: var(--ln-color-white);
			--ln-color-link: var(--ln-color-blue);
			--ln-color-done: var(--ln-color-purple);
			--ln-color-outdated: var(--ln-color-orange);
			--ln-color-missing: var(--ln-color-gray-4);
			--ln-color-table-border: var(--ln-color-gray-3);
			--ln-color-table-background: var(--ln-color-gray-1);
		}

		@media (prefers-color-scheme: dark) {
			:root {
				/* Dark theme colors */
				--ln-color-white: #030712;
				--ln-color-gray-1: #111827;
				--ln-color-gray-2: #1f2937;
				--ln-color-gray-3: #6b7280;
				--ln-color-gray-4: #6b7280;
				--ln-color-gray-5: #9ca3af;
				--ln-color-gray-6: #e5e7eb;
				--ln-color-gray-7: #f3f4f6;
				--ln-color-black: #f9fafb;
				--ln-color-blue: #60a5fa;
				--ln-color-orange: #fb923c;
				--ln-color-purple: #c084fc;
			}
		}

		* {
			box-sizing: border-box;
			margin: 0;
			padding: 0;
		}

		html {
			background: var(--ln-color-background);
			scrollbar-gutter: stable;
		}

		body {
			color: var(--ln-color-black);
			font-family: var(--ln-font-body);
			font-size: 0.9375rem;
			font-variant-numeric: tabular-nums;
			line-height: 1.5;
			padding: 3rem 1.25rem;
		}

		main {
			max-width: 64rem;
			margin-inline: auto;
		}

		a {
			color: var(--ln-color-link);
			text-decoration: none;
		}

		a:hover {
			text-decoration: underline;
		}

		:focus-visible {
			outline: 2px solid var(--ln-color-link);
			outline-offset: 2px;
		}

		h1 {
			font-size: 2rem;
			line-height: 1.2;
			letter-spacing: -0.02em;
		}

		h2 {
			font-size: 1.125rem;
			margin-block: 3rem 0.75rem;
		}

		h2 a {
			color: inherit;
		}

		h3 {
			display: flex;
			align-items: center;
			gap: 0.4rem;
			font-size: 0.875rem;
			margin-block: 1.25rem 0.5rem;
		}

		ul {
			list-style: none;
		}

		.overview,
		.amount,
		.dir,
		.legend,
		.progress-counts,
		.missing-keys {
			color: var(--ln-color-gray-5);
			font-weight: normal;
		}

		.overview {
			margin-top: 0.5rem;
			font-size: 1.0625rem;
		}

		.overview strong {
			color: var(--ln-color-black);
		}

		.icon {
			width: 1rem;
			height: 1rem;
			flex: none;
			vertical-align: -0.15em;
		}

		.icon-done {
			color: var(--ln-color-done);
		}

		.icon-outdated {
			color: var(--ln-color-outdated);
		}

		.icon-missing {
			color: var(--ln-color-missing);
		}

		.locales {
			border-top: 1px solid var(--ln-color-gray-2);
		}

		.progress-details {
			border-bottom: 1px solid var(--ln-color-gray-2);
		}

		.progress-details > summary {
			display: grid;
			grid-template-columns: minmax(9rem, 14rem) 1fr 3.5rem 8rem;
			align-items: center;
			gap: 1.25rem;
			padding: 0.7rem 0.5rem;
			cursor: pointer;
			list-style: none;
		}

		.progress-details > summary::-webkit-details-marker {
			display: none;
		}

		.progress-details > summary:hover,
		.progress-details[open] > summary {
			background: var(--ln-color-table-background);
		}

		.locale-name::before {
			content: '';
			display: inline-block;
			width: 0.4rem;
			height: 0.4rem;
			margin-inline-end: 0.75rem;
			border: solid var(--ln-color-gray-4);
			border-width: 0 1.5px 1.5px 0;
			transform: rotate(-45deg);
			vertical-align: 0.1em;
		}

		[dir='rtl'] .locale-name::before {
			transform: rotate(135deg);
		}

		.progress-details[open] .locale-name::before {
			transform: rotate(45deg);
		}

		.progress-bar {
			display: flex;
			height: 0.5rem;
			border-radius: 1rem;
			overflow: hidden;
			background: var(--ln-color-gray-2);
		}

		.progress-bar > span {
			min-width: 2px;
		}

		.done-bar {
			background: var(--ln-color-done);
		}

		.outdated-bar {
			background: var(--ln-color-outdated);
		}

		.progress-percentage {
			font-weight: 600;
			text-align: end;
		}

		.progress-counts {
			display: flex;
			justify-content: flex-end;
			gap: 1rem;
		}

		.progress-counts > span {
			display: inline-flex;
			align-items: center;
			gap: 0.3rem;
			min-width: 3rem;
		}

		.visually-hidden {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.progress-files {
			padding-block-end: 1.25rem;
			padding-inline: 1.75rem 0.5rem;
		}

		.progress-files > p {
			padding-top: 1rem;
		}

		.file-list > li {
			padding-block: 0.3rem;
			border-bottom: 1px solid var(--ln-color-gray-1);
		}

		.file-row {
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			gap: 0.25rem 1rem;
		}

		.path {
			color: var(--ln-color-black);
			overflow-wrap: anywhere;
		}

		.actions {
			display: flex;
			flex-wrap: wrap;
			gap: 1rem;
		}

		.actions,
		.create-button,
		.missing-keys {
			font-size: 0.8125rem;
		}

		.missing-keys summary {
			cursor: pointer;
		}

		.missing-keys ul {
			padding-inline-start: 1rem;
			font-family: var(--ln-font-mono);
		}

		.section-head {
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			align-items: flex-end;
			gap: 0.5rem 1.5rem;
			margin-block: 3rem 0.75rem;
		}

		.section-head h2 {
			margin: 0;
		}

		.legend {
			font-size: 0.8125rem;
		}

		.table-wrapper {
			overflow: auto;
			max-height: 80vh;
			border: 1px solid var(--ln-color-gray-2);
			border-radius: 0.5rem;
		}

		.status-by-file {
			width: 100%;
			border-collapse: separate;
			border-spacing: 0;
			font-size: 0.8125rem;
		}

		.status-by-file th,
		.status-by-file td {
			padding: 0.5rem 0.35rem;
			text-align: center;
			border-bottom: 1px solid var(--ln-color-gray-1);
		}

		.status-by-file td {
			min-width: 2.5rem;
		}

		.status-by-file td .icon-done {
			opacity: 0.55;
		}

		.status-by-file th:first-child {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
			padding-inline: 0.875rem;
			text-align: start;
			font-weight: normal;
			border-inline-end: 1px solid var(--ln-color-gray-2);
		}

		.status-by-file tbody th {
			background: var(--ln-color-background);
		}

		.status-by-file thead th {
			position: sticky;
			top: 0;
			z-index: 2;
			white-space: nowrap;
			font-weight: 600;
			background: var(--ln-color-table-background);
		}

		.status-by-file thead th:first-child {
			z-index: 3;
			font-weight: 600;
		}

		.status-by-file tbody tr:hover > * {
			background: var(--ln-color-table-background);
		}

		.capitalize {
			text-transform: capitalize;
		}

		@media (max-width: 44rem) {
			body {
				padding-block: 1.5rem;
			}

			.progress-details > summary {
				grid-template-columns: 1fr auto;
				gap: 0.4rem 1rem;
			}

			.progress-details .progress-bar {
				grid-column: 1 / -1;
				grid-row: 2;
			}

			.progress-percentage {
				grid-column: 2;
				grid-row: 1;
			}

			.progress-counts {
				grid-column: 1 / -1;
				justify-content: flex-start;
				padding-inline-start: 1.15rem;
			}

			.progress-files {
				padding-inline-start: 0.5rem;
			}

			.status-by-file tbody .path {
				display: block;
				width: 38vw;
			}

			.status-by-file tbody .dir {
				display: block;
				font-size: 0.6875rem;
			}
		}
	</style>
`;
