import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as assets from '@weond/ui/assets';
import * as ui from '@weond/ui/components';

const html = (...args) => renderToStaticMarkup(h(...args));
const none = () => {};
const samples = {
  Accordion: [{ children: h(ui.AccordionItem, { title: 'Question' }, 'Answer') }],
  AgentCard: [{ name: 'Reviewer', task: 'Reads the diff', state: 'running', icon: 'i', facts: [{ label: 'Time', value: '2 min' }], actions: 'x' }],
  AgentPlan: [{ items: [{ title: 'Read', state: 'done' }, { title: 'Write', state: 'running' }] }],
  Approval: [{ title: 'Run it?', text: 'It deletes files.', command: 'rm -r dist', onAllow: none, onDeny: none, onAlways: none }, { title: 'Run it?', answer: 'denied', onAllow: none, onDeny: none }],
  Avatar: [{ name: 'Ada Lovelace' }, { name: 'Ada', src: '/ada.png' }],
  AvatarGroup: [{ max: 2, children: ['A', 'B', 'C'].map((name) => h(ui.Avatar, { key: name, name })) }],
  Badge: [{ children: 'New' }, { color: 'red', kind: 'solid', children: 'Late' }],
  Bars: [{ label: 'Builds', bars: [{ value: 3 }, { value: 0, tone: 'bad' }] }],
  Breadcrumbs: [{ items: [{ label: 'Home', href: '/' }, { label: 'Here' }] }],
  Button: [{ children: 'Save' }, { isLoading: true, children: 'Save' }],
  ButtonLink: [{ href: '/', children: 'Home' }],
  ButtonGroup: [{ label: 'Version', children: h(ui.Button, null, 'Deploy') }],
  Card: [{ title: 'Shop', text: 'Live', icon: 'i', aside: 'a', actions: 'b', href: '/' }, { kind: 'solid', children: 'x' }],
  CodeInput: [{ label: 'Code', value: '123' }],
  Checkbox: [{ label: 'Yes', hint: 'Really' }],
  CodeBlock: [{ code: "import { a } from 'b';", hasLineNumbers: true, title: 'a.ts', marked: [1] }],
  ConfirmDialog: [{ isOpen: true, title: 'Delete?', description: 'Gone.', confirmLabel: 'Delete', typeToConfirm: 'shop' }],
  ContextMenu: [{ label: 'File', items: [{ label: 'Open' }], children: 'File' }],
  CopyButton: [{ text: 'a' }, { text: 'a', iconOnly: true }],
  Dialog: [{ isOpen: true, title: 'Rename', description: 'A new name.', actions: 'x', children: 'y' }, { isOpen: false, title: 'Rename' }],
  Diff: [{ file: 'a.ts', patch: '@@ -1 +1 @@\n-a\n+b\n c' }],
  DropZone: [{ title: 'Drop files', text: 'Up to 5 MB', onFiles: none }],
  EmptyState: [{ title: 'Nothing yet', text: 'Soon.', icon: 'i', action: h('a', { href: '/' }, 'Go') }],
  Facts: [{ items: [{ label: 'Region', value: 'EU' }] }],
  Field: [{ label: 'Name', hint: 'Yours', error: 'Too short', children: h(ui.Input) }],
  FileTree: [{ label: 'Files', value: 'src/a.ts', files: [{ name: 'src', children: [{ name: 'a.ts', hint: '+1' }] }, { name: 'b.ts' }] }],
  IconButton: [{ label: 'Close', icon: h(assets.CloseIcon) }],
  Input: [{ before: 'https://', after: '.com' }],
  Kbd: [{ keys: ['Ctrl', 'K'] }],
  Menu: [{ label: 'More', trigger: h(ui.Button, null, 'More'), items: [{ label: 'Open' }] }],
  Message: [{ from: 'user', children: 'Hi' }, { from: 'assistant', name: 'Weond', avatar: 'a', isStreaming: true, actions: 'x', children: 'Hello' }],
  Meter: [{ label: 'Build minutes', value: 90 }, { label: 'Storage', value: 1, max: 5, kind: 'line' }, { label: 'Storage', value: 5, max: 5, kind: 'ring' }],
  Note: [{ title: 'Heads up', children: 'Text' }, { tone: 'bad', children: 'Text' }],
  Pagination: [{ page: 5, pages: 20 }, { page: 1, pages: 3, href: (n) => `?page=${n}` }],
  PromptInput: [{ onSubmit: none, tools: 't', children: 'c' }, { onSubmit: none, onStop: none, isRunning: true }],
  RadioGroup: [{ label: 'Plan', options: [{ value: 'a', label: 'A', hint: 'Small' }], defaultValue: 'a' }],
  SearchInput: [{ label: 'Search', value: '', onChange: none, keys: '/' }, { label: 'Search', value: 'a', onChange: none }],
  SegmentedControl: [{ label: 'View', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }],
  Select: [{ children: h('option', null, 'A') }],
  Skeleton: [{ width: 80 }],
  Slider: [{ defaultValue: 4, max: 8, format: (n) => `${n} GB`, 'aria-label': 'Memory' }],
  Snippet: [{ command: ['npm i', 'npm test'] }],
  Sparkline: [{ label: 'Up', values: [1, 2, 3] }, { label: 'Nothing', values: [] }],
  Sources: [{ items: [{ title: 'Docs', href: 'https://www.example.com/a' }] }],
  Spinner: [{}, { label: '' }, { kind: 'ring' }, { kind: 'dots' }, { kind: 'bars' }],
  Stat: [{ label: 'Requests', value: '2.6M', change: '+12%', isGood: true, icon: 'i', chart: 'c' }],
  Status: [{ state: 'ready' }, { state: 'failed', dotOnly: true }],
  Steps: [{ items: ['done', 'running', 'failed', 'waiting'].map((state) => ({ title: state, text: 'x', state })) }],
  Suggestions: [{ items: ['Fix the build', { text: 'Explain', icon: 'i' }], onSelect: none }],
  Switch: [{ label: 'On', isRow: true }],
  Table: [{ label: 'Domains', children: h('tbody', null, h('tr', null, h('td', null, 'a'))) }],
  Tabs: [{ label: 'Parts', items: [{ value: 'a', label: 'A', content: 'One' }, { value: 'b', label: 'B' }] }],
  Textarea: [{ isGrowing: true }],
  ThemeSwitch: [{}],
  Thinking: [{ isRunning: true, seconds: 3 }, { seconds: 1, children: 'Hm' }],
  Timeline: [{ items: [{ title: 'Deployed', time: 'now', text: 'x', icon: 'i' }, { title: 'Built' }] }],
  Toaster: [{}],
  ToolCall: [{ name: 'read_file', target: 'a.ts', state: 'done', duration: '1 s', input: '{}', output: 'ok' }],
  Voice: [{ state: 'listening' }],
  Tooltip: [{ text: 'Hint', children: h('button', null, 'x') }],
};
const rendered = Object.fromEntries(Object.entries(samples).map(([name, list]) => [name, list.map((props) => html(ui[name], { onClose: none, onConfirm: none, onChange: none, ...props }))]));

test('every component renders on the server', () => {
  const components = Object.keys(ui).filter((name) => /^[A-Z]/.test(name) && name !== 'AccordionItem');
  assert.deepEqual(components.filter((name) => !rendered[name]), [], 'components without a sample');
  for (const [name, list] of Object.entries(rendered)) for (const markup of list) assert.ok(markup.startsWith('<') && !/undefined|NaN|\[object/.test(markup), `${name}: ${markup}`);
});

test('every class has a rule, and every rule a class', () => {
  const css = fs.readFileSync('dist/styles.css', 'utf8');
  const source = fs.readdirSync('src/components').filter((name) => /\.tsx?$/.test(name)).map((name) => fs.readFileSync(`src/components/${name}`, 'utf8')).join('\n');
  const inCode = new Set(source.match(/(?<=['" ])wui-[a-z]+(?:-[a-z]+)*(?:--[a-z]+)?(?=['" ])/g));
  const inCss = new Set([...css.matchAll(/\.(wui-[a-z]+(?:-[a-z]+)*(?:--[a-z]+)?)/g)].map((match) => match[1]));
  assert.deepEqual([...inCode].filter((name) => !inCss.has(name)), []);
  assert.deepEqual([...inCss].filter((name) => !inCode.has(name)), []);
  const variables = new Set([...css.matchAll(/(--wui-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
  for (const [, name, fallback] of css.matchAll(/var\((--wui-[a-z0-9-]+)(,)?/g)) assert.ok(fallback || variables.has(name), `${name} has no value`);
  assert.doesNotMatch(css, /gradient\(/);
  // Round by nature: a ring that turns and dots that hop.
  const fixed = [...css.matchAll(/([^{}]+)\{[^}]*border-radius:\s*[1-9]/g)].map((match) => match[1].trim());
  assert.deepEqual(fixed.filter((selector) => !selector.startsWith('.wui-spinner')), [], 'corners follow --wui-radius');
});

test('controls have a name and fields are connected', () => {
  const [field] = rendered.Field;
  const id = field.match(/<label for="([^"]+)"/)[1];
  assert.match(field, new RegExp(`<input[^>]* id="${id}"`));
  assert.match(field, new RegExp(`aria-describedby="${id}-hint ${id}-error"`));
  assert.match(field, /aria-invalid="true"/);
  assert.match(rendered.IconButton[0], /aria-label="Close"/);
  assert.match(rendered.Button[0], /type="button"/);
  assert.match(rendered.Button[1], /disabled="" aria-busy="true"/);
  assert.match(rendered.Meter[0], /role="meter"[^>]*aria-valuenow="90" aria-valuetext="90 of 100"/);
  assert.match(rendered.Avatar[0], /aria-label="Ada Lovelace"[^>]*>AL</);
  assert.match(rendered.AvatarGroup[0], /aria-label="and 1 more"/);
});

test('the pages of a long list show the ends and the neighbors', () => {
  const shown = (page, pages) => [...html(ui.Pagination, { page, pages }).matchAll(/<li>(?:<button[^>]*>|<span[^>]*>)([\d…]+)</g)].map((match) => match[1]).join(' ');
  assert.equal(shown(5, 20), '1 … 4 5 6 … 20');
  assert.equal(shown(3, 5), '1 2 3 4 5');
  assert.equal(shown(1, 1), '1');
});

test('icons and logos hide or name themselves', () => {
  const icons = Object.entries(assets).filter(([name]) => name.endsWith('Icon'));
  assert.ok(icons.length >= 90);
  for (const [name, Icon] of icons) assert.match(html(Icon), /^<svg width="16" height="16" viewBox="0 0 24 24"[^>]* aria-hidden="true"[^>]*><path d="M[^"]+"><\/path><\/svg>$/, name);
  assert.match(html(assets.SunIcon, { 'aria-label': 'Light', size: 20 }), /width="20"[^>]*role="img"[^>]*aria-label="Light"/);
  assert.doesNotMatch(html(assets.SunIcon, { 'aria-label': 'Light' }), /aria-hidden/);
  assert.match(html(assets.WeondLogo, { height: 32 }), /height="32"[^>]*aria-label="Weond"/);
  assert.match(html(assets.WeondLogo, { label: '' }), /aria-hidden="true"/);
});

test('the list of properties is complete', () => {
  const props = JSON.parse(fs.readFileSync('dist/props.json', 'utf8'));
  for (const [name, { props: list }] of Object.entries(props)) for (const { name: prop, text, type } of list) assert.ok(text && type, `${name}.${prop} has no description`);
  assert.equal(props.Button.props.find(({ name }) => name === 'kind').type, "'solid' | 'accent' | 'soft' | 'line' | 'raised' | 'quiet' | 'danger'");
  assert.equal(props.Button.element, 'button');
  for (const name of Object.keys(samples)) if (!['Toaster'].includes(name)) assert.ok(props[name], `${name} is missing`);
});

test('a patch is counted without its header', () => {
  const markup = html(ui.Diff, { file: 'a.ts', patch: 'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1,2 +1,3 @@\n one\n-two\n+three\n+four\n' });
  assert.match(markup, />\+2<\/ins>/);
  assert.match(markup, />−1<\/del>/);
  assert.doesNotMatch(markup, /diff --git/);
});
