import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as assets from '@weond/ui/assets';
import * as ui from '@weond/ui/components';

const html = (...args) => renderToStaticMarkup(h(...args));
const none = () => {};
const chart = { label: 'Visits', labels: ['a', 'b', 'c'], series: [{ name: 'Now', values: [1, 4, 2] }, { name: 'Before', values: [0, 2, 3], dashed: true }] };
const samples = {
  AnimatedIcon: [{ name: 'menu', active: false }, { name: 'play', active: true }],
  AnimatedText: [{ text: 'Hello' }, { text: ['One two', 'Three'], variant: 'rise' }, { text: 'Hello', variant: 'scramble' }],
  AreaChart: [{ ...chart, legend: true }, { ...chart, variant: 'dots' }, { ...chart, variant: 'line', curve: 'step', grid: false }, { ...chart, labels: [], series: [] }],
  BarChart: [chart, { ...chart, variant: 'stacked', legend: true }, { ...chart, variant: 'blocks' }],
  BarList: [{ label: 'Pages', items: [{ name: '/', value: 3, href: '/' }, { name: '/a', value: 0 }] }, { label: 'Pages', value: '/', items: [{ name: '/', value: 3 }], onSelect: none }],
  Calendar: [{ value: '2026-12-29', min: '2026-12-02' }, { range: true, value: ['2026-12-08', '2026-12-17'], month: '2026-12' }],
  Carousel: [{ label: 'News', perView: 2, children: ['a', 'b', 'c'] }],
  Combobox: [{ label: 'Region', value: 'eu', options: [{ value: 'eu', label: 'Europe', hint: 'Germany' }] }],
  CommandPalette: [{ open: true, commands: [{ label: 'Deploy', group: 'Project', keys: 'D', onSelect: none }] }, { open: false, commands: [] }],
  DatePicker: [{}, { range: true, value: ['2026-12-08'] }],
  DitherBackground: [{ children: 'x' }],
  Dock: [{ label: 'Places', items: [{ label: 'Home', icon: 'i', href: '/', active: true }, { label: 'Logs', icon: 'i' }] }],
  DonutChart: [{ label: 'Visitors', items: [{ name: 'Phone', value: 3 }, { name: 'Tablet', value: 1 }] }, { label: 'All', variant: 'half', items: [{ name: 'One', value: 1 }] }, { label: 'None', variant: 'dots', items: [] }],
  DotMatrix: [{ shape: 'cloud', label: 'A cloud' }, { text: '404' }],
  Drawer: [{ open: true, title: 'Details' }, { open: true, side: 'bottom', title: 'Details' }],
  FunnelChart: [{ label: 'Sign up', items: [{ name: 'Visited', value: 10 }, { name: 'Paid', value: 2 }] }],
  Heatmap: [{ label: 'Hours', rows: ['Mon'], columns: ['0', ''], values: [[0, 4]] }],
  HoldButton: [{ children: 'Hold' }],
  HoverCard: [{ trigger: h('a', { href: '/' }, 'Ada'), children: 'x' }],
  ImageComparison: [{ before: 'a', after: 'b' }],
  Marquee: [{ children: 'x', direction: 'right' }],
  NumberInput: [{ label: 'Servers', defaultValue: 3, min: 1, max: 5 }],
  NumberTicker: [{ value: 1204 }],
  PasswordInput: [{ 'aria-label': 'Password', showStrength: true, value: 'abc' }],
  Popover: [{ label: 'More', trigger: h(ui.Button, null, 'More'), children: 'x' }],
  Rating: [{ value: 3.5 }, { defaultValue: 2, onChange: none }],
  SlideToConfirm: [{ children: 'Slide to deploy' }],
  SortableList: [{ label: 'Order', items: ['a', 'b'], getKey: (item) => item, children: (item) => item }],
  TagInput: [{ label: 'Tags', value: ['a'] }],
  Terminal: [{ commands: { ls: 'src' }, script: ['ls'] }, { variant: 'window', theme: 'light', interactive: false }, { variant: 'plain' }],
  TiltCard: [{ children: 'x' }],
  Toggle: [{ children: 'Bold', pressed: true }],
  UptimeBar: [{ label: 'API', days: [1, 0.98, 0.5, null] }, { label: 'API', days: [] }],
  Accordion: [{ children: h(ui.AccordionItem, { title: 'Question' }, 'Answer') }],
  AgentCard: [{ name: 'Reviewer', task: 'Reads the diff', state: 'running', icon: 'i', facts: [{ label: 'Time', value: '2 min' }], actions: 'x' }],
  TaskList: [{ items: [{ title: 'Read', state: 'done' }, { title: 'Write', state: 'running' }] }],
  ToolApproval: [{ title: 'Run it?', text: 'It deletes files.', command: 'rm -r dist', onAllow: none, onDeny: none, onAlways: none }, { title: 'Run it?', answer: 'denied', onAllow: none, onDeny: none }],
  Avatar: [{ name: 'Ada Lovelace' }, { name: 'Ada', src: '/ada.png' }],
  AvatarGroup: [{ max: 2, children: ['A', 'B', 'C'].map((name) => h(ui.Avatar, { key: name, name })) }],
  Badge: [{ children: 'New' }, { color: 'red', variant: 'solid', children: 'Late' }],
  SparkBars: [{ label: 'Builds', bars: [{ value: 3 }, { value: 0, tone: 'bad' }] }],
  Breadcrumbs: [{ items: [{ label: 'Home', href: '/' }, { label: 'Here' }] }],
  Button: [{ children: 'Save' }, { loading: true, children: 'Save' }],
  ButtonLink: [{ href: '/', children: 'Home' }],
  ButtonGroup: [{ label: 'Version', children: h(ui.Button, null, 'Deploy') }],
  Card: [{ title: 'Shop', text: 'Live', icon: 'i', aside: 'a', actions: 'b', href: '/' }, { variant: 'solid', children: 'x' }],
  OTPInput: [{ label: 'Code', value: '123' }],
  Checkbox: [{ label: 'Yes', hint: 'Really' }],
  CodeBlock: [{ code: "import { a } from 'b';", showLineNumbers: true, title: 'a.ts', highlightLines: [1] }],
  AlertDialog: [{ open: true, title: 'Delete?', description: 'Gone.', confirmLabel: 'Delete', typeToConfirm: 'shop' }],
  ContextMenu: [{ label: 'File', items: [{ label: 'Open' }], children: 'File' }],
  CopyButton: [{ text: 'a' }, { text: 'a', iconOnly: true }],
  Dialog: [{ open: true, title: 'Rename', description: 'A new name.', actions: 'x', children: 'y' }, { open: false, title: 'Rename' }],
  CodeDiff: [{ file: 'a.ts', patch: '@@ -1 +1 @@\n-a\n+b\n c' }],
  FileUpload: [{ title: 'Drop files', text: 'Up to 5 MB', onFiles: none }],
  EmptyState: [{ title: 'Nothing yet', text: 'Soon.', icon: 'i', action: h('a', { href: '/' }, 'Go') }],
  DescriptionList: [{ items: [{ label: 'Region', value: 'EU' }] }],
  Field: [{ label: 'Name', hint: 'Yours', error: 'Too short', children: h(ui.Input) }],
  FileTree: [{ label: 'Files', value: 'src/a.ts', files: [{ name: 'src', children: [{ name: 'a.ts', hint: '+1' }] }, { name: 'b.ts' }] }],
  IconButton: [{ label: 'Close', icon: h(assets.CloseIcon) }],
  Input: [{ before: 'https://', after: '.com' }],
  Kbd: [{ keys: ['Ctrl', 'K'] }],
  DropdownMenu: [{ label: 'More', trigger: h(ui.Button, null, 'More'), items: [{ label: 'Open' }] }],
  ChatMessage: [{ from: 'user', children: 'Hi' }, { from: 'assistant', name: 'Weond', avatar: 'a', streaming: true, actions: 'x', children: 'Hello' }],
  Progress: [{ label: 'Build minutes', value: 90 }, { label: 'Storage', value: 1, max: 5, variant: 'line' }, { label: 'Storage', value: 5, max: 5, variant: 'ring' }],
  Alert: [{ title: 'Heads up', children: 'Text' }, { tone: 'bad', children: 'Text' }],
  Pagination: [{ page: 5, pages: 20 }, { page: 1, pages: 3, href: (n) => `?page=${n}` }, ...['joined', 'dots', 'segments', 'compact', 'input'].map((variant) => ({ page: 2, pages: 4, variant }))],
  PromptInput: [{ onSubmit: none, tools: 't', children: 'c' }, { onSubmit: none, onStop: none, running: true }],
  RadioGroup: [{ label: 'Plan', options: [{ value: 'a', label: 'A', hint: 'Small' }], defaultValue: 'a' }],
  SearchInput: [{ label: 'Search', value: '', onChange: none, keys: '/' }, { label: 'Search', value: 'a', onChange: none }],
  SegmentedControl: [{ label: 'View', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }],
  Select: [{ children: h('option', null, 'A') }],
  Skeleton: [{ width: 80 }],
  Slider: [{ defaultValue: 4, max: 8, format: (n) => `${n} GB`, 'aria-label': 'Memory' }],
  Snippet: [{ command: ['npm i', 'npm test'] }],
  Sparkline: [{ label: 'Up', values: [1, 2, 3] }, { label: 'Nothing', values: [] }],
  Citations: [{ items: [{ title: 'Docs', href: 'https://www.example.com/a' }] }],
  Spinner: [{}, { label: '' }, { variant: 'ring' }, { variant: 'dots' }, { variant: 'bars' }],
  Stat: [{ label: 'Requests', value: '2.6M', change: '+12%', isGood: true, icon: 'i', chart: 'c' }],
  StatusIndicator: [{ state: 'ready' }, { state: 'failed', dotOnly: true }],
  Stepper: [{ items: ['done', 'running', 'failed', 'waiting'].map((state) => ({ title: state, text: 'x', state })) }],
  PromptSuggestions: [{ items: ['Fix the build', { text: 'Explain', icon: 'i' }], onSelect: none }],
  Switch: [{ label: 'On', labelFirst: true }],
  Table: [{ label: 'Domains', children: h('tbody', null, h('tr', null, h('td', null, 'a'))) }],
  Tabs: [{ label: 'Parts', items: [{ value: 'a', label: 'A', content: 'One' }, { value: 'b', label: 'B' }] }],
  Textarea: [{ autoResize: true }],
  ThemeSwitcher: [{}],
  Reasoning: [{ running: true, seconds: 3 }, { seconds: 1, children: 'Hm' }],
  Timeline: [{ items: [{ title: 'Deployed', time: 'now', text: 'x', icon: 'i' }, { title: 'Built' }] }],
  Toaster: [{}],
  ToolCall: [{ name: 'read_file', target: 'a.ts', state: 'done', duration: '1 s', input: '{}', output: 'ok' }],
  VoiceVisualizer: [{ state: 'listening' }],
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
  assert.match(rendered.Progress[0], /role="meter"[^>]*aria-valuenow="90" aria-valuetext="90 of 100"/);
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
  assert.ok(icons.length >= 200);
  for (const [name, Icon] of icons) assert.match(html(Icon), /^<svg width="16" height="16" viewBox="0 0 24 24"[^>]* aria-hidden="true"[^>]*><path d="M[^"]+"><\/path><\/svg>$/, name);
  assert.match(html(assets.SunIcon, { 'aria-label': 'Light', size: 20 }), /width="20"[^>]*role="img"[^>]*aria-label="Light"/);
  assert.doesNotMatch(html(assets.SunIcon, { 'aria-label': 'Light' }), /aria-hidden/);
  assert.match(html(assets.WeondLogo, { height: 32 }), /height="32"[^>]*aria-label="Weond"/);
  assert.match(html(assets.WeondLogo, { label: '' }), /aria-hidden="true"/);
});

test('the list of properties is complete', () => {
  const props = JSON.parse(fs.readFileSync('dist/props.json', 'utf8'));
  for (const [name, { props: list }] of Object.entries(props)) for (const { name: prop, text, type } of list) assert.ok(text && type, `${name}.${prop} has no description`);
  assert.equal(props.Button.props.find(({ name }) => name === 'variant').type, "'primary' | 'accent' | 'soft' | 'outline' | 'raised' | 'ghost' | 'danger'");
  assert.equal(props.Button.element, 'button');
  for (const name of Object.keys(samples)) if (name !== 'Toaster') assert.ok(props[name], `${name} is missing`);
});

test('a patch is counted without its header', () => {
  const markup = html(ui.CodeDiff, { file: 'a.ts', patch: 'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1,2 +1,3 @@\n one\n-two\n+three\n+four\n' });
  assert.match(markup, />\+2<\/ins>/);
  assert.match(markup, />−1<\/del>/);
  assert.doesNotMatch(markup, /diff --git/);
});

test('the README names every component, and its numbers are right', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  const named = [...readme.matchAll(/^\| (?:Actions|AI and agents|Analytics|Forms|Content|Feedback|Navigation|Motion) \| (.+) \|$/gm)].flatMap(([, row]) => row.split(', '));
  const components = Object.keys(ui).filter((name) => /^[A-Z]/.test(name));
  assert.deepEqual(named.toSorted(), components.toSorted());
  assert.match(readme, new RegExp(`${components.length} React components`));
  assert.match(readme, new RegExp(`${Object.keys(assets).filter((name) => name.endsWith('Icon')).length} icons`));
});

test('the uptime never says more than was measured', () => {
  const bar = (days) => html(ui.UptimeBar, { label: 'API', days });
  assert.match(bar([null, null]), /<span>No data<\/span>/);
  assert.match(bar([1, 1]), /100% uptime/);
  assert.match(bar([1, 0.99999]), /99\.99% uptime/);
  assert.match(bar([0.9998]), /99\.98% uptime/);
});

test('a server and a browser draw the same calendar on different days', (context) => {
  const draw = () => [html(ui.Calendar, {}), html(ui.Calendar, { month: '2026-12' }), html(ui.Calendar, { value: '2026-12-29', min: '2026-12-02' })];
  context.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 29) });
  const first = draw();
  context.mock.timers.setTime(Date.UTC(2027, 1, 3));
  assert.deepEqual(draw(), first);
  // The keyboard starts on a day that can be chosen.
  assert.match(html(ui.Calendar, { month: '2026-12', min: '2026-12-10' }), /tabindex="0" aria-label="Thursday, December 10"/i);
});

test('a citation names the site that its link leads to', () => {
  const shown = (href) => html(ui.Citations, { items: [{ title: 'Docs', href }] });
  assert.match(shown('https://docs.trusted.example--------@evil.example/a'), /<small>evil\.example<\/small>/);
  assert.match(shown('https://www.example.com/a'), /href="https:\/\/www\.example\.com\/a".*<small>example\.com<\/small>/);
  assert.match(shown('/docs/a'), /href="\/docs\/a"/);
  assert.doesNotMatch(shown('javascript:alert(1)'), /href/);
});

test('hostile text stays quick to draw', () => {
  const bad = { series: [{ name: 'a', values: [1_000_000] }, { name: 'b', values: [-999_999] }], labels: ['x'], label: 'x', variant: 'blocks' };
  assert.ok(html(ui.BarChart, bad).length < 100_000);
  for (const [language, part] of [['css', 'a'], ['css', '/*'], ['tsx', '/*'], ['tsx', '`\\'], ['tsx', "'"], ['bash', '\n'], ['json', '"\\'], ['json', '"\\\n'], ['css', 'a\n'], ['tsx', '<a ']]) {
    const started = performance.now();
    html(ui.CodeBlock, { code: part.repeat(Math.floor(48_000 / part.length)), language });
    const took = performance.now() - started;
    assert.ok(took < 1500, `${language} ${JSON.stringify(part)}: ${Math.round(took)} ms`);
  }
});

test('a diff and a command show everything that is in them', () => {
  const patch = 'diff --git a/x b/x\nindex 1..2\n--- a/x\n+++ b/x\n@@ -1 +1,2 @@\n a\n+++ window.x, send(secret)\n--- y\n';
  const shown = html(ui.CodeDiff, { file: 'x', patch });
  assert.match(shown, /\+\+\+ window\.x, send\(secret\)/);
  assert.match(shown, /1 lines added/);
  assert.match(shown, /--- y/);
  assert.doesNotMatch(shown, /a\/x|index 1/);
  const asked = html(ui.ToolApproval, { title: 'Run?', command: 'rm \u202Efoo\u200B', onAllow: none, onDeny: none });
  assert.match(asked, /rm \\u202efoo\\u200b/);
});
