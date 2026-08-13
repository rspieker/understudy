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

const METHODS: HttpMethod[] = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

export interface Endpoint {
  key: string; // "METHOD /path" - used for history + identity
  method: HttpMethod;
  path: string;
  tag: string;
  summary: string;
  description?: string;
  parameters: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses: Record<string, ResponseObject>;
}

export function endpointKey(method: string, path: string): string {
  return `${method.toUpperCase()} ${path}`;
}

export function parseSpec(doc: OpenApiDocument): Endpoint[] {
  const endpoints: Endpoint[] = [];

  for (const [path, pathItem] of Object.entries(doc.paths ?? {})) {
    for (const method of METHODS) {
      const op = pathItem[method];
      if (!op) continue;

      endpoints.push({
        key: endpointKey(method, path),
        method,
        path,
        tag: op.tags?.[0] ?? 'default',
        summary: op.summary ?? op.operationId ?? path,
        description: op.description,
        parameters: op.parameters ?? [],
        requestBody: op.requestBody,
        responses: op.responses ?? {},
      });
    }
  }

  return endpoints;
}

export interface EndpointGroup {
  tag: string;
  endpoints: Endpoint[];
}

export function groupByTag(endpoints: Endpoint[]): EndpointGroup[] {
  const groups = new Map<string, Endpoint[]>();
  for (const ep of endpoints) {
    const list = groups.get(ep.tag) ?? [];
    list.push(ep);
    groups.set(ep.tag, list);
  }
  return Array.from(groups.entries()).map(([tag, eps]) => ({ tag, endpoints: eps }));
}
