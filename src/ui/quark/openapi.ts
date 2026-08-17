// Minimal OpenAPI 3.0/3.1 types - just the subset we render. Not a full
// spec implementation; deliberately skips things like $ref resolution
// beyond one level, discriminators, etc.

export interface OpenApiDocument {
  openapi: string;
  info?: { title?: string; version?: string };
  paths: Record<string, Record<string, OperationObject>>;
  components?: { schemas?: Record<string, SchemaObject> };
}

export interface ParameterObject {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  description?: string;
  schema?: SchemaObject;
}

export interface SchemaObject {
  type?: string;
  format?: string;
  example?: unknown;
  properties?: Record<string, SchemaObject>;
  items?: SchemaObject;
  $ref?: string;
}

export interface RequestBodyObject {
  required?: boolean;
  content?: Record<string, { schema?: SchemaObject; example?: unknown }>;
}

export interface ResponseObject {
  description?: string;
  content?: Record<string, { schema?: SchemaObject; example?: unknown }>;
}

export interface MediaVariant {
  mediaType: string;
  schema?: SchemaObject;
  example?: unknown;
}

export interface EndpointResponse {
  status: string;
  description: string;
  content: MediaVariant[];
}

export interface EndpointPathSegment {
  key: string;
  kind: 'literal' | 'parameter';
  value: string;
}

export interface EndpointParameterGroups {
  path: ParameterObject[];
  query: ParameterObject[];
  header: ParameterObject[];
  cookie: ParameterObject[];
}

export interface OperationObject {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses?: Record<string, ResponseObject>;
}

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'options' | 'head';

export const HTTP_METHODS: HttpMethod[] = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

export interface Endpoint {
  key: string; // "METHOD /path" - used for history + identity
  method: HttpMethod;
  path: string;
  tag: string;
  summary: string;
  description?: string;
  parameters: ParameterObject[];
  parametersByLocation: EndpointParameterGroups;
  requestBody?: RequestBodyObject;
  requestContent: MediaVariant[];
  responses: Record<string, ResponseObject>;
  responseList: EndpointResponse[];
  pathSegments: EndpointPathSegment[];
}

export function endpointKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${path}`;
}

function groupParameters(parameters: ParameterObject[]): EndpointParameterGroups {
  return {
    path: parameters.filter((parameter) => parameter.in === 'path'),
    query: parameters.filter((parameter) => parameter.in === 'query'),
    header: parameters.filter((parameter) => parameter.in === 'header'),
    cookie: parameters.filter((parameter) => parameter.in === 'cookie'),
  };
}

function normalizeContent(content?: Record<string, { schema?: SchemaObject; example?: unknown }>): MediaVariant[] {
  return Object.entries(content ?? {}).map(([mediaType, value]) => ({
    mediaType,
    schema: value.schema,
    example: value.example,
  }));
}

function compareResponseStatus(left: string, right: string): number {
  const leftNumber = Number(left);
  const rightNumber = Number(right);
  const leftIsNumeric = Number.isFinite(leftNumber);
  const rightIsNumeric = Number.isFinite(rightNumber);

  if (leftIsNumeric && rightIsNumeric) return leftNumber - rightNumber;
  if (leftIsNumeric) return -1;
  if (rightIsNumeric) return 1;
  return left.localeCompare(right);
}

function normalizeResponses(responses: Record<string, ResponseObject>): EndpointResponse[] {
  return Object.entries(responses)
    .sort(([left], [right]) => compareResponseStatus(left, right))
    .map(([status, response]) => ({
      status,
      description: response.description ?? '',
      content: normalizeContent(response.content),
    }));
}

function splitPath(path: string): EndpointPathSegment[] {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment, index) => ({
      key: `${index}:${segment}`,
      kind: segment.startsWith('{') && segment.endsWith('}') ? 'parameter' : 'literal',
      value: segment,
    }));
}

export function parseSpec(doc: OpenApiDocument): Endpoint[] {
  const endpoints: Endpoint[] = [];

  for (const [path, pathItem] of Object.entries(doc.paths ?? {})) {
    for (const method of HTTP_METHODS) {
      const op = pathItem[method];
      if (!op) continue;

      const parameters = op.parameters ?? [];
      const responses = op.responses ?? {};

      endpoints.push({
        key: endpointKey(method, path),
        method,
        path,
        tag: op.tags?.[0] ?? 'default',
        summary: op.summary ?? op.operationId ?? path,
        description: op.description,
        parameters,
        parametersByLocation: groupParameters(parameters),
        requestBody: op.requestBody,
        requestContent: normalizeContent(op.requestBody?.content),
        responses,
        responseList: normalizeResponses(responses),
        pathSegments: splitPath(path),
      });
    }
  }

  return endpoints;
}

export interface EndpointGroup {
  id: string;
  tag: string;
  endpoints: Endpoint[];
}

export function groupId(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'default';
}

export function groupByTag(endpoints: Endpoint[]): EndpointGroup[] {
  const groups = new Map<string, Endpoint[]>();
  for (const ep of endpoints) {
    const list = groups.get(ep.tag) ?? [];
    list.push(ep);
    groups.set(ep.tag, list);
  }
  return Array.from(groups.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([tag, eps]) => ({
      id: groupId(tag),
      tag,
      endpoints: eps.toSorted((left, right) => left.path.localeCompare(right.path) || left.method.localeCompare(right.method)),
    }));
}
