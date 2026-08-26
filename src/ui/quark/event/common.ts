type EventListenerOrEventListenerObjectFor<E extends Event> =
	| ((event: E) => void)
	| { handleEvent(event: E): void };

function listener<E extends Event>(
	handler: EventListenerOrEventListenerObjectFor<E>,
): EventListener {
	return typeof handler === "object"
		? (event: Event): void => handler?.handleEvent?.(event as E)
		: (handler as EventListener);
}

export function listen<K extends string>(
	target: EventTarget,
	type: K,
	handler: EventListenerOrEventListenerObjectFor<
		K extends keyof GlobalEventHandlersEventMap ? GlobalEventHandlersEventMap[K] : Event
	>,
): () => void {
	const callback = listener(handler);

	target.addEventListener(type, callback);

	return () => {
		target.removeEventListener(type, callback);
	};
}
