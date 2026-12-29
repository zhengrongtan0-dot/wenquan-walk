const paths={
 cloud:'<path d="M6 19a4.6 4.6 0 0 1-1.2-9 6.9 6.9 0 0 1 13.49.34A4.35 4.35 0 1 1 18 19Z"/>',
 cloudSun:'<path d="M5 15a5 5 0 1 1 8-6M8 2v2M2 5l1.6 1.6M1 11h2m12-6-1 1"/><path d="M8 21a3.4 3.4 0 0 1-1-6.7 5 5 0 0 1 9.84-.6A3.7 3.7 0 1 1 18 21Z"/>',
 rain:'<path d="M5 14a4.13 4.13 0 0 1-.4-8.1A6.2 6.2 0 0 1 16.3 7a3.7 3.7 0 1 1 2.7 7H5ZM8 17l-1 3m6-2-1 3m6-4-1 3"/>',
 fog:'<path d="M3 11a3 3 0 0 1 2.5-4.7 6 6 0 0 1 11.1.35c3-.5 5.1 1.5 4.44 4.35M3 14h14m-11 3h15m-18 3h13"/>',
 sphere:'<path d="M2 5c6 2.7 14 2.7 20 0v14c-6-2.7-14-2.7-20 0Z"/><path d="M6 12c2.5 1.2 8.5 1.2 11.5 0m-2.2-2 2.6 1.94-1.82 2.54"/>',
 school:'<path d="M2 21h20M4 20V8h16v12M3 8L12 3l9 5M8 12v5m8-5v5m-4-5v5"/>',
 stamp:'<path d="M4 18v-2c0-2 1.2-3 3.4-3h2.1v-2.2C9.5 8.2 8 8 8 5.8a4 4 0 1 1 8 0c0 2.2-1.5 2.4-1.5 5V13h2.1c2.2 0 3.4 1 3.4 3v2zM5 21h14"/>',
 sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 2v2m7.1.9-1.5 1.5M22 12h-2m-.9 7.1-1.5-1.5M12 22v-2m-7.1-.9 1.5-1.5M2 12h2m.9-7.1 1.5 1.5"/>',
 moon:'<path d="M20.8 15A9.2 9.2 0 0 1 9 3.2 9.2 9.2 0 1 0 20.8 15ZM18 3v5m-2.5-2.5h5"/>',
 snow:'<path d="M12 2v20M3 7l18 10M21 7 3 17M9 4l3 3 3-3m-6 16 3-3 3 3M3 11l4-1-1-4m12 0-1 4 4 1m-18 2 4 1-1 4m12 0-1-4 4-1"/>',
 evening:'<path d="M2 17h20M6 21h12M6 17a6 6 0 1 1 12 0M12 3v4M4 9l2 2m14-2-2 2"/>',
 camera:'<path d="M3 9a2 2 0 0 1 2-2h2.5L9 4h6l1.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
 eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2"/>',
 full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.9 2.24Q12 12.5 12 14m0 3h.01"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 team:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a7 6 0 0 1 14 0v1m0-15a3.5 3.5 0 0 1 0 7m2 2c3 .8 4 3.2 4 5v1"/>',
 arrow:'<path d="m4 20 8-17 8 17-8-4z" fill="currentColor"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-8z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m7 12 3.5 3.5L17 9"/>'
}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
export function fillIcons(){
 document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
 for(let b of document.querySelectorAll('[data-tip]'))b.setAttribute('aria-label',b.dataset.tip);
}
