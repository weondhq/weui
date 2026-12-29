'use client';
import { useId, useRef, useState, type ReactNode } from 'react';
import { CheckIcon, ChevronsUpDownIcon, CloseIcon, SearchIcon } from '../assets/icons.js';
import { cx } from './cx.js';
import { useField } from './field.js';
import { useFloating } from './floating.js';
import { Kbd } from './kbd.js';

const fits = (text: string, query: string) => query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.toLowerCase().includes(word));

export interface ComboboxOption {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Quiet text at the right end. Is searched too. */
  hint?: string;
}

export interface ComboboxProps {
  /** `value` and `label`, and if needed `icon` and `hint`. */
  options: readonly ComboboxOption[];
  /** The chosen value. */
  value?: string;
  /** Gets the chosen value. */
  onChange?: (value: string) => void;
  /** Shows while nothing is chosen. @default 'Choose' */
  placeholder?: string;
  /** What it says when nothing fits. @default 'Nothing found' */
  empty?: string;
  /** Names it for screen readers. Leave it out inside of a `Field`. */
  label?: string;
  className?: string;
}

/** One of many values, found by typing. */
export function Combobox({ options, value, onChange, placeholder = 'Choose', empty = 'Nothing found', label, className }: ComboboxProps) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const [own, setOwn] = useState(value);
  const chosen = options.find((option) => option.value === (value ?? own));
  const field = useField<{ id?: string; required?: boolean; 'aria-describedby'?: string }>({});
  const found = options.filter(({ label: name, hint = '' }) => fits(`${name} ${hint}`, query));
  useFloating(list, open, () => root.current?.getBoundingClientRect(), 'start');
  const show = () => {
    setOpen(true);
    setQuery('');
    setAt(Math.max(0, options.indexOf(chosen!)));
  };
  const choose = (option?: ComboboxOption) => {
    if (option) {
      setOwn(option.value);
      onChange?.(option.value);
    }
    setOpen(false);
  };
  return (
    <span ref={root} className={cx('wui-input', 'wui-combobox', className)} data-size="medium" data-variant="outline">
      {open ? <span className="wui-input-side"><SearchIcon /></span> : chosen?.icon && <span className="wui-input-side">{chosen.icon}</span>}
      <input
        {...field}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && found[at] ? `${id}-${at}` : undefined}
        autoComplete="off"
        placeholder={open ? 'Search' : placeholder}
        value={open ? query : (chosen?.label ?? '')}
        onChange={(event) => { setQuery(event.target.value); setAt(0); if (!open) setOpen(true); }}
        onClick={() => { if (!open) show(); }}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
          if (move) {
            event.preventDefault();
            if (!open) return show();
            setAt((at + move + found.length) % Math.max(1, found.length));
          } else if (event.key === 'Enter' && open && !event.nativeEvent.isComposing) {
            event.preventDefault();
            choose(found[at]);
          } else if (event.key === 'Escape' && open) {
            // Without this, Escape would also close a dialog around the field.
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
          }
        }}
      />
      <span className="wui-input-side"><ChevronsUpDownIcon size={14} /></span>
      {open && (
        // The field keeps the focus while the pointer chooses.
        <div ref={list} id={`${id}-list`} popover="manual" role="listbox" aria-label={label ?? placeholder} className={cx('wui-menu', 'wui-options')} style={{ width: root.current?.offsetWidth }} onPointerDown={(event) => event.preventDefault()}>
          {found.map((option, index) => (
            <div key={option.value} id={`${id}-${index}`} role="option" aria-selected={option === chosen} data-at={index === at || undefined} ref={index === at ? (element) => { element?.scrollIntoView({ block: 'nearest' }); } : undefined} onPointerMove={() => setAt(index)} onClick={() => choose(option)}>
              {option.icon}<span>{option.label}</span>{option.hint && <small>{option.hint}</small>}{option === chosen && <CheckIcon size={14} className="wui-menu-check" />}
            </div>
          ))}
          {found.length === 0 && <p>{empty}</p>}
        </div>
      )}
    </span>
  );
}

export interface Command {
  label: string;
  /** Names a group. Commands of a group should follow each other. */
  group?: string;
  icon?: ReactNode;
  /** Keys that run it from anywhere, shown at the right end. */
  keys?: string | string[];
  /** Other words that find it. */
  also?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  /** Whether it shows. */
  open: boolean;
  /** Runs when it closes, and after a command. */
  onClose: () => void;
  /** `label` and `onSelect` of every command, and if needed `group`, `icon`, `keys` and `also`. */
  commands: readonly Command[];
  /** Shows while nothing is typed. @default 'What do you want to do?' */
  placeholder?: string;
}

/** Everything the app can do, found by typing. Open it with a shortcut such as Ctrl and K. */
export function CommandPalette({ open, onClose, commands, placeholder = 'What do you want to do?' }: CommandPaletteProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const found = commands.filter(({ label, also = '', group = '' }) => fits(`${label} ${also} ${group}`, query));
  const close = () => {
    setQuery('');
    setAt(0);
    onClose();
  };
  const run = (command?: Command) => {
    if (!command) return;
    close();
    command.onSelect();
  };
  return (
    <dialog ref={(element) => { if (element && open !== element.open) { if (open) element.showModal(); else element.close(); } }} className={cx('wui-dialog', 'wui-command')} data-placement="top" aria-label={placeholder} onCancel={(event) => { event.preventDefault(); close(); }} onClose={() => { if (open) close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      {open && (
        <>
          <div className="wui-command-field">
            <SearchIcon />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={id}
              aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              onChange={(event) => { setQuery(event.target.value); setAt(0); }}
              onKeyDown={(event) => {
                const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
                if (move) setAt((at + move + found.length) % Math.max(1, found.length));
                else if (event.key === 'Enter' && !event.nativeEvent.isComposing) run(found[at]);
                else return;
                event.preventDefault();
              }}
            />
            <button type="button" aria-label="Close" onClick={close}><CloseIcon size={14} /></button>
          </div>
          <div id={id} role="listbox" aria-label="Commands">
            {found.map((command, index) => (
              <div key={`${command.group ?? ''} ${command.label}`} className="wui-command-item">
                {command.group && command.group !== found[index - 1]?.group && <p>{command.group}</p>}
                <div id={`${id}-${index}`} role="option" aria-selected={index === at} ref={index === at ? (element) => { element?.scrollIntoView({ block: 'nearest' }); } : undefined} onPointerMove={() => setAt(index)} onClick={() => run(command)}>{command.icon}<span>{command.label}</span>{command.keys && <Kbd keys={command.keys} />}</div>
              </div>
            ))}
            {found.length === 0 && <p className="wui-command-empty">Nothing fits "{query}".</p>}
          </div>
        </>
      )}
    </dialog>
  );
}
