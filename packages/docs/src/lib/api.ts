// TypeDoc's JSON (only what the site reads): the exported declarations of a package's entry, their comments and types.

type CommentPart = { kind: 'text' | 'code' | 'inline-tag'; text: string };

type ApiComment = {
  summary?: CommentPart[];
  blockTags?: { tag: string; content: CommentPart[] }[];
};

type ApiType = {
  type: string;
  name?: string;
  target?: unknown;
  typeArguments?: ApiType[];
  types?: ApiType[];
  elementType?: ApiType;
  value?: unknown;
  operator?: string;
  declaration?: ApiDeclaration;
  queryType?: ApiType;
  objectType?: ApiType;
  indexType?: ApiType;
};

type ApiDeclaration = {
  id: number;
  name: string;
  kind: number;
  flags: { isOptional?: boolean; isReadonly?: boolean };
  comment?: ApiComment;
  children?: ApiDeclaration[];
  signatures?: ApiSignature[];
  parameters?: ApiDeclaration[];
  type?: ApiType;
  typeParameters?: { name: string }[];
  defaultValue?: string;
};

type ApiSignature = ApiDeclaration & { parameters?: ApiDeclaration[]; type?: ApiType };

type ApiProject = { name: string; children?: ApiDeclaration[] };

// An entry of a package (`@local/ui-elements/file-upload/react`) with its own declarations (not those it re-exports).
type ApiEntry = { path: string; declarations: ApiDeclaration[] };

// The Custom Elements Manifest (only what the site reads).
type ElementManifest = {
  modules: {
    declarations?: {
      name: string;
      customElement?: boolean;
      description?: string;
      attributes?: { name: string }[];
      events?: { name: string; description?: string }[];
      slots?: { name: string; description?: string }[];
      cssParts?: { name: string; description?: string }[];
    }[];
  }[];
};

type ElementDoc = NonNullable<ElementManifest['modules'][number]['declarations']>[number];

export type { ApiDeclaration, ApiEntry, ApiProject, ElementDoc };
export {
  anchorOf,
  commentHtml,
  entriesOf,
  isFunction,
  isMethod,
  isVariable,
  kebabOf,
  loadApi,
  loadElement,
  markdownHtml,
  propertiesOf,
  signatureHtml,
  tagHtml,
  typeHtml,
};

const KIND_MODULE = 2;
const KIND_VARIABLE = 32;
const KIND_FUNCTION = 64;
const KIND_REFERENCE = 4194304;

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The JSON of every package (`npm run api`: `.generated/api/<name>.json`), bundled at build time.
const PROJECTS = import.meta.glob<ApiProject>('../../.generated/api/*.json', { eager: true, import: 'default' });

function loadApi(name: string): ApiProject {
  const project = PROJECTS[`../../.generated/api/${name}.json`];

  if (project === undefined) {
    throw new Error(`No API data for "${name}" (npm run api).`);
  }

  return project;
}

const isFunction = (declaration: ApiDeclaration) => declaration.kind === KIND_FUNCTION;

// A constant (`const TextField = defineField(…)`): shown with its type, not as a type.
const isVariable = (declaration: ApiDeclaration) => declaration.kind === KIND_VARIABLE;

// A member whose type is a function (`checkValidity: () => boolean`).
const isMethod = (declaration: ApiDeclaration) =>
  declaration.type?.type === 'reflection' && declaration.type.declaration?.signatures !== undefined;

const kebabOf = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

// The entries of a package: one per module of TypeDoc's JSON (`index`: the package itself, `react`: `<package>/react`),
// or the package itself when it has one entry. Re-exports left out: they are documented where they are declared.
function entriesOf(project: ApiProject): ApiEntry[] {
  const children = project.children ?? [];
  const own = (declarations: readonly ApiDeclaration[]) =>
    declarations.filter((child) => child.kind !== KIND_REFERENCE);

  if (!children.some((child) => child.kind === KIND_MODULE)) {
    return [{ path: project.name, declarations: own(children) }];
  }

  // The package itself first (TypeDoc sorts the modules by name).
  const modules = [...children].sort((a, b) => Number(b.name === 'index') - Number(a.name === 'index'));

  return modules.map((module) => ({
    path: module.name === 'index' ? project.name : `${project.name}/${module.name.replace(/\/index$/, '')}`,
    declarations: own(module.children ?? []),
  }));
}

const ELEMENTS = import.meta.glob<ElementManifest>('../../.generated/cem/*/custom-elements.json', {
  eager: true,
  import: 'default',
});

// A custom element of a package from its Custom Elements Manifest: the class of the element type `type`, by the
// packages' naming (`FileUploadElement`, its class `FileUploadElementBase`). Only the documented events (the class's
// `@event` tags): the analyzer also finds the internal ones the code dispatches.
function loadElement(name: string, type: string): ElementDoc | undefined {
  const element = ELEMENTS[`../../.generated/cem/${name}/custom-elements.json`]?.modules
    .flatMap((module) => module.declarations ?? [])
    .find((declaration) => declaration.customElement === true && declaration.name === `${type}Base`);

  return element && { ...element, events: element.events?.filter((event) => event.description !== undefined) };
}

// A manifest's description (Markdown with code spans only) as HTML.
const markdownHtml = (text: string | undefined) =>
  escape(text ?? '').replace(/`([^`]+)`/g, '<code>$1</code>').replaceAll('\n', ' ');

// The id of a declaration's heading on the page.
const anchorOf = (name: string) => `api-${name.toLowerCase()}`;

// A comment's parts as HTML: text escaped, code as `<code>`, line breaks as spaces.
function partsHtml(parts: readonly CommentPart[] | undefined): string {
  return (parts ?? [])
    .map((part) =>
      part.kind === 'code'
        ? `<code>${escape(part.text.replace(/^`+|`+$/g, ''))}</code>`
        : escape(part.text).replaceAll('\n', ' ')
    )
    .join('');
}

const commentHtml = (comment: ApiComment | undefined) => partsHtml(comment?.summary);

// A block tag's text (`@throws`), or `''`.
const tagHtml = (comment: ApiComment | undefined, tag: string) =>
  partsHtml(comment?.blockTags?.find((block) => block.tag === tag)?.content);

// A type as HTML, its references to the package's own declarations as links.
function typeHtml(type: ApiType | undefined): string {
  if (type === undefined) {
    return 'unknown';
  }

  const nested = (
    inner: ApiType,
  ) => (['union', 'intersection'].includes(inner.type) ? `(${typeHtml(inner)})` : typeHtml(inner));

  switch (type.type) {
    case 'intrinsic':
      return escape(type.name ?? '');
    case 'literal':
      return escape(typeof type.value === 'string' ? `'${type.value}'` : String(type.value));
    case 'reference': {
      const name = escape(type.name ?? '');
      const link = typeof type.target === 'number' ? `<a href="#${anchorOf(type.name ?? '')}">${name}</a>` : name;
      const args = type.typeArguments === undefined ? '' : `&lt;${type.typeArguments.map(typeHtml).join(', ')}&gt;`;

      return `${link}${args}`;
    }
    case 'union':
      return (type.types ?? []).map(nested).join(' | ');
    case 'intersection':
      return (type.types ?? []).map(nested).join(' &amp; ');
    case 'array':
      return `${type.elementType === undefined ? 'unknown' : nested(type.elementType)}[]`;
    case 'typeOperator':
      return `${escape(type.operator ?? '')} ${typeHtml(type.target as ApiType)}`;
    case 'query':
      return `typeof ${typeHtml(type.queryType)}`;
    case 'indexedAccess':
      return `${typeHtml(type.objectType)}[${typeHtml(type.indexType)}]`;
    case 'reflection': {
      const declaration = type.declaration;
      const signature = declaration?.signatures?.[0];

      if (signature !== undefined) {
        return `(${parametersHtml(signature.parameters)}) =&gt; ${typeHtml(signature.type)}`;
      }

      return `{ ${
        (declaration?.children ?? [])
          .map((child) => `${escape(child.name)}${child.flags.isOptional ? '?' : ''}: ${typeHtml(child.type)}`)
          .join('; ')
      } }`;
    }
    default:
      return escape(type.type);
  }
}

function parametersHtml(parameters: readonly ApiDeclaration[] | undefined): string {
  return (parameters ?? [])
    .map((parameter) =>
      `${escape(parameter.name)}${parameter.flags.isOptional || parameter.defaultValue !== undefined ? '?' : ''}: ${
        typeHtml(parameter.type)
      }`
    )
    .join(', ');
}

// A function's signature: `createDatePicker(config?: DatePickerConfig): DatePicker`.
function signatureHtml(name: string, signature: ApiSignature): string {
  return `${escape(name)}(${parametersHtml(signature.parameters)}): ${typeHtml(signature.type)}`;
}

// The properties of a type: its own members, else those of the object types it is made of (`A & { … }`), each with a
// note where they come from (`Partial<DatePickerProperties>`).
function propertiesOf(declaration: ApiDeclaration): { from: string | undefined; properties: ApiDeclaration[] }[] {
  if (declaration.children !== undefined) {
    return [{ from: undefined, properties: declaration.children }];
  }

  const type = declaration.type;
  const parts = type?.type === 'intersection' ? type.types ?? [] : type?.type === 'reflection' ? [type] : [];

  return parts.flatMap((part) => {
    if (part?.type === 'reflection' && part.declaration?.children !== undefined) {
      return [{ from: undefined, properties: part.declaration.children }];
    }

    return part === undefined ? [] : [{ from: typeHtml(part), properties: [] }];
  });
}
