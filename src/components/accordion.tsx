import type { ComponentProps, ReactNode } from 'react';
import { PlusIcon } from '../assets/icons.js';
import { cx } from './cx.js';

export interface AccordionProps extends ComponentProps<'div'> {
  /** `AccordionItem` elements. */
  children: ReactNode;
  /** The look: lines between the items, or a box around each of them. @default 'lines' */
  variant?: 'lines' | 'separated';
}

/** Questions that open one below the other. Works without JavaScript, and the browser's search finds closed parts. */
export function Accordion({ variant = 'lines', className, ...props }: AccordionProps) {
  return <div className={cx('wui-accordion', className)} data-variant={variant} {...props} />;
}

export interface AccordionItemProps extends Omit<ComponentProps<'details'>, 'title'> {
  /** The line that is always there. */
  title: ReactNode;
  /** What opens. */
  children: ReactNode;
  /** Items with the same name close each other. */
  name?: string;
  /** Whether it is open at the start. @default false */
  open?: boolean;
}

export function AccordionItem({ title, children, ...props }: AccordionItemProps) {
  return (
    <details {...props}>
      <summary>{title}<PlusIcon /></summary>
      <div>{children}</div>
    </details>
  );
}
