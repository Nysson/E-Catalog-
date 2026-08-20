#!/usr/bin/env node
/**
 * `lib/supabase/database.types.ts` faylini bazadan introspeksiya qilib yozadi.
 *
 * Rasmiy yoʻl — `pnpm db:types` (Supabase CLI), ammo u Docker talab qiladi.
 * Bu skript faqat `psql` ga tayanadi, shuning uchun CI va Docker'siz muhitda
 * ham ishlaydi. Natija Supabase CLI chiqaradigan format bilan mos.
 *
 *   PGHOST=/tmp PGPORT=5433 PGUSER=postgres DB_NAME=stroydom_local \
 *     node scripts/gen-db-types.mjs
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const DB_NAME = process.env.DB_NAME ?? 'stroydom_local';
const OUT = new URL('../lib/supabase/database.types.ts', import.meta.url);
const SEP = '<|>';

function query(sql) {
  const out = execFileSync('psql', ['-d', DB_NAME, '-tA', '-F', SEP, '-c', sql], {
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => line.split(SEP));
}

const SCALARS = {
  uuid: 'string',
  text: 'string',
  citext: 'string',
  varchar: 'string',
  bpchar: 'string',
  bool: 'boolean',
  int2: 'number',
  int4: 'number',
  int8: 'number',
  float4: 'number',
  float8: 'number',
  numeric: 'number',
  json: 'Json',
  jsonb: 'Json',
  timestamptz: 'string',
  timestamp: 'string',
  date: 'string',
  time: 'string',
  tsvector: 'unknown',
};

const enumRows = query(`
  select t.typname, e.enumlabel
  from pg_type t
  join pg_enum e on e.enumtypid = t.oid
  join pg_namespace n on n.oid = t.typnamespace
  where n.nspname = 'public'
  order by t.typname, e.enumsortorder;
`);

const enums = new Map();
for (const [name, label] of enumRows) {
  if (!enums.has(name)) enums.set(name, []);
  enums.get(name).push(label);
}

// Domenlar (masalan `slug`) oʻzining bazaviy tipiga keltiriladi.
const domainRows = query(`
  select t.typname, bt.typname
  from pg_type t
  join pg_type bt on bt.oid = t.typbasetype
  join pg_namespace n on n.oid = t.typnamespace
  where n.nspname = 'public' and t.typtype = 'd';
`);
for (const [name, base] of domainRows) SCALARS[name] = SCALARS[base] ?? 'string';

function tsType(dataType, udtName) {
  if (dataType === 'ARRAY') {
    const inner = udtName.replace(/^_/, '');
    return `${tsType('', inner)}[]`;
  }
  if (enums.has(udtName)) return `Database['public']['Enums']['${udtName}']`;
  return SCALARS[udtName] ?? 'string';
}

function mapSqlName(name) {
  const normalized = name.toLowerCase().replace(/\s+/g, '');
  if (normalized.startsWith('character') || normalized === 'text') return 'string';
  if (normalized === 'boolean') return 'boolean';
  if (
    ['integer', 'bigint', 'smallint', 'numeric', 'real', 'doubleprecision'].includes(normalized)
  ) {
    return 'number';
  }
  if (normalized === 'jsonb' || normalized === 'json') return 'Json';
  if (normalized === 'uuid') return 'string';
  if (normalized.startsWith('timestamp') || normalized === 'date') return 'string';
  if (normalized === 'void') return 'undefined';
  return 'unknown';
}

const relationRows = query(`
  select c.relname,
         case c.relkind when 'r' then 'table' else 'view' end
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'v', 'm')
  order by c.relkind, c.relname;
`);

const columnRows = query(`
  select c.table_name, c.column_name, c.data_type, c.udt_name,
         c.is_nullable, coalesce(c.column_default, ''), c.is_generated, c.is_identity
  from information_schema.columns c
  where c.table_schema = 'public'
  order by c.table_name, c.ordinal_position;
`);

const byRelation = new Map();
for (const row of columnRows) {
  const table = row[0];
  if (!byRelation.has(table)) byRelation.set(table, []);
  byRelation.get(table).push(row);
}

const foreignKeyRows = query(`
  select con.conname,
         src.relname,
         (select string_agg(a.attname, '|' order by u.ord)
            from unnest(con.conkey) with ordinality u(attnum, ord)
            join pg_attribute a on a.attrelid = con.conrelid and a.attnum = u.attnum),
         tgt.relname,
         (select string_agg(a.attname, '|' order by u.ord)
            from unnest(con.confkey) with ordinality u(attnum, ord)
            join pg_attribute a on a.attrelid = con.confrelid and a.attnum = u.attnum)
  from pg_constraint con
  join pg_class src on src.oid = con.conrelid
  join pg_class tgt on tgt.oid = con.confrelid
  join pg_namespace n on n.oid = src.relnamespace
  where con.contype = 'f' and n.nspname = 'public'
  order by src.relname, con.conname;
`);

const relationshipsByTable = new Map();
for (const [name, table, columns, referenced, referencedColumns] of foreignKeyRows) {
  if (!relationshipsByTable.has(table)) relationshipsByTable.set(table, []);
  relationshipsByTable.get(table).push({
    foreignKeyName: name,
    columns: columns.split('|'),
    referencedRelation: referenced,
    referencedColumns: referencedColumns.split('|'),
  });
}

function relationshipLines(table) {
  const rels = relationshipsByTable.get(table) ?? [];
  if (rels.length === 0) return ['        Relationships: [];'];

  const out = ['        Relationships: ['];
  for (const rel of rels) {
    out.push('          {');
    out.push(`            foreignKeyName: '${rel.foreignKeyName}';`);
    out.push(`            columns: [${rel.columns.map((c) => `'${c}'`).join(', ')}];`);
    out.push('            isOneToOne: false;');
    out.push(`            referencedRelation: '${rel.referencedRelation}';`);
    out.push(
      `            referencedColumns: [${rel.referencedColumns.map((c) => `'${c}'`).join(', ')}];`,
    );
    out.push('          },');
  }
  out.push('        ];');
  return out;
}

const functionRows = query(`
  select p.proname,
         pg_get_function_arguments(p.oid),
         pg_get_function_result(p.oid)
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.prokind = 'f'
    and pg_get_function_result(p.oid) <> 'trigger'
  order by p.proname;
`);

const lines = [];
lines.push('// AVTOMATIK GENERATSIYA QILINGAN FAYL — QOʻLDA TAHRIRLANMAYDI.');
lines.push('// Yangilash: node scripts/gen-db-types.mjs (yoki pnpm db:types)');
lines.push('');
lines.push('export type Json =');
lines.push('  | string');
lines.push('  | number');
lines.push('  | boolean');
lines.push('  | null');
lines.push('  | { [key: string]: Json | undefined }');
lines.push('  | Json[];');
lines.push('');
lines.push('export type Database = {');
lines.push('  public: {');

for (const kind of ['table', 'view']) {
  lines.push(`    ${kind === 'table' ? 'Tables' : 'Views'}: {`);
  const relations = relationRows.filter((row) => row[1] === kind);

  for (const [name] of relations) {
    const cols = byRelation.get(name) ?? [];
    lines.push(`      ${name}: {`);
    lines.push('        Row: {');
    for (const [, column, dataType, udt, nullable] of cols) {
      const type = tsType(dataType, udt);
      lines.push(`          ${column}: ${type}${nullable === 'YES' ? ' | null' : ''};`);
    }
    lines.push('        };');

    if (kind === 'table') {
      lines.push('        Insert: {');
      for (const [, column, dataType, udt, nullable, def, generated, identity] of cols) {
        if (generated === 'ALWAYS' || identity === 'YES') continue;
        const type = tsType(dataType, udt);
        const optional = nullable === 'YES' || def !== '';
        const nullSuffix = nullable === 'YES' ? ' | null' : '';
        lines.push(`          ${column}${optional ? '?' : ''}: ${type}${nullSuffix};`);
      }
      lines.push('        };');
      lines.push('        Update: {');
      for (const [, column, dataType, udt, nullable, , generated, identity] of cols) {
        if (generated === 'ALWAYS' || identity === 'YES') continue;
        const type = tsType(dataType, udt);
        lines.push(`          ${column}?: ${type}${nullable === 'YES' ? ' | null' : ''};`);
      }
      lines.push('        };');
    }

    lines.push(...relationshipLines(name));
    lines.push('      };');
  }
  lines.push('    };');
}

lines.push('    Functions: {');
for (const [name, args, result] of functionRows) {
  const parsedArgs = args
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      // `p_query text DEFAULT NULL::text` → nom, tip va "ixtiyoriymi" bayrogʻi.
      const [argName, ...rest] = part.split(/\s+/);
      const declaration = rest.join(' ') || 'text';
      const hasDefault = / DEFAULT /i.test(declaration);
      const raw = declaration.split(/ DEFAULT /i)[0].trim();
      const isArray = raw.endsWith('[]');
      const udt = raw
        .replace(/\[\]$/, '')
        .replace(/^public\./, '')
        .trim();
      const base = enums.has(udt)
        ? `Database['public']['Enums']['${udt}']`
        : (SCALARS[udt] ?? mapSqlName(udt));
      return `          ${argName}${hasDefault ? '?' : ''}: ${base}${isArray ? '[]' : ''};`;
    });

  lines.push(`      ${name}: {`);
  if (parsedArgs.length === 0) {
    // Bo'sh `{}` tipi lint qoidasiga tushadi va har qanday qiymatni qabul qiladi.
    lines.push('        Args: Record<PropertyKey, never>;');
  } else {
    lines.push('        Args: {');
    lines.push(...parsedArgs);
    lines.push('        };');
  }

  const returnsSet = /^SETOF\s+/i.test(result);
  const cleanResult = result
    .replace(/^SETOF\s+/i, '')
    .replace(/^TABLE\s*\(.*\)$/i, 'record')
    .replace(/^public\./, '')
    .trim();
  const base = enums.has(cleanResult)
    ? `Database['public']['Enums']['${cleanResult}']`
    : (SCALARS[cleanResult] ?? mapSqlName(cleanResult));
  lines.push(`        Returns: ${base}${returnsSet ? '[]' : ''};`);
  lines.push('      };');
}
lines.push('    };');

lines.push('    Enums: {');
for (const [name, labels] of enums) {
  lines.push(`      ${name}: ${labels.map((label) => `'${label}'`).join(' | ')};`);
}
lines.push('    };');
lines.push('  };');
lines.push('};');
lines.push('');
lines.push("export type Tables<T extends keyof Database['public']['Tables']> =");
lines.push("  Database['public']['Tables'][T]['Row'];");
lines.push("export type TablesInsert<T extends keyof Database['public']['Tables']> =");
lines.push("  Database['public']['Tables'][T]['Insert'];");
lines.push("export type TablesUpdate<T extends keyof Database['public']['Tables']> =");
lines.push("  Database['public']['Tables'][T]['Update'];");
lines.push("export type Views<T extends keyof Database['public']['Views']> =");
lines.push("  Database['public']['Views'][T]['Row'];");
lines.push("export type Enums<T extends keyof Database['public']['Enums']> =");
lines.push("  Database['public']['Enums'][T];");
lines.push('');

writeFileSync(OUT, lines.join('\n'), 'utf8');
console.log(`✓ lib/supabase/database.types.ts yangilandi (${relationRows.length} obyekt)`);
