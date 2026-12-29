'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CloseIcon } from '../assets/icons.js';
import { Button, IconButton } from './button.js';
import { cx } from './cx.js';
import { Field } from './field.js';
import { Input } from './input.js';

export interface DialogProps {
  /** Whether it shows. */
  open: boolean;
  /** Escape, the cross and a press outside call it. Set `open` to false there. */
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
  busy?: boolean;
  /** Greatest width in pixels. @default 480 */
  width?: number;
  /** Where it stands. For the edges, use `Drawer`. @default 'center' */
  placement?: 'center' | 'top' | 'right' | 'left' | 'bottom';
  className?: string;
}

/** A window over the page. The rest of the page waits until it is closed. */
export function Dialog({ open, onClose, title, description, children, actions, busy = false, width = 480, placement = 'center', className }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      // To where the work starts, or to the safe button, and not to the cross.
      element.querySelector<HTMLElement>('[autofocus], .wui-dialog-content :is(input, select, textarea):enabled, .wui-dialog-body > footer button:enabled')?.focus();
    }
    if (!open && element.open) element.close();
  }, [open]);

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
        if (!busy) onClose();
      }}
      // Browsers close a dialog by themselves when Escape is pressed twice.
      onClose={(event) => {
        if (!open || event.target !== dialog.current) return;
        if (busy) dialog.current.showModal();
        else onClose();
      }}
      // A press that starts inside, such as marking text, does not close the dialog when it ends outside.
      onPointerDown={(event) => { pressedOutside.current = event.target === dialog.current; }}
      onClick={(event) => {
        if (event.target === dialog.current && pressedOutside.current && !busy) onClose();
      }}
    >
      {open && (
        <div className="wui-dialog-body">
          <header>
            <h2 id={`${id}-title`}>{title}</h2>
            <IconButton label="Close" size="small" icon={<CloseIcon />} onClick={onClose} disabled={busy} />
          </header>
          {description && <p id={`${id}-text`}>{description}</p>}
          {children && <div className="wui-dialog-content">{children}</div>}
          {actions && <footer>{actions}</footer>}
        </div>
      )}
    </dialog>
  );
}

export interface DrawerProps extends Omit<DialogProps, 'placement' | 'width'> {
  /** The edge it comes from. @default 'right' */
  side?: 'right' | 'left' | 'bottom';
  /** Its width in pixels. At the bottom it takes the full width. @default 420 */
  size?: number;
}

/** A panel that comes in from an edge. For longer content, and at the bottom for phones. */
export const Drawer = ({ side = 'right', size = 420, ...props }: DrawerProps) => <Dialog placement={side} width={side === 'bottom' ? 100_000 : size} {...props} />;

export interface AlertDialogProps {
  /** Whether it shows. */
  open: boolean;
  /** Runs when the person says no, or presses Escape. */
  onClose: () => void;
  /** Runs when the person agrees. The dialog stays open, so that it can show `busy` and `error`. */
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
  danger?: boolean;
  /** The person has to type this text first, such as the name of the project. */
  typeToConfirm?: string;
  /** Shows that the action runs, and keeps the dialog open. @default false */
  busy?: boolean;
  /** Why it did not work. */
  error?: ReactNode;
}

/** Asks before something that cannot be taken back. */
export function AlertDialog({ open, onClose, onConfirm, title, description, confirmLabel, cancelLabel = 'Cancel', danger = false, typeToConfirm, busy = false, error }: AlertDialogProps) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (!open) setTyped('');
  }, [open]);
  const isReady = !typeToConfirm || typed.trim() === typeToConfirm;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      busy={busy}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={!isReady} loading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      {typeToConfirm ? (
        <Field label={<>Type {typeToConfirm} to confirm</>} error={error}>
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} onKeyDown={(event) => {
            if (event.key === 'Enter' && isReady && !busy) onConfirm();
          }} />
        </Field>
      ) : error ? <p className="wui-dialog-error" role="alert">{error}</p> : undefined}
    </Dialog>
  );
}
