import type { ComponentProps, ReactNode } from 'react';
import { ChevronDownIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { StepMark, type StepState } from './stepper.js';

export interface TaskListProps extends Omit<ComponentProps<'details'>, 'title' | 'children'> {
  /** What the plan is for. @default 'Plan' */
  title?: ReactNode;
  /** `title` and `state` of every task, in their order. */
  items: readonly { title: ReactNode; state: StepState }[];
}

/** What an agent has done, does now, and will do. */
export function TaskList({ title = 'Plan', items, className, ...props }: TaskListProps) {
  const done = items.filter(({ state }) => state === 'done').length;
  return (
    <details className={cx('wui-tasks', className)} open {...props}>
      <summary><strong>{title}</strong><span>{done} of {items.length} done</span><ChevronDownIcon size={14} /></summary>
      <ol>{items.map(({ title: task, state }, index) => <li key={index} data-state={state} aria-current={state === 'running' ? 'step' : undefined}><StepMark state={state} /><span>{task}</span></li>)}</ol>
    </details>
  );
}

const WORDS: Record<StepState, string> = { done: 'Finished', running: 'Working', failed: 'Stopped with an error', waiting: 'Waits for you' };

export interface AgentCardProps extends Omit<ComponentProps<'article'>, 'children'> {
  /** The name of the agent. */
  name: ReactNode;
  /** What it works on right now. */
  task: ReactNode;
  /** Where it stands. */
  state: StepState;
  /** Replaces the word for the state. */
  note?: ReactNode;
  /** Stands before the name. */
  icon?: ReactNode;
  /** Small numbers, such as the time and the cost. */
  facts?: readonly { label: string; value: ReactNode }[];
  /** Buttons, such as open and stop. */
  actions?: ReactNode;
}

/** An agent that works in the background. */
export function AgentCard({ name, task, state, note = WORDS[state], icon, facts, actions, className, ...props }: AgentCardProps) {
  return (
    <article className={cx('wui-agent', className)} data-state={state} {...props}>
      <header>{icon && <span className="wui-card-icon">{icon}</span>}<strong>{name}</strong><span>{note}</span></header>
      <p>{task}</p>
      {/* It moves while the agent works, and stands still when it does not. */}
      <div aria-hidden="true">{Array.from({ length: 16 }, (_, index) => <i key={index} style={{ animationDelay: `${index * 90}ms` }} />)}</div>
      {(facts || actions) && (
        <footer>
          {facts && <dl>{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
          {actions}
        </footer>
      )}
    </article>
  );
}

export interface VoiceVisualizerProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Listening moves a little, speaking moves a lot. */
  state: 'idle' | 'listening' | 'speaking';
  /** Height in pixels. @default 32 */
  size?: number;
}

/** Shows that a voice assistant listens or speaks. */
export function VoiceVisualizer({ state, size = 32, className, style, ...props }: VoiceVisualizerProps) {
  return (
    <span className={cx('wui-voice', className)} data-state={state} role="img" aria-label={{ idle: 'Microphone off', listening: 'Listening', speaking: 'Speaking' }[state]} style={{ height: size, ...style }} {...props}>
      {[0.4, 0.75, 1, 0.6, 0.9, 0.5, 0.7].map((part, index) => <i key={index} style={{ height: `${part * 100}%`, animationDelay: `${index * -170}ms` }} />)}
    </span>
  );
}
