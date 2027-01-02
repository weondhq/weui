import { useMemo, type ReactNode } from 'react';
import { CopyButton } from './copy-button.js';
import { cx } from './cx.js';
import { tokenLines, type Language } from './highlight.js';

export interface CodeBlockProps {
  /** The code. */
  code: string;
  /** Decides the colors. @default 'tsx' */
  language?: Language;
  /** The name of the file, or what the code does. */
  title?: ReactNode;
  /** Numbers in front of the lines. They are not copied. @default false */
  showLineNumbers?: boolean;
  /** Numbers of the lines to point out. The first one is 1. */
  highlightLines?: readonly number[];
  className?: string;
}

/** Code with colors and a button to copy it. */
export function CodeBlock({ code, language = 'tsx', title, showLineNumbers = false, highlightLines, className }: CodeBlockProps) {
  const text = code.replace(/\n$/, '');
  const lines = useMemo(() => tokenLines(text, language), [text, language]);
  return (
    <div className={cx('wui-code', className)}>
      {title && <div className="wui-code-title">{title}</div>}
      <CopyButton text={text} label="Copy code" iconOnly />
      <pre tabIndex={0} data-numbers={showLineNumbers || undefined}>
        <code>
          {lines.map((line, index) => (
            <span key={index} data-marked={highlightLines?.includes(index + 1) || undefined}>
              {line.map(({ kind, text: part }, i) => (kind === 'plain' ? part : <i key={i} data-kind={kind}>{part}</i>))}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export interface SnippetProps {
  /** One command, or several that run one after the other. */
  command: string | readonly string[];
  className?: string;
}

/** A command for the terminal. The dollar sign is not copied. */
export function Snippet({ command, className }: SnippetProps) {
  const lines = [command].flat();
  return (
    <div className={cx('wui-snippet', className)}>
      <pre tabIndex={0}><code>{lines.map((line, index) => <span key={index}>{line}{'\n'}</span>)}</code></pre>
      <CopyButton text={lines.join('\n')} label="Copy command" iconOnly />
    </div>
  );
}
