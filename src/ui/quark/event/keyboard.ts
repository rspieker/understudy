import { listen } from "./common";

type KeyboardEventKey = KeyboardEvent["key"];
type KeyboardKeyOptions = {
	[K in KeyboardEventKey]: (e: KeyboardEvent) => void;
};

export function listenForKeys(
	target: EventTarget,
	type: KeyboardEvent["type"],
	options: KeyboardKeyOptions,
) {
	return listen(target, type, (e: Event): void => {
		const event = e as KeyboardEvent;

		if (event.key in options) {
			options[event.key](event);
		}
	});
}

type KeyHandlerOptions<T extends EventTarget> = {
	[K in KeyboardEvent["key"]]: (target: T) => void;
};
export function createKeyHandler<T extends EventTarget>(
	options: KeyHandlerOptions<T>,
	normalize: (target: EventTarget | null) => T | null = (e) => e as T,
): EventListener {
	return (event: Event): void => {
		if (!(event instanceof KeyboardEvent)) return;

		const key =
			event.key in options ? (event.key as keyof typeof options) : null;
		const normal = normalize(event.target);

		if (!(normal && key)) return;

		event.preventDefault();
		options[key](normal);
	};
}
