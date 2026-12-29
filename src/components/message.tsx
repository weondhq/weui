import type { ComponentProps, ReactNode } from 'react';
import { ChevronRightIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { Spinner } from './spinner.js';

export interface MessageProps extends ComponentProps<'article'> {
  /** Who wrote it. Decides the side and the look. */
  from: 'user' | 'assistant';
  /** The name above the message. */
  name?: ReactNode;
  /** Stands next to the message, such as an `Avatar` or an icon. */
  avatar?: ReactNode;
  /** The text is still coming in. Shows a cursor at its end. @default false */
  isStreaming?: boolean;
  /** Buttons below the message, such as copy and try again. */
  actions?: ReactNode;
  /** The look: a bubble only for the person, bubbles for both, or none. @default 'mixed' */
  kind?: 'mixed' | 'bubbles' | 'plain';
}

/** One turn of a conversation. */
export function Message({ from, name, avatar, isStreaming = false, actions, kind = 'mixed', className, children, ...props }: MessageProps) {
  return (
    <article className={cx('wui-message', className)} data-from={from} data-kind={kind} aria-busy={isStreaming || undefined} aria-label={typeof name === 'string' ? name : from === 'user' ? 'You' : 'Assistant'} {...props}>
      {avatar && <span className="wui-message-avatar">{avatar}</span>}
      <div>
        {name && <strong>{name}</strong>}
        <div className="wui-message-text">{children}{isStreaming && <i aria-hidden="true" />}</div>
        {actions && !isStreaming && <footer>{actions}</footer>}
      </div>
    </article>
  );
}

export interface ThinkingProps extends Omit<ComponentProps<'details'>, 'children'> {
  /** The thoughts. They stay closed until somebody opens them. */
  children?: ReactNode;
  /** Whether the model still thinks. @default false */
  isRunning?: boolean;
  /** How long it took, or has taken so far. */
  seconds?: number;
  /** What it says while it runs. @default 'Thinking' */
  label?: string;
}

/** What a model thinks before it answers. */
export function Thinking({ children, isRunning = false, seconds, label = 'Thinking', className, ...props }: ThinkingProps) {
  return (
    <details className={cx('wui-thinking', className)} data-running={isRunning || undefined} {...props}>
      <summary>
        {isRunning ? <Spinner size={14} label="" /> : <ChevronRightIcon size={14} />}
        <span>{isRunning ? label : seconds === undefined ? 'Thoughts' : `Thought for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`}</span>
        {isRunning && seconds !== undefined && <small>{seconds} s</small>}
      </summary>
      {children && <div>{children}</div>}
    </details>
  );
}

export interface SuggestionsProps extends Omit<ComponentProps<'div'>, 'onSelect' | 'children'> {
  /** What the suggestions are for. Only for screen readers. @default 'Suggestions' */
  label?: string;
  /** A text, or a text with an icon. */
  items: readonly (string | { text: string; icon?: ReactNode })[];
  /** Gets the text that was pressed. */
  onSelect: (text: string) => void;
}

/** Ways to begin, or to go on. */
export function Suggestions({ label = 'Suggestions', items, onSelect, className, ...props }: SuggestionsProps) {
  return (
    <div className={cx('wui-suggestions', className)} role="group" aria-label={label} {...props}>
      {items.map((item) => {
        const { text, icon } = typeof item === 'string' ? { text: item, icon: undefined } : item;
        return <button type="button" className="wui-chip" key={text} onClick={() => onSelect(text)}>{icon}{text}</button>;
      })}
    </div>
  );
}

export interface SourcesProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** `title` and `href` of every page, in the order of their numbers. */
  items: readonly { title: ReactNode; href: string }[];
}

/** Where an answer comes from. */
export function Sources({ items, className, ...props }: SourcesProps) {
  return (
    <ol className={cx('wui-sources', className)} aria-label="Sources" {...props}>
      {items.map(({ title, href }, index) => (
        <li key={href}>
          <a href={href}>
            <span>{index + 1}</span>
            <strong>{title}</strong>
            <small>{href.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</small>
          </a>
        </li>
      ))}
    </ol>
  );
}
