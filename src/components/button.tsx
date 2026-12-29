import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';
import { Spinner } from './spinner.js';

export type ButtonVariant = 'primary' | 'accent' | 'soft' | 'outline' | 'raised' | 'ghost' | 'danger';
export type ButtonEffect = 'roll' | 'fill' | 'pixels';
export type ControlSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends ComponentProps<'button'> {
  /** How much weight the button has. One primary or accent button per view is enough. @default 'primary' */
  variant?: ButtonVariant;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Stands before the label. */
  icon?: ReactNode;
  /** Stands after the label. */
  iconAfter?: ReactNode;
  /** Shows a spinner in place of the icon and ignores presses. The label stays readable. @default false */
  loading?: boolean;
  /** What happens under the pointer: the label rolls, a second color fills the button, or small squares do. */
  effect?: ButtonEffect;
}

/** Squares that light up in an order that looks like chance and is always the same. */
const Pixels = () => <span className="wui-button-pixels" aria-hidden="true">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{ transitionDelay: `${(index * 37) % 260}ms` }} />)}</span>;

/** Starts an action. */
export function Button({ variant = 'primary', size = 'medium', icon, iconAfter, loading = false, effect, disabled, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cx('wui-button', className)} data-variant={variant} data-size={size} data-effect={effect} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {effect === 'pixels' && <Pixels />}
      {loading ? <Spinner size={14} label="" /> : icon}
      {effect === 'roll' ? <span className="wui-button-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span> : effect ? <span className="wui-button-label">{children}</span> : children}
      {iconAfter}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<'a'> {
  /** The same as for `Button`. @default 'primary' */
  variant?: ButtonVariant;
  /** 32, 40 or 48 pixels high. @default 'medium' */
  size?: ControlSize;
  /** Stands before the label. */
  icon?: ReactNode;
  /** Stands after the label. */
  iconAfter?: ReactNode;
}

/** Leads to another page and looks like a button. */
export function ButtonLink({ variant = 'primary', size = 'medium', icon, iconAfter, className, children, ...props }: ButtonLinkProps) {
  return (
    <a className={cx('wui-button', className)} data-variant={variant} data-size={size} {...props}>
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
  /** The same as for `Button`. @default 'ghost' */
  variant?: ButtonVariant;
  /** 32, 40 or 48 pixels wide and high. @default 'medium' */
  size?: ControlSize;
}

/** A square button that has only an icon. */
export function IconButton({ label, icon, variant = 'ghost', size = 'medium', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} className={cx('wui-button', 'wui-button--icon', className)} data-variant={variant} data-size={size} aria-label={label} title={label} {...props}>
      {icon}
    </button>
  );
}

export interface ButtonGroupProps extends ComponentProps<'div'> {
  /** What the buttons have in common. Only for screen readers. */
  label: string;
  /** `Button`, `IconButton` or `DropdownMenu` elements of the same size. */
  children: ReactNode;
}

/** Buttons that belong together, without space between them. */
export function ButtonGroup({ label, className, ...props }: ButtonGroupProps) {
  return <div className={cx('wui-button-group', className)} role="group" aria-label={label} {...props} />;
}
