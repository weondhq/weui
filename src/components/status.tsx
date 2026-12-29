import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export type StatusState = 'ready' | 'building' | 'waiting' | 'failed' | 'stopped';
const NAMES: Record<StatusState, string> = { ready: 'Ready', building: 'Building', waiting: 'Waiting', failed: 'Failed', stopped: 'Stopped' };

export interface StatusIndicatorProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Building is the only one that moves. */
  state: StatusState;
  /** Replaces the name of the state. */
  children?: ReactNode;
  /** Leaves only the mark. Screen readers still say the state. @default false */
  dotOnly?: boolean;
}

/** The state of a deployment, a server or a job. The word says it, so the color never stands alone. */
export function StatusIndicator({ state, children = NAMES[state], dotOnly = false, className, ...props }: StatusIndicatorProps) {
  return (
    <span className={cx('wui-status', className)} data-state={state} {...(dotOnly ? { role: 'img', 'aria-label': typeof children === 'string' ? children : NAMES[state] } : {})} {...props}>
      <i aria-hidden="true" />
      {!dotOnly && children}
    </span>
  );
}
