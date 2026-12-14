import type { Locale, LunariaConfig } from '../config/types.ts';
import type { LunariaStatus, StatusEntry } from '../status/types.ts';
import { createGitHostingLinks, stringFromFormat } from '../utils/utils.ts';
import {
	getCollapsedPath,
	getDashboardStatus,
	getLocalization,
	getMissingKeys,
	inlineCustomCssFiles,
	readAsset,
	toISODate,
} from './helpers.ts';
import { html } from './html.ts';
import { Styles } from './styles.ts';
import type { Dashboard, DashboardStatus, DashboardUi } from './types.ts';

export const Page = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, renderer } = config;

	const inlinedCssFiles = inlineCustomCssFiles(dashboard.customCss);

	return html`
		<!doctype html>
		<html dir="${dashboard.ui.dir}" lang="${dashboard.ui.lang}">
			<head>
				<!-- Built-in/custom meta tags -->
				${renderer.overrides.meta?.(config) ?? Meta(dashboard)}
				<!-- Additional head tags -->
				${renderer.slots.head?.(config) ?? ''}
				<!-- Built-in styles -->
				${Styles}
				<!-- Custom styles -->
				${
					inlinedCssFiles?.map(
						(css) =>
							html`<style>
							${css}
						</style>`,
					) ?? ''
				}
			</head>
			<body>
				<!-- Status icons referenced by the components -->
				${Sprite()}
				<!-- Built-in/custom body content -->
				${renderer.overrides.body?.(config, status) ?? Body(config, status)}
			</body>
		</html>
	`;
};

export const Meta = (dashboard: Dashboard): string => html`
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1" />
	<title>${dashboard.title}</title>
	<meta name="description" content="${dashboard.description}" />
	${dashboard.site ? html`<link rel="canonical" href="${dashboard.site}" />` : ''}
	<meta property="og:title" content="${dashboard.title}" />
	<meta property="og:type" content="website" />
	${dashboard.site ? html`<meta property="og:url" content="${dashboard.site}" />` : ''}
	<meta property="og:description" content="${dashboard.description}" />
	${Favicon(dashboard)}
`;

export const Favicon = (dashboard: Dashboard): string => {
	const { favicon } = dashboard;

	const svg = favicon?.inline ? readAsset(favicon.inline) : '';
	const inlineSvg = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

	const ExternalFavicon = favicon?.external
		? html`${favicon.external.map(
				(icon) => html`<link rel="icon" href="${icon.link}" type="${icon.type}" />`,
			)}`
		: '';

	const InlineFavicon = favicon?.inline ? html`<link rel="icon" href="${inlineSvg}" />` : '';

	return html`${ExternalFavicon} ${InlineFavicon}`;
};

export const Sprite = (): string => html`
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="0"
		height="0"
		aria-hidden="true"
		style="position:absolute"
	>
		<symbol id="ln-done" viewBox="0 0 16 16">
			<path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
		</symbol>
		<symbol id="ln-outdated" viewBox="0 0 16 16">
			<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6" />
			<path d="M8 5v3.3l2.2 1.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
		</symbol>
		<symbol id="ln-missing" viewBox="0 0 16 16">
			<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.4 1.92" />
		</symbol>
	</svg>
`;

/** Renders the icon of a status, or the custom emoji configured for it. */
export const StatusIcon = (ui: DashboardUi, type: DashboardStatus): string => {
	const emoji = {
		done: ui['status.emojiDone'],
		outdated: ui['status.emojiOutdated'],
		missing: ui['status.emojiMissing'],
	}[type];

	return emoji === undefined
		? html`<svg class="icon icon-${type}" aria-hidden="true"><use href="#ln-${type}" /></svg>`
		: html`<span aria-hidden="true">${emoji}</span>`;
};

/** Links to a source file, de-emphasizing its directory. */
export const FilePath = (href: string, path: string): string => {
	const nameStart = path.lastIndexOf('/') + 1;
	const dir = nameStart > 0 ? html`<span class="dir">${path.slice(0, nameStart)}</span>` : '';

	return html`<a class="path" href="${href}">${dir}${path.slice(nameStart)}</a>`;
};

/** Completion percentage, rounded down so that incomplete localizations never show 100%. */
function percentage(done: number, total: number) {
	return `${total > 0 ? Math.floor((done * 100) / total) : 0}%`;
}

export const Overview = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, locales } = config;

	const done = locales.reduce(
		(sum, { lang }) =>
			sum +
			status.filter((entry) => getDashboardStatus(getLocalization(entry, lang)) === 'done').length,
		0,
	);

	return html`
		<p class="overview">
			${stringFromFormat(dashboard.ui['overview.summaryFormat'], {
				'{percentage}': html`<strong>${percentage(done, status.length * locales.length)}</strong>`,
				'{files_amount}': status.length.toString(),
				'{locales_amount}': locales.length.toString(),
			})}
		</p>
	`;
};

export const Body = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, renderer } = config;

	return html`
		<main>
			${renderer.slots.beforeTitle?.(config) ?? ''}
			<h1>${dashboard.title}</h1>
			${Overview(config, status)}
			${renderer.slots.afterTitle?.(config) ?? ''}
			${renderer.overrides.statusByLocale?.(config, status) ?? StatusByLocale(config, status)}
			${renderer.slots.afterStatusByLocale?.(config) ?? ''}
			${renderer.overrides.statusByFile?.(config, status) ?? StatusByFile(config, status)}
			${renderer.slots.afterStatusByFile?.(config) ?? ''}
		</main>
	`;
};

export const StatusByLocale = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, locales } = config;

	return html`
		<h2 id="by-locale">
			<a href="#by-locale">${dashboard.ui['statusByLocale.heading']}</a>
		</h2>
		<div class="locales">
			${locales.map((locale) => LocaleDetails(config, status, locale))}
		</div>
	`;
};

export const LocaleDetails = (
	config: LunariaConfig,
	status: LunariaStatus,
	locale: Locale,
): string => {
	const { dashboard } = config;
	const { label, lang } = locale;

	const missingFiles = status.filter(
		(entry) => getDashboardStatus(getLocalization(entry, lang)) === 'missing',
	);
	const outdatedFiles = status.filter(
		(entry) => getDashboardStatus(getLocalization(entry, lang)) === 'outdated',
	);

	const doneLength = status.length - outdatedFiles.length - missingFiles.length;

	const count = (type: DashboardStatus, amount: number) =>
		html`<span title="${dashboard.ui[`status.${type}`]}">${StatusIcon(dashboard.ui, type)} ${amount.toString()}</span>`;

	return html`
		<details class="progress-details">
			<summary>
				<strong class="locale-name"
					>${stringFromFormat(dashboard.ui['statusByLocale.detailsTitleFormat'], {
						'{locale_name}': label,
						'{locale_tag}': lang,
					})}</strong
				>
				${ProgressBar(status.length, outdatedFiles.length, missingFiles.length)}
				<span class="progress-percentage">${percentage(doneLength, status.length)}</span>
				<span class="progress-counts" aria-hidden="true">
					${count('outdated', outdatedFiles.length)} ${count('missing', missingFiles.length)}
				</span>
				<span class="visually-hidden"
					>${stringFromFormat(dashboard.ui['statusByLocale.detailsSummaryFormat'], {
						'{done_amount}': doneLength.toString(),
						'{done_word}': dashboard.ui['status.done'],
						'{outdated_amount}': outdatedFiles.length.toString(),
						'{outdated_word}': dashboard.ui['status.outdated'],
						'{missing_amount}': missingFiles.length.toString(),
						'{missing_word}': dashboard.ui['status.missing'],
					})}</span
				>
			</summary>
			<div class="progress-files">
				${outdatedFiles.length > 0 ? OutdatedFiles(config, outdatedFiles, lang) : ''}
				${missingFiles.length > 0 ? MissingFiles(config, missingFiles, lang) : ''}
				${
					missingFiles.length === 0 && outdatedFiles.length === 0
						? html`<p>${dashboard.ui['statusByLocale.completeLocalization']}</p>`
						: ''
				}
			</div>
		</details>
	`;
};

const FilesHeading = (ui: DashboardUi, type: DashboardStatus, amount: number) => html`
	<h3>
		${StatusIcon(ui, type)}
		<span class="capitalize">${ui[`status.${type}`]}</span>
		<span class="amount">${amount.toString()}</span>
	</h3>
`;

export const OutdatedFiles = (
	config: LunariaConfig,
	outdatedFiles: LunariaStatus,
	lang: string,
): string => {
	const { dashboard } = config;

	return html`
		${FilesHeading(dashboard.ui, 'outdated', outdatedFiles.length)}
		<ul class="file-list">
			${outdatedFiles.map((entry) => {
				const missingKeys = getMissingKeys(getLocalization(entry, lang));

				return html`
					<li>
						<div class="file-row">${ContentDetailsLinks(config, entry, lang)}</div>
						${
							missingKeys.length > 0
								? html`
									<details class="missing-keys">
										<summary>${dashboard.ui['statusByLocale.missingKeys']}</summary>
										<ul>
											${missingKeys.map((key) => html`<li>${key}</li>`)}
										</ul>
									</details>
								`
								: ''
						}
					</li>
				`;
			})}
		</ul>
	`;
};

export const MissingFiles = (
	config: LunariaConfig,
	missingFiles: LunariaStatus,
	lang: string,
): string => {
	const { dashboard } = config;
	const links = createGitHostingLinks(config.repository);

	return html`
		${FilesHeading(dashboard.ui, 'missing', missingFiles.length)}
		<ul class="file-list">
			${missingFiles.map((entry) => {
				const localization = getLocalization(entry, lang);

				return html`
					<li>
						<div class="file-row">
							${FilePath(
								links.source(entry.source.path),
								getCollapsedPath(dashboard, entry.source.path),
							)}
							${
								localization
									? CreateFileLink(
											links.create(localization.path),
											dashboard.ui['statusByLocale.createFileLink'],
										)
									: ''
							}
						</div>
					</li>
				`;
			})}
		</ul>
	`;
};

export const StatusByFile = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, locales } = config;
	const { ui } = dashboard;

	return html`
		<div class="section-head">
			<h2 id="by-file">
				<a href="#by-file">${ui['statusByFile.heading']}</a>
			</h2>
			<p class="legend capitalize">
				${stringFromFormat(ui['statusByFile.tableSummaryFormat'], {
					'{missing_emoji}': StatusIcon(ui, 'missing'),
					'{missing_word}': ui['status.missing'],
					'{outdated_emoji}': StatusIcon(ui, 'outdated'),
					'{outdated_word}': ui['status.outdated'],
					'{done_emoji}': StatusIcon(ui, 'done'),
					'{done_word}': ui['status.done'],
				})}
			</p>
		</div>
		<div class="table-wrapper" role="region" aria-labelledby="by-file" tabindex="0">
			<table class="status-by-file">
				<thead>
					<tr>
						${[ui['statusByFile.tableRowFile'], ...locales.map(({ lang }) => lang)].map(
							(col) => html`<th scope="col">${col}</th>`,
						)}
					</tr>
				</thead>
				${TableBody(config, status)}
			</table>
		</div>
	`;
};

export const TableBody = (config: LunariaConfig, status: LunariaStatus): string => {
	const { dashboard, locales } = config;
	const links = createGitHostingLinks(config.repository);

	return html`
		<tbody>
			${status.map(
				(entry) => html`
					<tr>
						<th scope="row">
							${FilePath(
								links.source(entry.source.path),
								getCollapsedPath(dashboard, entry.source.path),
							)}
						</th>
						${locales.map(({ lang }) => TableContentStatus(config, entry, lang))}
					</tr>
				`,
			)}
		</tbody>
	`;
};

export const TableContentStatus = (
	config: LunariaConfig,
	entry: StatusEntry,
	lang: string,
): string => {
	const links = createGitHostingLinks(config.repository);
	const localization = getLocalization(entry, lang);
	const status = getDashboardStatus(localization);

	const href = !localization
		? null
		: localization.status === 'missing'
			? links.create(localization.path)
			: links.source(localization.path);

	return html`<td>${EmojiFileLink(config.dashboard.ui, href, status, lang)}</td>`;
};

export const ContentDetailsLinks = (
	config: LunariaConfig,
	entry: StatusEntry,
	lang: string,
): string => {
	const { dashboard } = config;
	const links = createGitHostingLinks(config.repository);
	const localization = getLocalization(entry, lang);

	const SourceLink = FilePath(
		links.source(entry.source.path),
		getCollapsedPath(dashboard, entry.source.path),
	);

	if (!localization || localization.status === 'missing') return SourceLink;

	const isMissingKeys = getMissingKeys(localization).length > 0;

	return html`
		${SourceLink}
		<span class="actions">
			${Link(
				links.source(localization.path),
				isMissingKeys
					? dashboard.ui['statusByLocale.incompleteLocalizationLink']
					: dashboard.ui['statusByLocale.outdatedLocalizationLink'],
			)}
			${Link(
				links.history(entry.source.path, toISODate(localization.git.latestTrackedCommit.date)),
				dashboard.ui['statusByLocale.sourceChangeHistoryLink'],
			)}
		</span>
	`;
};

export const EmojiFileLink = (
	ui: DashboardUi,
	href: string | null,
	type: DashboardStatus,
	lang?: string,
): string => {
	const label = lang ? `${lang}: ${ui[`status.${type}`]}` : ui[`status.${type}`];

	return href
		? html`<a href="${href}" title="${label}" aria-label="${label}">${StatusIcon(ui, type)}</a>`
		: html`<span role="img" title="${label}" aria-label="${label}">${StatusIcon(ui, type)}</span>`;
};

export const Link = (href: string, text: string): string => {
	return html`<a href="${href}">${text}</a>`;
};

export const CreateFileLink = (href: string, text: string): string => {
	return html`<a class="create-button" href="${href}">${text}</a>`;
};

export const ProgressBar = (total: number, outdated: number, missing: number): string => {
	const segment = (type: DashboardStatus, amount: number) =>
		amount > 0
			? html`<span class="${type}-bar" style="width:${((amount * 100) / total).toFixed(2)}%"></span>`
			: '';

	// Missing files are represented by the empty part of the track.
	return html`
		<span class="progress-bar" aria-hidden="true">
			${segment('done', total - outdated - missing)} ${segment('outdated', outdated)}
		</span>
	`;
};
