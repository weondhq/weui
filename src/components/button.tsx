import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';
import { Spinner } from './spinner.js';

export type ButtonKind = 'solid' | 'accent' | 'soft' | 'line' | 'raised' | 'quiet' | 'danger';
export type ControlSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends ComponentProps<'button'> {
  /** How much weight the button has. One solid or accent button per view is enough. @default 'solid' */
  kind?: ButtonKind;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Stands before the label. */
  icon?: ReactNode;
  /** Stands after the label. */
  iconAfter?: ReactNode;
  /** Shows a spinner in place of the icon and ignores presses. The label stays readable. @default false */
  isLoading?: boolean;
}

/** Starts an action. */
export function Button({ kind = 'solid', size = 'medium', icon, iconAfter, isLoading = false, disabled, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cx('wui-button', className)} data-kind={kind} data-size={size} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...props}>
      {isLoading ? <Spinner size={14} label="" /> : icon}
      {children}
      {iconAfter}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<'a'> {
  /** The same as for `Button`. @default 'solid' */
  kind?: ButtonKind;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Stands before the label. */
  icon?: ReactNode;
  /** Stands after the label. */
  iconAfter?: ReactNode;
}

/** Leads to another page and looks like a button. */
export function ButtonLink({ kind = 'solid', size = 'medium', icon, iconAfter, className, children, ...props }: ButtonLinkProps) {
  return (
    <a className={cx('wui-button', className)} data-kind={kind} data-size={size} {...props}>
      {icon}
      {children}
      {iconAfter}
    </a>
  );
}

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label' | 'children'> {
  /** What the button does. Screen readers say it, and it shows when the pointer rests on the button. */
  label: string;
  /** The icon. */
  icon: ReactNode;
  /** The same as for `Button`. @default 'quiet' */
  kind?: ButtonKind;
  /** 32, 40 or 48 pixels wide and high. @default 'medium' */
  size?: ControlSize;
}

/** A square button that has only an icon. */
export function IconButton({ label, icon, kind = 'quiet', size = 'medium', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} className={cx('wui-button', 'wui-button--icon', className)} data-kind={kind} data-size={size} aria-label={label} title={label} {...props}>
      {icon}
    </button>
  );
}

export interface ButtonGroupProps extends ComponentProps<'div'> {
  /** What the buttons have in common. Only for screen readers. */
  label: string;
  /** `Button`, `IconButton` or `Menu` elements of the same size. */
  children: ReactNode;
}

/** Buttons that belong together, without space between them. */
export function ButtonGroup({ label, className, ...props }: ButtonGroupProps) {
  return <div className={cx('wui-button-group', className)} role="group" aria-label={label} {...props} />;
}
