import type { ComponentProps, ReactNode } from 'react';
import { CheckIcon, CloseIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { Spinner } from './spinner.js';

export type StepState = 'done' | 'running' | 'failed' | 'waiting';

/** The mark of a state, with a word for screen readers. */
export function StepMark({ state, children }: { state: StepState; children?: ReactNode }) {
  const names = { done: 'Done', running: 'Running', failed: 'Failed', waiting: 'Not started' };
  return (
    <span className="wui-step-mark" data-state={state} role="img" aria-label={names[state]}>
      {state === 'done' ? <CheckIcon size={18} /> : state === 'failed' ? <CloseIcon size={18} /> : state === 'running' ? <Spinner variant="ring" size={15} label="" /> : children}
    </span>
  );
}

export interface StepperProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** `title` and `state` of every step, and if needed `text`. */
  items: readonly { title: ReactNode; text?: ReactNode; state: StepState }[];
  /** Side by side, or one below the other. @default 'row' */
  direction?: 'row' | 'column';
  /** The look: plain marks, marks in a frame, or one bar per step. @default 'marks' */
  variant?: 'marks' | 'numbered' | 'bar';
}

/** Where somebody stands in something with several parts. */
export function Stepper({ items, direction = 'row', variant = 'marks', className, ...props }: StepperProps) {
  return (
    <ol className={cx('wui-stepper', className)} data-direction={direction} data-variant={variant} {...props}>
      {items.map(({ title, text, state }, index) => (
        <li key={index} data-state={state} aria-current={state === 'running' ? 'step' : undefined}>
          <StepMark state={state}>{index + 1}</StepMark>
          <div><strong>{title}</strong>{text && <p>{text}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

export interface TimelineProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** `title` of every event, and if needed `time`, `text` and `icon`. The newest comes first. */
  items: readonly { title: ReactNode; time?: ReactNode; text?: ReactNode; icon?: ReactNode }[];
}

/** What happened, one event below the other. */
export function Timeline({ items, className, ...props }: TimelineProps) {
  return (
    <ol className={cx('wui-timeline', className)} {...props}>
      {items.map(({ title, time, text, icon }, index) => (
        <li key={index}>
          <span aria-hidden="true">{icon ?? <i />}</span>
          <div><strong>{title}</strong>{time && <small>{time}</small>}{text && <p>{text}</p>}</div>
        </li>
      ))}
    </ol>
  );
}
