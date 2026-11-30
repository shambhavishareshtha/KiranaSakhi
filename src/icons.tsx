import type { SVGProps } from 'react'

export type IconName = 'shop' | 'home' | 'box' | 'people' | 'staff' | 'mic' | 'globe' | 'film' | 'phone' | 'chevron' | 'wifi' | 'note' | 'bag'

const strokes: Record<IconName, React.ReactNode> = {
  shop: <><path d="M3 10 5 4h14l2 6M5 21V12m14 9v-9M3 21h18M9 21v-6h6v6M3 10c0 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4 3 4.5 0 .5 3 4.5 3 4.5 0M8 4l-.5 6m4.5-6v6m4-6 .5 6"/></>,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></>,
  box: <><path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3zm0 9 9-4.5M12 12 3 7.5m9 4.5v9M7.5 5.25l9 4.5"/></>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1"/></>,
  staff: <><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M9 6V3h6v3M8 17h8"/><circle cx="12" cy="11.5" r="2"/></>,
  mic: <><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  film: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/></>,
  phone: <><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  wifi: <><path d="m3 3 18 18M3 8a15 15 0 0 1 3.5-2m4-1a15 15 0 0 1 10.5 3m-15 4a9 9 0 0 1 4-2m4.5.3a9 9 0 0 1 3.5 1.7M9 16a4 4 0 0 1 5.5 0"/><circle cx="12" cy="20" r=".5"/></>,
  note: <><path d="M5 3h11l3 3v15H5zM9 9h6m-6 4h6m-6 4h4"/></>,
  bag: <><path d="M5 8h14l2 13H3zM8 9V6a4 4 0 0 1 8 0v3"/></>,
}

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{strokes[name]}</svg>
}

