/* Токены: tokens/*.json → css/tokens.css
   npm run tokens        проверить и собрать
   npm run tokens:check  только проверить */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const LEVELS = ['primitive', 'semantic', 'component'];
/* на какие уровни разрешено ссылаться */
const CAN_USE = { primitive: [], semantic: ['primitive'], component: ['semantic', 'primitive'] };
const FORMAT = {
  color: (v) => /^#[0-9a-f]{6}$/i.test(v),
  dimension: (v) => /^\d+(\.\d+)?px$/.test(v),
  duration: (v) => /^\d+ms$/.test(v),
  fontWeight: (v) => Number.isInteger(v) && v >= 1 && v <= 1000,
  fontFamily: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(Number.isFinite),
};

const tokens = new Map();
const problems = [];

const walk = (node, path, level) => {
  if ('$value' in node) {
    const name = path.join('.');
    if (tokens.has(name)) problems.push(`${name}: имя повторяется`);
    tokens.set(name, { level, type: node.$type, value: node.$value });
    return;
  }
  for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) walk(child, [...path, key], level);
};
for (const level of LEVELS) walk(JSON.parse(readFileSync(`${root}/tokens/${level}.json`, 'utf8')), [], level);

const seen = new Map();
for (const [name, { level, type, value }] of tokens) {
  const ref = typeof value === 'string' && value.match(/^\{(.+)\}$/)?.[1];
  if (!FORMAT[type]) problems.push(`${name}: неизвестный тип ${type}`);
  if (ref) {
    const target = tokens.get(ref);
    if (!target) problems.push(`${name}: нет токена ${ref}`);
    else {
      if (target.type !== type) problems.push(`${name}: тип ${type}, а у ${ref} тип ${target.type}`);
      if (!CAN_USE[level].includes(target.level)) problems.push(`${name}: уровень ${level} не может ссылаться на ${target.level}`);
    }
  } else if (level !== 'primitive') problems.push(`${name}: значение вместо ссылки`);
  else {
    if (FORMAT[type] && !FORMAT[type](value)) problems.push(`${name}: неверный формат ${value}`);
    const key = `${type} ${JSON.stringify(value)}`;
    if (seen.has(key)) problems.push(`${name}: дубль ${seen.get(key)}`);
    seen.set(key, name);
  }
}

/* вёрстка: только существующие токены, без примитивов и без цветов мимо токенов */
const cssName = (name) => `--${name.replaceAll('.', '-')}`;
const byCss = new Map([...tokens].map(([name, t]) => [cssName(name), { name, ...t }]));
const LOCAL = new Set(['px', 'u', 'amp', 'bg', 'c', 'noise']);
const files = [
  ...readdirSync(`${root}/css`).filter((f) => f.endsWith('.css') && f !== 'tokens.css').map((f) => `css/${f}`),
  ...readdirSync(root).filter((f) => f.endsWith('.html')),
];
const used = new Set();
for (const file of files) {
  const text = readFileSync(`${root}/${file}`, 'utf8');
  const declared = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const [, name] of text.matchAll(/var\((--[\w-]+)/g)) {
    const token = byCss.get(name);
    if (token) {
      used.add(token.name);
      if (token.level === 'primitive') problems.push(`${file}: примитив ${name} использован напрямую`);
    } else if (!declared.has(name) && !LOCAL.has(name.slice(2)) && !files.some((f) => readFileSync(`${root}/${f}`, 'utf8').includes(`${name}:`))) {
      problems.push(`${file}: нет токена ${name}`);
    }
  }
  if (file.endsWith('.css')) {
    for (const [hex] of text.matchAll(/#[0-9a-f]{3,8}\b(?=[^{}]*[;}])/gi)) problems.push(`${file}: цвет ${hex} мимо токенов`);
  }
}
const unused = [...tokens].filter(([name, t]) => t.level !== 'primitive' && !used.has(name) && ![...tokens.values()].some((x) => x.value === `{${name}}`)).map(([name]) => name);

const count = (level) => [...tokens.values()].filter((t) => t.level === level).length;
console.log(LEVELS.map((l) => `${l}: ${count(l)}`).join(', '));
if (unused.length) console.log(`Пока не используются: ${unused.join(', ')}`);
if (problems.length) {
  console.error(`Ошибки:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Типы, ссылки, уровни и дубли проверены, ошибок нет.');
if (process.argv.includes('--check')) process.exit(0);

const { default: StyleDictionary } = await import('style-dictionary');
/* Размеры выходят числом без единиц: вёрстка умножает их на --u или --px,
   поэтому один токен работает на всех ширинах. */
StyleDictionary.registerTransform({
  name: 'tsifrik/scale-number', type: 'value', transitive: true,
  filter: (t) => t.$type === 'dimension',
  transform: (t) => String(t.$value).replace(/px$/, ''),
});
StyleDictionary.registerTransform({
  name: 'tsifrik/css-list', type: 'value', transitive: true,
  filter: (t) => Array.isArray(t.$value),
  transform: (t) => (t.$type === 'cubicBezier' ? `cubic-bezier(${t.$value.join(', ')})` : t.$value.map((f) => (/^[A-Z]/.test(f) ? `"${f}"` : f)).join(', ')),
});
const sd = new StyleDictionary({
  source: LEVELS.map((l) => `${root}/tokens/${l}.json`),
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      transforms: ['name/kebab', 'tsifrik/scale-number', 'tsifrik/css-list'],
      buildPath: `${root}/css/`,
      files: [{
        destination: 'tokens.css', format: 'css/variables',
        options: { outputReferences: true, showFileHeader: true, fileHeader: 'note' },
      }],
    },
  },
  hooks: { fileHeaders: { note: () => ['Файл собран из tokens/*.json командой npm run tokens. Руками не править.'] } },
});
await sd.buildAllPlatforms();
console.log('Готово: css/tokens.css');
