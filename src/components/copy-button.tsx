'use client';
import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon } from '../assets/icons.js';
import { Button, IconButton, type ButtonVariant, type ControlSize } from './button.js';

/** Puts a text on the clipboard and says for a moment whether it worked. */
export function useCopy(duration = 1600) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    let next: 'copied' | 'failed' = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = 'failed';
    }
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState('idle'), duration);
    return next === 'copied';
  };
  return { state, copy };
}

export interface CopyButtonProps {
  /** What lands on the clipboard. */
  text: string;
  /** What the button says. @default 'Copy' */
  label?: string;
  /** Hides the label and leaves the icon. Screen readers still say the label. @default false */
  iconOnly?: boolean;
  /** The same as for `Button`. @default 'ghost' */
  variant?: ButtonVariant;
  /** 32, 40 or 48 pixels high. @default 'small' */
  size?: ControlSize;
  className?: string;
}

/** Copies a text and says so. */
export function CopyButton({ text, label = 'Copy', iconOnly = false, variant = 'ghost', size = 'small', className }: CopyButtonProps) {
  const { state, copy } = useCopy();
  const said = state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : label;
  const icon = state === 'copied' ? <CheckIcon /> : <CopyIcon />;
  const shared = { variant, size, className, icon, onClick: () => void copy(text) };
  return iconOnly ? <IconButton label={said} {...shared} /> : <Button {...shared}><span aria-live="polite">{said}</span></Button>;
}
