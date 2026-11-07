import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Prisma } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..', '..', '..');

// Forbidden substrings in data field names (Prisma and OpenAPI schema properties).
// A field that contains any of these (case-insensitive) fails the PSEUDO-SCAN gate.
// Intent: prevent personal data fields (patient or user identity) from entering the schema.
export const FORBIDDEN_PATTERNS = [
  /name/i,
  /\bnom\b/i,
  /prenom/i,
  /\bcin\b/i,
  /birth/i,
  /naissance/i,
  /phone/i,
  /address/i,
];

// Technical fields that contain a forbidden substring but are not personal data.
export const ALLOWED_TECHNICAL = new Set([
  'macAddress',      // device hardware identifier, not a person's address
  'idempotencyKey',  // internal sync key
  'serialNumber',    // device serial, not personal
  'fistulaType',     // clinical classification, not personal identity
]);

export function isForbidden(fieldName: string): boolean {
  if (ALLOWED_TECHNICAL.has(fieldName)) return false;
  return FORBIDDEN_PATTERNS.some((re) => re.test(fieldName));
}

export function scanPrismaSchema(schema: string): string[] {
  const lines = schema.split('\n');
  const hits: string[] = [];
  for (const [i, line] of lines.entries()) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('model') ||
      trimmed.startsWith('enum') ||
      trimmed.startsWith('@') ||
      trimmed.startsWith('}') ||
      trimmed.startsWith('generator') ||
      trimmed.startsWith('datasource')
    ) {
      continue;
    }
    // A Prisma field line starts with an identifier followed by a type (the field name is the first token).
    const fieldName = trimmed.split(/\s+/)[0];
    if (isForbidden(fieldName)) {
      hits.push(`line ${i + 1}: ${line.trim()}`);
    }
  }
  return hits;
}

// Structural YAML keys that are part of the OpenAPI spec format for schema property definitions.
// Note: 'name' and 'in' are explicitly excluded here; they are keywords only in parameter objects,
// never valid structural keys under a 'properties:' mapping.
export const PROPERTY_STRUCTURAL_KEYS = new Set([
  'type', 'format', 'description', 'summary', 'operationId', 'required',
  'properties', 'items', 'schema', 'content', 'responses', 'requestBody',
  'parameters', 'example', 'enum', 'ref', '$ref', 'allOf', 'oneOf', 'anyOf',
  'nullable', 'default', 'minimum', 'maximum', 'minLength', 'maxLength',
  'pattern', 'additionalProperties', 'exclusiveMinimum', 'exclusiveMaximum',
  'multipleOf', 'uniqueItems', 'minItems', 'maxItems', 'minProperties',
  'maxProperties', 'readOnly', 'writeOnly', 'xml', 'examples', 'encoding',
  'headers', 'deprecated',
]);

function extractFlowProperties(line: string): string[] {
  const match = line.match(/properties:\s*\{(.*)\}/);
  if (!match) return [];
  const inside = match[1];
  const keys: string[] = [];
  let depth = 0;
  let currentKey = '';
  let inKey = true;

  for (let i = 0; i < inside.length; i++) {
    const char = inside[i];
    if (char === '{') {
      depth++;
      inKey = false;
    } else if (char === '}') {
      depth--;
      if (depth === 0) inKey = true;
    } else if (char === ',' && depth === 0) {
      inKey = true;
      currentKey = '';
    } else if (char === ':' && depth === 0 && inKey) {
      const key = currentKey.trim().replace(/^['"]|['"]$/g, '');
      if (key) keys.push(key);
      currentKey = '';
      inKey = false;
    } else if (inKey) {
      currentKey += char;
    }
  }
  return keys;
}

export function scanOpenApiYaml(yaml: string): string[] {
  const lines = yaml.split('\n');
  const hits: string[] = [];

  // Track nested properties blocks with their indentations
  const propertiesStack: { indent: number; propIndent?: number }[] = [];
  // Track parameters blocks separately
  const parametersStack: { indent: number }[] = [];

  for (const [i, line] of lines.entries()) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;

    const indent = line.match(/^(\s*)/)?.[1].length ?? 0;
    const trimmed = line.trim();

    // Reset stacks when indentation retreats past the block header
    while (propertiesStack.length > 0 && indent <= propertiesStack[propertiesStack.length - 1].indent) {
      propertiesStack.pop();
    }
    while (parametersStack.length > 0 && indent <= parametersStack[parametersStack.length - 1].indent) {
      parametersStack.pop();
    }

    // 1. Entering a properties block
    if (trimmed === 'properties:') {
      propertiesStack.push({ indent });
      continue;
    } else if (trimmed.startsWith('properties:')) {
      // Inline flow mapping, e.g. properties: { name: { type: string } }
      const flowKeys = extractFlowProperties(trimmed);
      for (const k of flowKeys) {
        if (!PROPERTY_STRUCTURAL_KEYS.has(k) && isForbidden(k)) {
          hits.push(`line ${i + 1}: ${trimmed}`);
        }
      }
      continue;
    }

    // 2. Entering a parameters block (separate context)
    if (trimmed === 'parameters:') {
      parametersStack.push({ indent });
      continue;
    } else if (trimmed.startsWith('parameters:')) {
      // Flow parameters, e.g. parameters: [{ name: patientName, in: query }]
      const paramMatches = trimmed.matchAll(/name:\s*['"]?([a-zA-Z0-9_$]+)['"]?/g);
      for (const m of paramMatches) {
        if (isForbidden(m[1])) {
          hits.push(`line ${i + 1}: parameter name "${m[1]}" is forbidden: ${trimmed}`);
        }
      }
      continue;
    }

    // 3. Inside a parameters block: 'name' and 'in' are keywords of the parameter object
    if (parametersStack.length > 0) {
      const paramMatch = trimmed.match(/^(?:-\s*)?name:\s*['"]?([a-zA-Z0-9_$]+)['"]?/);
      if (paramMatch) {
        const paramName = paramMatch[1];
        if (isForbidden(paramName)) {
          hits.push(`line ${i + 1}: parameter name "${paramName}" is forbidden: ${trimmed}`);
        }
      }
    }

    // 4. Inside a properties block: keys at propIndent are property names
    if (propertiesStack.length > 0) {
      const top = propertiesStack[propertiesStack.length - 1];
      if (indent > top.indent) {
        if (top.propIndent === undefined) {
          const keyMatch = trimmed.match(/^['"]?([a-zA-Z_$][a-zA-Z0-9_$]*)['"]?:/);
          if (keyMatch) {
            top.propIndent = indent;
          }
        }
        if (indent === top.propIndent) {
          const keyMatch = trimmed.match(/^['"]?([a-zA-Z_$][a-zA-Z0-9_$]*)['"]?:/);
          if (keyMatch) {
            const key = keyMatch[1];
            if (!PROPERTY_STRUCTURAL_KEYS.has(key) && isForbidden(key)) {
              hits.push(`line ${i + 1}: ${trimmed}`);
            }
          }
        }
      }
    }
  }

  return hits;
}

describe('[PSEUDO-SCAN] No PII field names in schema or API contract', () => {
  it('[PSEUDO-SCAN] Prisma schema contains no forbidden field name', () => {
    const schema = readFileSync(
      join(repoRoot, 'apps/api-nestjs/prisma/schema.prisma'),
      'utf-8',
    );
    expect(scanPrismaSchema(schema)).toEqual([]);
  });

  it('[PSEUDO-SCAN] Prisma DMMF contains no forbidden field name', () => {
    const hits: string[] = [];
    for (const model of Prisma.dmmf.datamodel.models) {
      for (const field of model.fields) {
        if (isForbidden(field.name)) {
          hits.push(`model ${model.name}.${field.name}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('[PSEUDO-SCAN] OpenAPI yaml contains no forbidden field name', () => {
    const yaml = readFileSync(
      join(repoRoot, 'pre-dev/05-api-contracts/openapi.yaml'),
      'utf-8',
    );
    expect(scanOpenApiYaml(yaml)).toEqual([]);
  });

  it('[PSEUDO-SCAN] scanner fails on in-memory OpenAPI schema containing properties: { name: { type: string } }', () => {
    const inlineYaml = 'properties: { name: { type: string } }';
    const inlineHits = scanOpenApiYaml(inlineYaml);
    expect(inlineHits.length).toBeGreaterThan(0);
    expect(inlineHits.some((h) => h.includes('name'))).toBe(true);

    const blockYaml = `
components:
  schemas:
    Sample:
      type: object
      properties:
        name:
          type: string
`;
    const blockHits = scanOpenApiYaml(blockYaml);
    expect(blockHits.length).toBeGreaterThan(0);
    expect(blockHits.some((h) => h.includes('name'))).toBe(true);
  });

  it('[PSEUDO-SCAN] scanner fails on in-memory Prisma schema with forbidden field name firstName', () => {
    const badPrisma = `
model Patient {
  id        String   @id @default(uuid())
  firstName String
}
`;
    const hits = scanPrismaSchema(badPrisma);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.includes('firstName'))).toBe(true);
  });
});
