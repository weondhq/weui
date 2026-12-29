'use client';
import { useId, useState, type ReactNode } from 'react';
import { ChevronRightIcon, FileIcon, FolderIcon, UploadIcon } from '../assets/icons.js';
import { cx } from './cx.js';

export interface FileNode {
  name: string;
  /** Makes it a folder. */
  children?: readonly FileNode[];
  /** Stands at the right end, such as a size or "+12". */
  hint?: ReactNode;
}

export interface FileTreeProps {
  /** What the tree shows. Only for screen readers. */
  label: string;
  /** Files with a `name`. Folders also have `children`. */
  files: readonly FileNode[];
  /** The chosen file, as a path such as `src/app.tsx`. */
  value?: string;
  /** Gets the path of the file that was pressed. */
  onSelect?: (path: string) => void;
  className?: string;
}

function Branch({ files, parent, value, onSelect }: { files: readonly FileNode[]; parent: string; value?: string; onSelect?: (path: string) => void }) {
  return (
    <ul>
      {files.map(({ name, children, hint }) => {
        const path = parent + name;
        return (
          <li key={name}>
            {children ? (
              <details open>
                <summary><ChevronRightIcon size={12} /><FolderIcon size={15} /><span>{name}</span>{hint && <small>{hint}</small>}</summary>
                <Branch files={children} parent={`${path}/`} value={value} onSelect={onSelect} />
              </details>
            ) : (
              <button type="button" aria-current={path === value || undefined} onClick={() => onSelect?.(path)}><FileIcon size={15} /><span>{name}</span>{hint && <small>{hint}</small>}</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Folders and files. */
export function FileTree({ label, files, value, onSelect, className }: FileTreeProps) {
  return <nav className={cx('wui-files', className)} aria-label={label}><Branch files={files} parent="" value={value} onSelect={onSelect} /></nav>;
}

export interface FileUploadProps {
  /** What to drop, such as "Drop your files here". */
  title: ReactNode;
  /** What is allowed, such as types and sizes. */
  text?: ReactNode;
  /** Gets the files, dropped or chosen. */
  onFiles: (files: File[]) => void;
  /** The types that it takes, as for a file input. Dropped files of other types are left out. A server still has to check them. */
  accept?: string;
  /** Whether it takes more than one file. @default true */
  multiple?: boolean;
  className?: string;
}

/** Whether a file is of one of the types in `accept`, as the picker decides it. */
function fits(file: File, accept?: string) {
  const types = accept?.split(',').map((type) => type.trim().toLowerCase()).filter(Boolean) ?? [];
  return types.length === 0 || types.some((type) => (type.startsWith('.') ? file.name.toLowerCase().endsWith(type) : type.endsWith('/*') ? file.type.startsWith(type.slice(0, -1)) : file.type === type));
}

/** Takes files that are dropped on it. Pressing it opens the file picker. */
export function FileUpload({ title, text, onFiles, accept, multiple = true, className }: FileUploadProps) {
  const id = useId();
  const [isOver, setIsOver] = useState(false);
  return (
    <label
      className={cx('wui-upload', className)}
      data-over={isOver || undefined}
      onDragOver={(event) => { event.preventDefault(); setIsOver(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false); }}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const files = [...event.dataTransfer.files].filter((file) => fits(file, accept));
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <input type="file" accept={accept} multiple={multiple} aria-describedby={text ? id : undefined} onChange={(event) => {
        const files = [...(event.target.files ?? [])];
        if (files.length > 0) onFiles(files);
        event.target.value = '';
      }} />
      <UploadIcon size={22} />
      <strong>{title}</strong>
      {text && <span id={id}>{text}</span>}
    </label>
  );
}
