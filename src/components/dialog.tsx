'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CloseIcon } from '../assets/icons.js';
import { Button, IconButton } from './button.js';
import { cx } from './cx.js';
import { Field } from './field.js';
import { Input } from './input.js';

export interface DialogProps {
  /** Whether it shows. */
  isOpen: boolean;
  /** Escape, the cross and a press outside call it. Set `isOpen` to false there. */
  onClose: () => void;
  /** What the window is for. */
  title: ReactNode;
  /** One or two sentences below the title. */
  description?: ReactNode;
  /** The content. */
  children?: ReactNode;
  /** Buttons at the lower end. The main one comes last. */
  actions?: ReactNode;
  /** Keeps the dialog open while something runs that must not be left. @default false */
  isBusy?: boolean;
  /** Greatest width in pixels. @default 480 */
  width?: number;
  /** A sheet stands at the right edge, over the full height. @default 'center' */
  placement?: 'center' | 'sheet';
  className?: string;
}

/** A window over the page. The rest of the page waits until it is closed. */
export function Dialog({ isOpen, onClose, title, description, children, actions, isBusy = false, width = 480, placement = 'center', className }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) {
      element.showModal();
      // To where the work starts, or to the safe button, and not to the cross.
      element.querySelector<HTMLElement>('[autofocus], .wui-dialog-content :is(input, select, textarea):enabled, .wui-dialog-body > footer button:enabled')?.focus();
    }
    if (!isOpen && element.open) element.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      className={cx('wui-dialog', className)}
      data-placement={placement}
      style={{ maxWidth: width }}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-text` : undefined}
      onCancel={(event) => {
        if (event.target !== dialog.current) return;
        event.preventDefault();
        if (!isBusy) onClose();
      }}
      // A press that starts inside, such as marking text, does not close the dialog when it ends outside.
      onPointerDown={(event) => { pressedOutside.current = event.target === dialog.current; }}
      onClick={(event) => {
        if (event.target === dialog.current && pressedOutside.current && !isBusy) onClose();
      }}
    >
      {isOpen && (
        <div className="wui-dialog-body">
          <header>
            <h2 id={`${id}-title`}>{title}</h2>
            <IconButton label="Close" size="small" icon={<CloseIcon />} onClick={onClose} disabled={isBusy} />
          </header>
          {description && <p id={`${id}-text`}>{description}</p>}
          {children && <div className="wui-dialog-content">{children}</div>}
          {actions && <footer>{actions}</footer>}
        </div>
      )}
    </dialog>
  );
}

export interface ConfirmDialogProps {
  /** Whether it shows. */
  isOpen: boolean;
  /** Runs when the person says no, or presses Escape. */
  onClose: () => void;
  /** Runs when the person agrees. The dialog stays open, so that it can show `isBusy` and `error`. */
  onConfirm: () => void;
  /** The question. */
  title: ReactNode;
  /** What will happen, and whether it can be undone. */
  description: ReactNode;
  /** Names the action, such as "Delete project". */
  confirmLabel: string;
  /** The way out. @default 'Cancel' */
  cancelLabel?: string;
  /** Red, for what deletes or stops something. @default false */
  isDangerous?: boolean;
  /** The person has to type this text first, such as the name of the project. */
  typeToConfirm?: string;
  /** Shows that the action runs, and keeps the dialog open. @default false */
  isBusy?: boolean;
  /** Why it did not work. */
  error?: ReactNode;
}

/** Asks before something that cannot be taken back. */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, description, confirmLabel, cancelLabel = 'Cancel', isDangerous = false, typeToConfirm, isBusy = false, error }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (!isOpen) setTyped('');
  }, [isOpen]);
  const isReady = !typeToConfirm || typed.trim() === typeToConfirm;
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      isBusy={isBusy}
      actions={
        <>
          <Button kind="line" onClick={onClose} disabled={isBusy}>{cancelLabel}</Button>
          <Button kind={isDangerous ? 'danger' : 'solid'} onClick={onConfirm} disabled={!isReady} isLoading={isBusy}>{confirmLabel}</Button>
        </>
      }
    >
      {typeToConfirm ? (
        <Field label={<>Type {typeToConfirm} to confirm</>} error={error}>
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} onKeyDown={(event) => {
            if (event.key === 'Enter' && isReady && !isBusy) onConfirm();
          }} />
        </Field>
      ) : error ? <p className="wui-dialog-error" role="alert">{error}</p> : undefined}
    </Dialog>
  );
}
