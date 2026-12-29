import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { COLOR_NAMES, COLOR_STEPS, LIGHT_SOLIDS, colors, palette, tokens } from '@weond/ui/colors';
import { tokenize } from '../dist/components/highlight.js';

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

test('text can be read on every background', () => {
  for (const [theme, page] of [['light', '#ffffff'], ['dark', '#010101']]) {
    for (const name of COLOR_NAMES) {
      const scale = palette[theme][name];
      const enough = (front, back, least, what) => assert.ok(contrast(front, back) >= least, `${theme} ${name}: ${what} has ${contrast(front, back).toFixed(2)}`);
      for (const back of [page, scale[1], scale[2], scale[3]]) {
        enough(scale[9], back, 4.5, 'quiet text');
        enough(scale[10], back, 7, 'text');
      }
      enough(scale[6], page, 3, 'a line that has to be seen');
      for (const solid of [scale[7], scale[8]]) enough(LIGHT_SOLIDS.includes(name) ? '#010101' : '#ffffff', solid, 4.5, 'text on a solid area');
    }
  }
});

test('the stylesheet and the code know the same colors', () => {
  const css = fs.readFileSync('dist/colors.css', 'utf8');
  for (const name of COLOR_NAMES) for (const step of COLOR_STEPS) {
    assert.equal(colors[name][step], `var(--wui-${name}-${step})`);
    assert.ok(css.includes(`--wui-${name}-${step}: light-dark(${palette.light[name][step]}, ${palette.dark[name][step]});`));
  }
  for (const value of Object.values(tokens)) assert.ok(css.includes(`  ${value.slice(4, -1)}: `), value);
  assert.equal(palette.light.purple[7], '#4f46ff');
});

test('coloring code never changes it', () => {
  const samples = {
    tsx: `import type { JSX } from 'react';\n\nexport default function App(): JSX.Element {\n  // a note\n  return <Button size="small" onClick={() => save(1)}>It's fine</Button>;\n}`,
    css: `:root { --a: #fff; color: red; } /* x */`,
    bash: `npm install @weond/ui # now\n./run --fast`,
    json: `{ "a": [1, true, "b"] }`,
    text: 'anything',
  };
  for (const [language, code] of Object.entries(samples)) assert.equal(tokenize(code, language).map(({ text }) => text).join(''), code);
  const kinds = Object.fromEntries(tokenize(`import { A } from 'b';\n<A height={32} />`, 'tsx').map(({ text, kind }) => [text, kind]));
  assert.deepEqual([kinds.import, kinds.from, kinds["'b'"], kinds['<A'], kinds.height, kinds['32']], ['keyword', 'keyword', 'string', 'tag', 'name', 'number']);
});
