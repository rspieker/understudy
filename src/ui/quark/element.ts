export type HTMLElementWithTagName<T extends HTMLElement['tagName']> = HTMLElement & { readonly tagName: T; };

export type SummaryElement = HTMLElementWithTagName<"SUMMARY">;

export function closest(from: HTMLElement, selector: string): HTMLElement | null {
	return from.closest(selector);
}

export function root(element: HTMLElement): HTMLElement | null {
	return closest(element, "[role=tree]");
}

export function perceivedPeer(
	element: HTMLElement,
	selector: string,
	relative: number,
): HTMLElement | null {
	const items = Array.from(
		root(element)?.querySelectorAll<HTMLElement>(selector) || [],
	);
	const index = items.indexOf(element);

	return items[index + relative] ?? null;
}
