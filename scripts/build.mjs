/** Builds dist: JavaScript and types, both stylesheets, and the list of properties that weond.com/ui shows. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const at = (...parts) => path.join(root, ...parts);

// Built beside dist and then moved over it, so that a dev server that reads dist never finds a file missing.
const made = at('node_modules/.build');
fs.rmSync(made, { recursive: true, force: true });
execFileSync(process.execPath, [at('node_modules/typescript/bin/tsc'), '-p', root, '--outDir', made], { stdio: 'inherit' });

const { SCALES, TOKENS } = await import(path.join(made, 'colors/scales.js'));
const themed = (light, dark) => `light-dark(${light}, ${dark})`;
const variables = [
  ...Object.entries(SCALES).flatMap(([name, { light, dark }]) => light.map((value, i) => [`${name}-${i + 1}`, themed(value, dark[i])])),
  ...Object.entries(TOKENS).map(([name, value]) => [name, Array.isArray(value) ? themed(...value) : `var(--wui-${value})`]),
];
const colors = `/* @weond/ui: every color once, for the light and the dark theme. The theme follows the device, or data-theme. */
:where(:root) { color-scheme: light dark; }
:where([data-theme='light']) { color-scheme: light; }
:where([data-theme='dark']) { color-scheme: dark; }
:where(:root) {
${variables.map(([name, value]) => `  --wui-${name}: ${value};`).join('\n')}
}
`;
const parts = fs.readdirSync(at('src/components')).filter((name) => name.endsWith('.css')).sort((a, b) => (a === 'base.css' ? -1 : b === 'base.css' ? 1 : a.localeCompare(b)));
fs.writeFileSync(path.join(made, 'colors.css'), colors);
fs.writeFileSync(path.join(made, 'styles.css'), [colors, ...parts.map((name) => fs.readFileSync(at('src/components', name), 'utf8'))].join('\n'));

/** Reads the properties from the types, so that the documentation cannot say something else than the code. */
function properties() {
  const entry = at('src/components/index.ts');
  const program = ts.createProgram([entry], { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, strict: true, skipLibCheck: true });
  const checker = program.getTypeChecker();
  const printer = ts.createPrinter({ removeComments: true });
  /** Names such as `ButtonKind` say little, so a choice of texts is written out. */
  const written = (node, source) => {
    const type = ts.isTypeReferenceNode(node) && checker.getTypeFromTypeNode(node);
    if (type && type.isUnion() && type.types.every((part) => part.isStringLiteral())) {
      const alias = checker.getSymbolAtLocation(node.typeName);
      const { type: own } = (alias.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(alias) : alias).declarations[0];
      // In the order in which it is written, where it is written out.
      return own && ts.isUnionTypeNode(own) ? own.types.map((part) => `'${part.literal.text}'`).join(' | ') : type.types.map((part) => `'${part.value}'`).join(' | ');
    }
    return printer.printNode(ts.EmitHint.Unspecified, node, source).replace(/\s+/g, ' ').replaceAll('"', "'");
  };
  const result = {};
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)))) {
    const real = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = real.declarations?.find(ts.isInterfaceDeclaration);
    if (!declaration || !/(Props|Options)$/.test(symbol.name)) continue;
    const source = declaration.getSourceFile();
    const element = /ComponentProps<'(\w+)'>/.exec(declaration.heritageClauses?.[0]?.getText() ?? '')?.[1];
    const props = declaration.members.filter((member) => ts.isPropertySignature(member) && member.name.getText() !== 'className').map((member) => {
      const own = checker.getSymbolAtLocation(member.name);
      const fallback = own.getJsDocTags(checker).find((tag) => tag.name === 'default');
      return {
        name: own.name,
        type: written(member.type, source),
        text: ts.displayPartsToString(own.getDocumentationComment(checker)).replace(/\s+/g, ' '),
        ...(member.questionToken ? {} : { required: true }),
        ...(fallback ? { fallback: ts.displayPartsToString(fallback.text) } : {}),
      };
    });
    // `element` gets every other property.
    result[symbol.name.replace(/Props$/, '')] = { ...(element ? { element } : {}), props };
  }
  return result;
}
fs.writeFileSync(path.join(made, 'props.json'), JSON.stringify(properties(), null, 1) + '\n');

const filesIn = (folder) => (fs.existsSync(folder) ? fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name))) : []);
const next = filesIn(made);
for (const name of next) {
  const [from, to] = [path.join(made, name), at('dist', name)];
  if (fs.existsSync(to) && fs.readFileSync(to).equals(fs.readFileSync(from))) continue;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.renameSync(from, to);
}
for (const name of filesIn(at('dist'))) if (!next.includes(name)) fs.rmSync(at('dist', name));
