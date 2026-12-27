import type { ReactNode } from "react";

const PATHS: Record<string, ReactNode> = {
  leaf: (
    <>
      <path d="M12 21c0-7 4-11 9-13-1 8-5 12-9 13Z" />
      <path d="M12 21C12 12 7 8 3 7c1 8 5 12 9 14Z" />
      <path d="M12 21V10" />
    </>
  ),
  wheat: (
    <>
      <path d="M12 21V8" />
      <path d="M12 8c-3-1-5-4-5-6 3 0 5 2 5 6Z" />
      <path d="M12 8c3-1 5-4 5-6-3 0-5 2-5 6Z" />
      <path d="M12 13c-3-1-5-3-5-5 3 0 5 2 5 5Z" />
      <path d="M12 13c3-1 5-3 5-5-3 0-5 2-5 5Z" />
    </>
  ),
  jar: (
    <>
      <path d="M8 4h8v3H8z" />
      <path d="M7 7h10v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7Z" />
      <path d="M9 12h6" />
    </>
  ),
  pot: (
    <>
      <path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7Z" />
      <path d="M3 10h18" />
      <path d="M9 6c0-2 1-3 3-3s3 1 3 3" />
    </>
  ),
  crate: (
    <>
      <path d="M4 8h16v12H4z" />
      <path d="M4 8 12 4l8 4" />
      <path d="M12 4v16" />
    </>
  ),
  vase: (
    <>
      <path d="M9 3h6l-1 4h-4L9 3Z" />
      <path d="M8 7h8l2 6c0 5-3 8-6 8s-6-3-6-8l2-6Z" />
    </>
  ),
  flame: (
    <>
      <path d="M12 21c4 0 7-3 7-7 0-5-4-7-5-11-1 3-2 4-4 6-2-1-3-3-3-5-3 3-4 6-4 10 0 4 3 7 9 7Z" />
    </>
  ),
  ingot: (
    <>
      <path d="M4 14 8 8h8l4 6-3 5H7l-3-5Z" />
      <path d="M8 8h8" />
    </>
  ),
  hammer: (
    <>
      <path d="M14 4h6v5h-6z" />
      <path d="M14 6H9L4 20h3l4-10h3" />
    </>
  ),
  saw: (
    <>
      <path d="M4 16 16 4l4 4L8 20H4v-4Z" />
      <path d="M14 6l2 2M12 8l2 2M10 10l2 2" />
    </>
  ),
  hide: (
    <>
      <path d="M7 4c2 2 3 2 5 0 2 2 3 2 5 0 2 3 3 7 1 12-2 3-4 4-6 4s-4-1-6-4C4 11 5 7 7 4Z" />
    </>
  ),
  pick: (
    <>
      <circle cx="8" cy="12" r="3" />
      <path d="M11 12h9l-2 2 2 2" />
    </>
  ),
  blade: (
    <>
      <path d="M5 19 16 4l3 3L8 22H5v-3Z" />
      <path d="M14 6l4 4" />
    </>
  ),
  wrench: (
    <>
      <path d="M14 7a4 4 0 0 0-5 5L4 17l3 3 5-5a4 4 0 0 0 5-5l-2 2-2-2 2-2Z" />
    </>
  ),
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1" />
      <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8L3 12Z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  swap: (
    <>
      <path d="M7 7h11l-3-3" />
      <path d="M18 7l-3 3" />
      <path d="M17 17H6l3 3" />
      <path d="M6 17l3-3" />
    </>
  ),
  scroll: (
    <>
      <path d="M7 4h10v16H7a3 3 0 0 1 0-6h10" />
      <path d="M10 9h5M10 13h5" />
    </>
  ),
  play: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M10 9.5v5l5-2.5-5-2.5Z" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v8M9.5 10.5c.6-1 4.4-1 5 0s-.6 2-2.5 2-3.1 1-2.5 2 4.4 1 5 0" />
    </>
  ),
  lock: (
    <>
      <rect x="6" y="11" width="12" height="9" rx="1" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  tree: (
    <>
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="6" cy="18" r="2.2" />
      <circle cx="18" cy="18" r="2.2" />
      <path d="M12 7v4M12 11 6 16M12 11l6 5" />
    </>
  ),
  bag: (
    <>
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  quest: (
    <>
      <path d="M6 3h9l3 3v15H6V3Z" />
      <path d="M15 3v3h3" />
      <path d="M9 11h6M9 15h4" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 6H5a3 3 0 0 0 3 5" />
      <path d="M16 6h3a3 3 0 0 1-3 5" />
      <path d="M12 13v3M9 20h6M10 16h4v4h-4z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19h16" />
      <path d="M7 16V10" />
      <path d="M12 16V6" />
      <path d="M17 16v-4" />
    </>
  ),
  book: (
    <>
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" />
      <path d="M8 4v16" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </>
  ),
  stairs: (
    <>
      <path d="M4 20h4v-4h4v-4h4V8h4V4" />
    </>
  ),
  star: (
    <>
      <path d="m12 3 2.4 6.4H21l-5.2 4 2 6.6L12 16.8 6.2 20l2-6.6L3 9.4h6.6L12 3Z" />
    </>
  ),
  check: (
    <>
      <path d="M5 12.5 10 17l9-10" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
      <path d="m13 7 4 4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
    </>
  ),
  empty: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="1" />
    </>
  ),
};

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={className ?? "icon"} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name] ?? PATHS.empty}
    </svg>
  );
}
