import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import type { NavBadge } from '../index.js';

export type { BadgeStyleValues };
export { badge, badgeDot, badgeLabel, badgeStyles };

// The values of an element's badges, from its theme.
type BadgeStyleValues = {
  accent: string;
  muted: string;
  // The pill's text (11 at 14).
  fontSize: string;
};

// The badge at the end of an entry: `neutral` muted text, the other tones a pill in their color, without text a dot.
// With a `label`, the visible badge is hidden from assistive technology and the label read in its place.
function badge(value: NavBadge | undefined): TemplateResult | typeof nothing {
  if (value === undefined) {
    return nothing;
  }

  const tone = value.tone ?? 'neutral';
  const text = value.text ?? '';
  const visible = text === '' && tone === 'neutral'
    ? nothing
    : html`<span class="badge" data-tone=${tone} ?data-dot=${text === ''} aria-hidden=${
      ifDefined(value.label === undefined && text !== '' ? undefined : 'true')
    }>${text}</span>`;

  return html`${visible}${value.label === undefined ? nothing : html`<span class="badge-label">${value.label}</span>`}`;
}

// The badge where there is no room (the rail, the bottom bar): a dot on the icon (inside its tile), hidden from
// assistive technology (`badgeLabel` beside it); none for `neutral`.
function badgeDot(value: NavBadge | undefined): TemplateResult | typeof nothing {
  const tone = value?.tone ?? 'neutral';

  return tone === 'neutral' ? nothing : html`<span class="badge-dot" data-tone=${tone} aria-hidden="true"></span>`;
}

// What a badge says to assistive technology where only its dot shows: its label, else its text.
function badgeLabel(value: NavBadge | undefined): string {
  return value?.label ?? value?.text ?? '';
}

// The look of the badges (`badge()`, `badgeDot()`), the same in every element of the package. The tones: `info` the
// accent, the others the design language's; the pill's text dark on the dark side (the colors are light there).
function badgeStyles(v: BadgeStyleValues): string {
  const tones = {
    info: v.accent,
    warning: 'light-dark(#b35c00, #ffb35c)',
    danger: 'light-dark(#c92a2a, #ff8787)',
    success: 'light-dark(#2b8a3e, #69db7c)',
  };

  return /* css */ `
.badge {
  display: inline-block;
  flex: none;
  min-width: 18px;
  height: 18px;
  margin-inline-start: auto;
  padding: 0 6px;
  border-radius: 999px;
  color: light-dark(#fff, #1a1a1a);
  font-size: ${v.fontSize};
  font-weight: 600;
  line-height: 18px;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;

  &[data-tone='neutral'] {
    min-width: 0;
    padding: 0;
    color: ${v.muted};
    font-weight: 500;
  }

  &[data-dot] {
    min-width: 8px;
    width: 8px;
    height: 8px;
    padding: 0;
  }
}

.badge-dot {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

:is(.badge, .badge-dot) {
${
    Object.entries(tones).map(([tone, color]) => `  &[data-tone='${tone}'] {\n    background: ${color};\n  }`).join(
      '\n\n',
    )
  }
}

.tile:has(> .badge-dot) {
  position: relative;
}

.badge-label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
}
