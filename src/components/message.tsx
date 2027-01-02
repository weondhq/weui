import type { ComponentProps, ReactNode } from 'react';
import { ChevronRightIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { Spinner } from './spinner.js';

export interface ChatMessageProps extends ComponentProps<'article'> {
  /** Who wrote it. Decides the side and the look. */
  from: 'user' | 'assistant';
  /** The name above the message. */
  name?: ReactNode;
  /** Stands next to the message, such as an `Avatar` or an icon. */
  avatar?: ReactNode;
  /** The text is still coming in. Shows a cursor at its end. @default false */
  streaming?: boolean;
  /** Buttons below the message, such as copy and try again. */
  actions?: ReactNode;
  /** The look: a bubble only for the person, bubbles for both, or none. @default 'mixed' */
  variant?: 'mixed' | 'bubbles' | 'plain';
}

/** One turn of a conversation. */
export function ChatMessage({ from, name, avatar, streaming = false, actions, variant = 'mixed', className, children, ...props }: ChatMessageProps) {
  return (
    <article className={cx('wui-message', className)} data-from={from} data-variant={variant} aria-busy={streaming || undefined} aria-label={typeof name === 'string' ? name : from === 'user' ? 'You' : 'Assistant'} {...props}>
      {avatar && <span className="wui-message-avatar">{avatar}</span>}
      <div>
        {name && <strong>{name}</strong>}
        <div className="wui-message-text">{children}{streaming && <i aria-hidden="true" />}</div>
        {actions && !streaming && <footer>{actions}</footer>}
      </div>
    </article>
  );
}

export interface ReasoningProps extends Omit<ComponentProps<'details'>, 'children'> {
  /** The thoughts. They stay closed until somebody opens them. */
  children?: ReactNode;
  /** Whether the model still thinks. @default false */
  running?: boolean;
  /** How long it took, or has taken so far. */
  seconds?: number;
  /** What it says while it runs. @default 'Reasoning' */
  label?: string;
}

/** What a model thinks before it answers. */
export function Reasoning({ children, running = false, seconds, label = 'Reasoning', className, ...props }: ReasoningProps) {
  return (
    <details className={cx('wui-reasoning', className)} data-running={running || undefined} {...props}>
      <summary>
        {running ? <Spinner size={14} label="" /> : <ChevronRightIcon size={14} />}
        <span>{running ? label : seconds === undefined ? 'Thoughts' : `Thought for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`}</span>
        {running && seconds !== undefined && <small>{seconds} s</small>}
      </summary>
      {children && <div>{children}</div>}
    </details>
  );
}

export interface PromptSuggestionsProps extends Omit<ComponentProps<'div'>, 'onSelect' | 'children'> {
  /** What the suggestions are for. Only for screen readers. @default 'Suggestions' */
  label?: string;
  /** A text, or a text with an icon. */
  items: readonly (string | { text: string; icon?: ReactNode })[];
  /** Gets the text that was pressed. */
  onSelect: (text: string) => void;
}

/** Ways to begin, or to go on. */
export function PromptSuggestions({ label = 'Suggestions', items, onSelect, className, ...props }: PromptSuggestionsProps) {
  return (
    <div className={cx('wui-suggestions', className)} role="group" aria-label={label} {...props}>
      {items.map((item) => {
        const { text, icon } = typeof item === 'string' ? { text: item, icon: undefined } : item;
        return <button type="button" className="wui-chip" key={text} onClick={() => onSelect(text)}>{icon}{text}</button>;
      })}
    </div>
  );
}

export interface CitationsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** `title` and `href` of every page, in the order of their numbers. */
  items: readonly { title: ReactNode; href: string }[];
}

/** The site that a link really leads to: in https://trusted.example@other.example/ that is the second name. Null for what is no web address. */
function hostOf(href: string): string | null {
  try {
    const { protocol, hostname } = new URL(href, 'https://own.invalid');
    if (protocol !== 'https:' && protocol !== 'http:') return null;
    return hostname === 'own.invalid' ? '' : hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/** Where an answer comes from. */
export function Citations({ items, className, ...props }: CitationsProps) {
  return (
    <ol className={cx('wui-sources', className)} aria-label="Citations" {...props}>
      {items.map(({ title, href }, index) => (
        <li key={index}>
          <a href={hostOf(href) === null ? undefined : href}>
            <span>{index + 1}</span>
            <strong>{title}</strong>
            <small>{hostOf(href)}</small>
          </a>
        </li>
      ))}
    </ol>
  );
}
