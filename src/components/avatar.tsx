import { Children, type ComponentProps, type ReactNode } from 'react';
import type { ColorName } from '../colors/scales.js';
import { colorVars } from './color-vars.js';
import { cx } from './cx.js';

const COLORS: ColorName[] = ['purple', 'coral', 'teal', 'pink', 'blue', 'lime', 'orchid', 'amber', 'cyan', 'rose', 'green', 'sky', 'orange', 'indigo', 'mint', 'magenta', 'emerald', 'violet', 'yellow', 'azure'];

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

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children' | 'color'> {
  /** The person or team. Gives the initials, the color, and what a screen reader says. */
  name: string;
  /** Address of a picture. Without it the initials show. */
  src?: string;
  /** Width and height in pixels. @default 32 */
  size?: number;
  /** Replaces the color that the name gets. */
  color?: ColorName;
}

/** A person or a team as a small picture. */
export function Avatar({ name, src, size = 32, color = colorOf(name), className, style, ...props }: AvatarProps) {
  return (
    <span className={cx('wui-avatar', className)} role="img" aria-label={name} title={name} style={{ ...(src ? {} : colorVars(color)), width: size, height: size, fontSize: Math.round(size * 0.4), ...style }} {...props}>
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
