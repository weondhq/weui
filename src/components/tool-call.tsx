import type { ComponentProps, ReactNode } from 'react';
import { ChevronRightIcon, FileIcon, ShieldIcon, ToolIcon } from '../assets/icons.js';
import { Button } from './button.js';
import { cx } from './cx.js';
import { StepMark, type StepState } from './stepper.js';

export interface ToolCallProps extends Omit<ComponentProps<'details'>, 'children'> {
  /** The tool, such as `read_file`. */
  name: string;
  /** What it works on, such as a path or a search. */
  target?: ReactNode;
  /** Where it stands. */
  state: StepState;
  /** How long it took, such as "0.4 s". */
  duration?: ReactNode;
  /** What the tool was given, as text. */
  input?: string;
  /** What came back, as text. */
  output?: string;
  /** Replaces the icon of a tool. */
  icon?: ReactNode;
}

/** One use of a tool by an agent. The details stay closed until somebody opens them. */
export function ToolCall({ name, target, state, duration, input, output, icon = <ToolIcon size={15} />, className, ...props }: ToolCallProps) {
  return (
    <details className={cx('wui-tool', className)} data-state={state} {...props}>
      <summary>
        {icon}
        <code>{name}</code>
        {target && <span>{target}</span>}
        {duration && <small>{duration}</small>}
        <StepMark state={state} />
      </summary>
      {(input || output) && (
        <dl>
          {input && <div><dt>Input</dt><dd><pre tabIndex={0}>{input}</pre></dd></div>}
          {output && <div><dt>{state === 'failed' ? 'Error' : 'Output'}</dt><dd><pre tabIndex={0}>{output}</pre></dd></div>}
        </dl>
      )}
    </details>
  );
}

export interface ToolApprovalProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  /** What the agent wants to do, as a question. */
  title: ReactNode;
  /** What it means, and what it could change. */
  text?: ReactNode;
  /** The exact command or address. */
  command?: string;
  /** The person says yes, this once. */
  onAllow: () => void;
  /** The person says no. */
  onDeny: () => void;
  /** The person says yes, also for the next times. Without it, the button is not there. */
  onAlways?: () => void;
  /** The answer that was given. Replaces the buttons. */
  answer?: 'allowed' | 'denied';
}

const INVISIBLE = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
const TURNS_TEXT = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
/** Writes characters that hide or turn text around as what they are, so that what is read is what runs. */
const escaped = (text: string, signs: RegExp) => text.replace(signs, (sign) => `\\u${sign.charCodeAt(0).toString(16).padStart(4, '0')}`);

/** An agent asks before it does something that matters. */
export function ToolApproval({ title, text, command, onAllow, onDeny, onAlways, answer, className, ...props }: ToolApprovalProps) {
  return (
    <section className={cx('wui-tool-approval', className)} data-answer={answer} {...props}>
      <header><ShieldIcon size={18} /><strong>{title}</strong></header>
      {text && <p>{text}</p>}
      {command && <pre tabIndex={0}><code>{escaped(command, INVISIBLE)}</code></pre>}
      <footer>
        {answer ? <span role="status">{answer === 'allowed' ? 'You allowed this.' : 'You said no.'}</span> : (
          <>
            <Button size="small" onClick={onAllow}>Allow once</Button>
            {onAlways && <Button size="small" variant="outline" onClick={onAlways}>Always allow</Button>}
            <Button size="small" variant="ghost" onClick={onDeny}>Deny</Button>
          </>
        )}
      </footer>
    </section>
  );
}

export interface CodeDiffProps extends Omit<ComponentProps<'details'>, 'children'> {
  /** The path of the file. */
  file: string;
  /** Lines that begin with `+`, `-` or a space, as in the output of `git diff`. */
  patch: string;
}

/** Leaves out the lines that name the files. A changed line can look like one, as “++ x” becomes “+++ x” in a diff. */
function changedLines(patch: string): string[] {
  const lines = patch.replace(/\n$/, '').split('\n');
  let isHeader = true;
  return lines.filter((line, index) => {
    if (line.startsWith('diff ')) isHeader = true;
    if (!isHeader) return true;
    if (/^(?:diff |index )/.test(line) || (line.startsWith('--- ') && lines[index + 1]?.startsWith('+++ '))) return false;
    isHeader = false;
    return !(line.startsWith('+++ ') && lines[index - 1]?.startsWith('--- '));
  });
}

/** What changed in a file. */
export function CodeDiff({ file, patch, className, ...props }: CodeDiffProps) {
  const lines = changedLines(patch);
  const count = (sign: string) => lines.filter((line) => line.startsWith(sign)).length;
  return (
    <details className={cx('wui-diff', className)} open {...props}>
      <summary>
        <ChevronRightIcon size={14} /><FileIcon size={15} /><code>{file}</code>
        <ins aria-label={`${count('+')} lines added`}>+{count('+')}</ins><del aria-label={`${count('-')} lines removed`}>−{count('-')}</del>
      </summary>
      <pre tabIndex={0}><code>
        {lines.map((line, index) => <span key={index} data-kind={line.startsWith('+') ? 'added' : line.startsWith('-') ? 'removed' : line.startsWith('@@') ? 'place' : undefined}>{escaped(line, TURNS_TEXT) || ' '}{'\n'}</span>)}
      </code></pre>
    </details>
  );
}
