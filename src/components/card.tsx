import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export interface CardProps extends Omit<ComponentProps<'article'>, 'title'> {
  /** What the card is about. */
  title?: ReactNode;
  /** One or two sentences below the title. */
  text?: ReactNode;
  /** Stands above the title. */
  icon?: ReactNode;
  /** Stands at the right end of the title, such as a badge or a menu. */
  aside?: ReactNode;
  /** Buttons and links at the lower end. */
  actions?: ReactNode;
  /** The look: a frame, a tinted area, a lower edge, or a solid area. @default 'outline' */
  variant?: 'outline' | 'soft' | 'raised' | 'solid';
  /** Makes the whole card a link. */
  href?: string;
}

/** Holds together what belongs to one thing. */
export function Card({ title, text, icon, aside, actions, variant = 'outline', href, className, children, ...props }: CardProps) {
  return (
    <article className={cx('wui-card', className)} data-variant={variant} data-link={href ? '' : undefined} {...props}>
      {icon && <span className="wui-card-icon">{icon}</span>}
      {(title || aside) && (
        <header>
          <strong>{href ? <a href={href}>{title}</a> : title}</strong>
          {aside}
        </header>
      )}
      {text && <p>{text}</p>}
      {children}
      {actions && <footer>{actions}</footer>}
    </article>
  );
}

export interface StatProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What is counted. */
  label: ReactNode;
  /** The number, written the way it should be read. */
  value: ReactNode;
  /** How it changed, such as "+12%". */
  change?: string;
  /** Whether the change is good news. Decides the color. */
  isGood?: boolean;
  /** Stands before the label. */
  icon?: ReactNode;
  /** A small chart below, such as `Sparkline` or `SparkBars`. */
  chart?: ReactNode;
}

/** One number that matters, with how it changed. */
export function Stat({ label, value, change, isGood, icon, chart, className, ...props }: StatProps) {
  return (
    <div className={cx('wui-stat', className)} {...props}>
      <span>{icon && <span className="wui-stat-icon">{icon}</span>}{label}</span>
      <strong>{value}{change && <small data-good={isGood}>{change}</small>}</strong>
      {chart}
    </div>
  );
}
