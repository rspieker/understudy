type ValueType =
  | 'undefined'
  | 'object'
  | 'boolean'
  | 'number'
  | 'string'
  | 'function'
  | 'symbol'
  | 'bigint'
  | 'array'
  | 'null'
  | 'date'
  | 'map'
  | 'set'
  | 'error'
  ;

type Detector = {
	name: ValueType;
	match: (input: unknown) => boolean;
};

function detector(name: ValueType, match: (input: unknown) => boolean): Detector {
  return { name, match };
}

function isInstanceOf(name: ValueType, ctor: abstract new (...args: any[]) => unknown): Detector {
  return detector(name, (input: unknown) => input instanceof ctor);
}

const detectors: Array<Detector> = [
	detector("array", (input: unknown) => Array.isArray(input)),
	detector("null", (input: unknown) => input === null),
	isInstanceOf("date", Date),
	isInstanceOf("map", Map),
	isInstanceOf("set", Set),
	isInstanceOf("error", Error),
];

export function getType(input: unknown): ValueType {
  const found = detectors.find(({ match }) => match(input));

  return found?.name ?? typeof input;
}
