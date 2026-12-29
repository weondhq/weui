/** Joins class names. Every part also carries `wui`, which holds the shared rules. */
export const cx = (...names: (string | false | null | undefined)[]) => ['wui', ...names].filter(Boolean).join(' ');
