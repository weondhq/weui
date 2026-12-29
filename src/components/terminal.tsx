'use client';
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { TERMINAL_THEMES, type TerminalTheme } from '../colors/terminal.js';
import { CopyButton } from './copy-button.js';
import { cx } from './cx.js';

/** A line of output: a text, or parts with a color. `wait` is the pause before it, in milliseconds. */
export interface TerminalLine {
  text: ReactNode;
  tone?: 'normal' | 'quiet' | 'good' | 'bad' | 'warning' | 'info' | 'accent';
  wait?: number;
}
export type TerminalOutput = string | readonly (string | TerminalLine)[];

export interface TerminalProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  /** What stands in the title bar. */
  title?: ReactNode;
  /** What each command answers: lines, or a function that gets the words after the command. */
  commands?: Record<string, TerminalOutput | ((words: string[]) => TerminalOutput | void)>;
  /** Commands that are typed by themselves at the start, one after the other. */
  script?: readonly string[];
  /** What stands before every command. @default '$' */
  prompt?: string;
  /** Colors of the terminal. @default 'dark' */
  theme?: keyof typeof TERMINAL_THEMES | TerminalTheme;
  /** Whether somebody can type. @default true */
  interactive?: boolean;
  /** Height in pixels. The lines scroll inside. @default 320 */
  height?: number;
  /** The look: a title bar with the name, one with marks, or no title bar. @default 'bar' */
  variant?: 'bar' | 'window' | 'plain';
}

interface Entry {
  id: number;
  command?: string;
  line?: TerminalLine;
}
const asLine = (line: string | TerminalLine): TerminalLine => (typeof line === 'string' ? { text: line } : line);

/** A terminal to look at or to try. Arrow up brings back a command, Tab completes one, and pressing an old one runs it again. */
export function Terminal({ title = 'Terminal', commands = {}, script = [], prompt = '$', theme = 'dark', interactive = true, height = 320, variant = 'bar', className, style, ...props }: TerminalProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [typed, setTyped] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const alive = useRef(0);
  const id = useRef(0);
  const hadFocus = useRef(false);
  const { background, text, cursor, colors } = typeof theme === 'string' ? TERMINAL_THEMES[theme] : theme;
  const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(screen.current?.closest('[data-motion="off"]'));
  const add = (entry: Omit<Entry, 'id'>) => setEntries((all) => [...all.slice(-300), { ...entry, id: ++id.current }]);
  const pause = (time: number) => new Promise((done) => setTimeout(done, isCalm() ? 0 : time));

  const run = async (command: string, round = alive.current) => {
    const [name = '', ...words] = command.trim().split(/\s+/);
    add({ command });
    if (!name) return;
    setHistory((all) => [...all.filter((old) => old !== command), command]);
    setBack(0);
    if (name === 'clear') return setEntries([]);
    // The longest name wins, so that "git status" can answer differently from "git".
    const known = Object.keys(commands).filter((key) => `${command.trim()} `.startsWith(`${key} `)).sort((a, b) => b.length - a.length)[0];
    if (known === undefined) return add({ line: { text: `${name}: command not found. Try ${Object.keys(commands)[0] ?? 'clear'}.`, tone: 'bad' } });
    const answer = commands[known]!;
    const output = typeof answer === 'function' ? answer(known === name ? words : command.trim().slice(known.length).trim().split(/\s+/).filter(Boolean)) : answer;
    if (!output) return;
    setIsBusy(true);
    for (const line of (typeof output === 'string' ? output.split('\n') : output).map(asLine)) {
      await pause(line.wait ?? 28);
      if (round !== alive.current) return;
      add({ line });
    }
    setIsBusy(false);
  };

  /** What a person starts ends the commands that type themselves. */
  const start = (command: string) => {
    alive.current++;
    hadFocus.current = document.activeElement === field.current;
    setTyped('');
    void run(command);
  };
  // The field cannot be used while a command runs, and loses the focus.
  useEffect(() => { if (!isBusy && hadFocus.current) { hadFocus.current = false; field.current?.focus({ preventScroll: true }); } }, [isBusy]);

  const latest = useRef(run);
  latest.current = run;
  const key = script.join('\n');
  useEffect(() => {
    const round = ++alive.current;
    setEntries([]);
    setIsBusy(false);
    void (async () => {
      for (const command of script) {
        await pause(500);
        for (let length = 1; length <= command.length && !isCalm(); length++) {
          if (round !== alive.current) return;
          setTyped(command.slice(0, length));
          await pause(36 + ((length * 29) % 50));
        }
        await pause(260);
        if (round !== alive.current) return;
        setTyped('');
        await latest.current(command, round);
      }
    })();
    return () => { alive.current++; };
  }, [key]);
  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight }); }, [entries, typed]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      start(typed);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = Math.min(history.length, Math.max(0, back + (event.key === 'ArrowUp' ? 1 : -1)));
      setBack(next);
      setTyped(next ? history[history.length - next]! : '');
    } else if (event.key === 'Tab' && typed) {
      const fitting = [...Object.keys(commands), 'clear'].filter((name) => name.startsWith(typed));
      if (!fitting.length) return;
      event.preventDefault();
      setTyped(fitting[0]!);
    } else if (event.key.toLowerCase() === 'l' && event.ctrlKey) {
      event.preventDefault();
      setEntries([]);
    }
  };
  const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
  const paint = { '--back': background, '--front': text, '--cursor': cursor, ...Object.fromEntries(colors.map((color, index) => [`--${index > 7 ? 'bright-' : ''}${names[index % 8]}`, color])) } as CSSProperties;
  return (
    <section className={cx('wui-terminal', className)} data-variant={variant} style={{ ...paint, ...style }} aria-label={typeof title === 'string' ? title : 'Terminal'} {...props}>
      {variant !== 'plain' && (
        <header>
          {variant === 'window' && <span aria-hidden="true"><i /><i /><i /></span>}
          <strong>{title}</strong>
          <CopyButton iconOnly label="Copy the commands" text={entries.flatMap(({ command }) => (command ? [command] : [])).join('\n')} />
        </header>
      )}
      <div ref={screen} style={{ height }} role="log" aria-label="Output" tabIndex={0} onClick={() => { if (!getSelection()?.toString()) field.current?.focus({ preventScroll: true }); }}>
        {entries.map(({ id: entry, command, line }) => (command !== undefined
          ? <p key={entry}><b aria-hidden="true">{prompt}</b>{interactive ? <button type="button" title="Run it again" disabled={isBusy} onClick={() => start(command)}>{command}</button> : command}</p>
          : <p key={entry} data-tone={line!.tone}>{line!.text}</p>))}
        <p className="wui-terminal-line" hidden={isBusy}>
          <b aria-hidden="true">{prompt}</b>
          <span>{typed}<i aria-hidden="true" /></span>
          {interactive && <input ref={field} value={typed} disabled={isBusy} aria-label="Command" autoCapitalize="off" autoComplete="off" spellCheck={false} onChange={(event) => { alive.current++; setTyped(event.target.value); }} onKeyDown={onKeyDown} />}
        </p>
      </div>
    </section>
  );
}
