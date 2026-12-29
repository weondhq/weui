import { Children, type ComponentProps, type ReactNode } from 'react';
import { cx } from './cx.js';

const COLORS = ['purple', 'sky', 'green', 'amber', 'red'] as const;

/** The same name always gets the same color. */
function colorOf(name: string) {
  let sum = 0;
  for (const char of name) sum = (sum * 31 + char.codePointAt(0)!) % 9973;
  return COLORS[sum % COLORS.length]!;
}
const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words.at(-1)![0] : '')).toUpperCase();
};

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The person or team. Gives the initials, the color, and what a screen reader says. */
  name: string;
  /** Address of a picture. Without it the initials show. */
  src?: string;
  /** Width and height in pixels. @default 32 */
  size?: number;
}

/** A person or a team as a small picture. */
export function Avatar({ name, src, size = 32, className, style, ...props }: AvatarProps) {
  return (
    <span className={cx('wui-avatar', className)} data-color={src ? undefined : colorOf(name)} role="img" aria-label={name} title={name} style={{ width: size, height: size, fontSize: Math.round(size * 0.4), ...style }} {...props}>
      {src ? <img src={src} alt="" width={size} height={size} /> : initials(name)}
    </span>
  );
}

export interface AvatarGroupProps extends ComponentProps<'span'> {
  /** `Avatar` elements. */
  children: ReactNode;
  /** How many show before the rest becomes a number. @default 4 */
  max?: number;
  /** Width and height of the number in pixels. Give the avatars the same size. @default 32 */
  size?: number;
}

/** Several avatars in a row, with a number for those that do not fit. */
export function AvatarGroup({ children, max = 4, size = 32, className, ...props }: AvatarGroupProps) {
  const all = Children.toArray(children);
  const rest = all.length - max;
  return (
    <span className={cx('wui-avatar-group', className)} role="group" {...props}>
      {all.slice(0, max)}
      {rest > 0 && <span className={cx('wui-avatar')} role="img" aria-label={`and ${rest} more`} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>+{rest}</span>}
    </span>
  );
}
