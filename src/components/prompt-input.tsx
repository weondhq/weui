'use client';
import { useRef, useState, type ReactNode } from 'react';
import { ArrowUpIcon, StopIcon } from '../assets/icons.js';
import { IconButton } from './button.js';
import { cx } from './cx.js';

export interface PromptInputProps {
  /** Gets the text when it is sent. Enter sends, Shift and Enter begin a new line. */
  onSubmit: (text: string) => void;
  /** The text, when you keep it yourself. */
  value?: string;
  /** Gets the text while it is typed. */
  onChange?: (text: string) => void;
  /** Shows while the field is empty, and names it for screen readers. @default 'Ask anything' */
  placeholder?: string;
  /** An answer is on its way. The button to send becomes one to stop. @default false */
  running?: boolean;
  /** Stops the answer. */
  onStop?: () => void;
  /** Stands above the text, such as attached files. */
  children?: ReactNode;
  /** Stands at the lower left, such as buttons to attach a file or to choose a model. */
  tools?: ReactNode;
  /** The look: a frame, a tinted area, or a frame with a lower edge. @default 'outline' */
  variant?: 'outline' | 'filled' | 'raised';
  className?: string;
}

/** Where somebody writes to an assistant. It grows with the text. */
export function PromptInput({ onSubmit, value, onChange, placeholder = 'Ask anything', running = false, onStop, children, tools, variant = 'outline', className }: PromptInputProps) {
  const [own, setOwn] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const text = value ?? own;
  const change = (next: string) => {
    setOwn(next);
    onChange?.(next);
  };
  const send = () => {
    if (running || !text.trim()) return;
    onSubmit(text.trim());
    change('');
  };
  return (
    <form
      className={cx('wui-prompt', className)}
      data-variant={variant}
      onSubmit={(event) => { event.preventDefault(); send(); }}
      // The whole box is the field.
      onClick={(event) => { if (event.target === event.currentTarget) field.current?.focus(); }}
    >
      {children && <div className="wui-prompt-above">{children}</div>}
      <textarea
        ref={field}
        rows={1}
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
      />
      <div className="wui-prompt-tools">
        {tools}
        {running && onStop
          ? <IconButton key="stop" label="Stop" variant="primary" size="small" icon={<StopIcon size={14} />} onClick={onStop} />
          : <IconButton key="send" label="Send" variant="primary" size="small" type="submit" icon={<ArrowUpIcon />} disabled={running || !text.trim()} />}
      </div>
    </form>
  );
}
