const stroke = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';

export const icons = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor"/></svg>',
  loop: `<svg viewBox="0 0 24 24" ${stroke} aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
  download: `<svg viewBox="0 0 24 24" ${stroke} aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/></svg>`,
  reroll: `<svg viewBox="0 0 24 24" ${stroke} aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3"/><path d="M3 17h3c2.2 0 3.8-1.9 5-4"/><path d="M13 9c1.2-1.3 2.8-2 5-2h3"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/></svg>`,
};

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    node.innerHTML = icons[node.dataset.icon] ?? '';
  });
}
