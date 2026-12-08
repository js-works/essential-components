import type { CSSVariablesResolver, MantineColorsTuple } from '@mantine/core';
import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  CloseButton,
  createTheme,
  DEFAULT_THEME,
  Menu,
  mergeMantineTheme,
  mergeThemeOverrides,
  Popover,
  Tooltip,
} from '@mantine/core';
import type { ReactNode } from 'react';

import { createDialogTheme } from '@local/dialogs';
import type { DialogsConfig } from '@local/dialogs/react';
import { createToastTheme } from '@local/toasts';
import type { ToastsConfig } from '@local/toasts/react';

import { MaximizeIcon, MinimizeIcon } from '../core/micro-app/icons.js';
import { combineCssVariables, createMantineTheme } from '../themes/create.js';
import type { MicroAppLook, MicroAppLookOptions } from './api/look.js';
import { MantineScope } from './scope.js';

export { createLook };

// The look of a micro-app: Mantine's theme (the package's theme, `createMantineTheme()`, with the accent as the primary
// color, and the danger, success and warning colors; each ten shades of Mantine, without them Mantine's `indigo`,
// `green` and `orange`, and the package theme's red), its CSS variables, and the dialogs' and toasts' configs in Mantine's look. The
// app's custom properties (set by the host page's CSS), by the names it gives (`tokens`): the accent (live: Mantine's
// ten shades as mixes of it), the text size, the font family, the scale; each optional. Made once (a module constant):
// the toasts' provider compares its config.

// The package's theme without the app's colors: its font, its danger color, its look under the app's.
const BASE_THEME = /* @__PURE__ */ createMantineTheme();
const BASE_FONT_FAMILY = BASE_THEME.theme.fontFamily ?? DEFAULT_THEME.fontFamily ?? 'system-ui, sans-serif';

// Mantine's text and heading sizes in px (at a 16px root), relative to its `sm` (14px), the app's normal text.
const FONT_SIZES = { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 } as const;
const HEADING_SIZES = { h1: 34, h2: 26, h3: 22, h4: 18, h5: 16, h6: 14 } as const;

// The accent's ten shades: mixes of the accent's custom property (else the theme's shade 6) with white and black (shade
// 6 is the color itself); without a property, the theme's own shades. The variables Mantine computes from the shades in
// JS (its `darken()` and `alpha()`) follow them as `color-mix()`.
const ACCENT_MIX = [10, 22, 40, 58, 75, 88, 100, 88, 76, 62] as const;

// The accent's filled color for the dialogs (shade 6, 8 dark), live: they are outside the app's element, where the steps
// above are not set, but the token itself is (on `<html>`); without it, the theme's own shade.
function filledAccent(accent: MantineColorsTuple, token: string | undefined): string {
  if (token === undefined) {
    return `light-dark(${accent[6]}, ${accent[8]})`;
  }

  return `light-dark(var(${token}, ${accent[6]}), color-mix(in oklab, var(${token}, ${accent[6]}) ${
    ACCENT_MIX[8]
  }%, black))`;
}

function accentVariables(accent: MantineColorsTuple, token: string | undefined): ReturnType<CSSVariablesResolver> {
  const base = `var(${token}, ${accent[6]})`;

  return {
    // Straight in Mantine's own variables: no custom properties of the package's.
    variables: token === undefined ? {} : Object.fromEntries(
      ACCENT_MIX.map((percent, index) => [
        `--mantine-color-accent-${index}`,
        index === 6 ? base : `color-mix(in oklab, ${base} ${percent}%, ${index < 6 ? 'white' : 'black'})`,
      ]),
    ),
    light: {
      '--mantine-color-accent-outline-hover': 'color-mix(in srgb, var(--mantine-color-accent-6) 5%, transparent)',
    },
    dark: {
      '--mantine-color-accent-light': 'color-mix(in srgb, var(--mantine-color-accent-9) 50%, black)',
      '--mantine-color-accent-light-hover': 'color-mix(in srgb, var(--mantine-color-accent-9) 70%, black)',
      '--mantine-color-accent-outline-hover': 'color-mix(in srgb, var(--mantine-color-accent-4) 5%, transparent)',
    },
  };
}

/**
 * A micro-app's whole look, made once (a module constant): Mantine's theme on top of `createMantineTheme()` (the app's
 * colors as Mantine's ten shades), its CSS variables, and the dialogs' config in Mantine's look; the host page's custom
 * properties by the names in `tokens`.
 */
function createLook(
  {
    accent = DEFAULT_THEME.colors.indigo,
    danger = BASE_THEME.theme.colors?.danger ?? DEFAULT_THEME.colors.red,
    success = DEFAULT_THEME.colors.green,
    warning = DEFAULT_THEME.colors.orange,
    tokens = {},
    scope,
  }: MicroAppLookOptions,
): MicroAppLook {
  // The app's Mantine scope, also around each dialog's content and its buttons (the dialogs are not inside the app).
  const Scope = ({ children }: { children: ReactNode }) => <MantineScope className={scope}>{children}</MantineScope>;

  // The app's normal text: its font size property (final, not scaled), else Mantine's `sm` times its scale. Not
  // Mantine's `--mantine-scale`: the dialogs' own text is outside Mantine's scopes.
  const scaled = tokens.scale === undefined ? '0.875rem' : `calc(0.875rem * var(${tokens.scale}, 1))`;
  const textSize = tokens.fontSize === undefined ? scaled : `var(${tokens.fontSize}, ${scaled})`;
  const FONT_FAMILY = tokens.fontFamily === undefined
    ? BASE_FONT_FAMILY
    : `var(${tokens.fontFamily}, ${BASE_FONT_FAMILY})`;
  // A size in proportion to the app's normal text.
  const fontSize = (px: number) => (px === FONT_SIZES.sm ? textSize : `calc(${textSize} * ${px} / 14)`);

  // The popups of Mantine stay inside the app (no portal to `<body>`): its variables are set on the app, not on
  // `:root`. Badges keep the case of their text (Mantine's stylesheet makes them uppercase). Buttons have a normal
  // weight (400; Mantine's is 600), also those of the dialogs (Mantine's, see `render.actionButton`; there `xs`, like
  // the buttons of the pages). `autoContrast`:
  // black text on a light accent.
  const theme = mergeThemeOverrides(
    BASE_THEME.theme,
    createTheme({
      colors: { accent, danger, success, warning },
      primaryColor: 'accent',
      autoContrast: true,
      defaultRadius: 'sm',
      components: {
        Badge: Badge.extend({ defaultProps: { tt: 'none' } }),
        Button: Button.extend({
          defaultProps: { fw: 400 },
          // `xs` buttons (30px high) in the app's text size (`sm`, 14px) instead of Mantine's `xs` (12px).
          vars: (theme, props) => ({ root: props.size === 'xs' ? { '--button-fz': theme.fontSizes.sm } : {} }),
        }),
        Menu: Menu.extend({ defaultProps: { withinPortal: false } }),
        Popover: Popover.extend({ defaultProps: { withinPortal: false } }),
        Tooltip: Tooltip.extend({ defaultProps: { withinPortal: false } }),
      },
    }),
  );

  // More contrast than Mantine's defaults, for the app and every component in it (their themes use Mantine's
  // variables): the dimmed text (secondary texts, the table headers, the labels) and the placeholders one step darker
  // (in dark mode: lighter); the links (`--mantine-color-anchor`, which Mantine's `Anchor` and the components' themes
  // read) shade 9 of the accent in the light scheme (Mantine's 6 is too light on white), the dark scheme's Mantine's
  // (shade 4). The text and the lines stay Mantine's (black and `gray.4` already). The error color (the
  // inputs' errors, the data table's and the file upload's danger) is the danger color, shades 6 and 8 like
  // Mantine's red.
  // The font and the text size follow the app's custom properties (the app's normal text, Mantine's `sm`; live: no JS
  // reads them). Mantine's other sizes and the headings keep their proportions to it.
  const accentVars = accentVariables(accent, tokens.accent);
  const ownVariables: CSSVariablesResolver = () => ({
    variables: {
      ...accentVars.variables,
      // Mantine's own scale: every size of its components (heights, spacing, radii) is multiplied by it.
      ...(tokens.scale === undefined ? {} : { '--mantine-scale': `var(${tokens.scale}, 1)` }),
      '--mantine-font-family': FONT_FAMILY,
      '--mantine-font-family-headings': FONT_FAMILY,
      ...Object.fromEntries(
        Object.entries(FONT_SIZES).map(([name, px]) => [`--mantine-font-size-${name}`, fontSize(px)]),
      ),
      ...Object.fromEntries(
        Object.entries(HEADING_SIZES).map(([name, px]) => [`--mantine-${name}-font-size`, fontSize(px)]),
      ),
    },
    light: {
      ...accentVars.light,
      '--mantine-color-anchor': 'var(--mantine-primary-color-9)',
      '--mantine-color-error': 'var(--mantine-color-danger-6)',
    },
    dark: {
      ...accentVars.dark,
      '--mantine-color-error': 'var(--mantine-color-danger-8)',
    },
  });
  // The package theme's variables (the borders, the dimmed text and the placeholders one step stronger), then the app's.
  const cssVariablesResolver = combineCssVariables(BASE_THEME.cssVariablesResolver, ownVariables);

  // The toasts in Mantine's palette. They live in `<body>`, outside the scopes, so Mantine's variables are not there:
  // the colors are the values of the theme, and `light-dark()` follows the page's scheme (`color-scheme` on `<html>`).
  // Like Mantine: a paper card (white, `dark.6`), its text and dimmed colors, the accent for info, success and loading.
  const { colors, radius } = mergeMantineTheme(DEFAULT_THEME, theme);

  const toastTheme = createToastTheme({
    backgroundColor: `light-dark(#fff, ${colors.dark[6]})`,
    textColor: `light-dark(#000, ${colors.dark[0]})`,
    borderRadius: radius.md,
    infoAccentColor: accent[6],
    // Success in the accent too, like info (only the icon differs): one accent color in the app.
    successAccentColor: accent[6],
    warnAccentColor: warning[6],
    errorAccentColor: danger[6],
    loadingAccentColor: accent[6],
    titleColor: `light-dark(#000, ${colors.dark[0]})`,
    messageColor: `light-dark(${colors.gray[7]}, ${colors.dark[1]})`,
    closeButtonColor: `light-dark(${colors.gray[6]}, ${colors.dark[2]})`,
    closeButtonHoverColor: `light-dark(#000, ${colors.dark[0]})`,
    closeButtonHoverBackgroundColor: `light-dark(${colors.gray[0]}, ${colors.dark[5]})`,
    darkBackgroundColor: colors.dark[7],
    darkTextColor: colors.dark[0],
    darkCloseButtonColor: colors.dark[2],
  });

  // The dialogs with their icons, and the content of each dialog in a scope of Mantine (the dialogs are outside the
  // app's element). Their buttons and close button are Mantine's (each in a scope too): the primary one filled, a
  // danger one filled in the danger color, the others `default`; the spinner is Mantine's `loading`. The toasts medium
  // and stacked in the bottom right corner, in Mantine's palette.
  const dialogsConfig: DialogsConfig = {
    icons: true,
    // The dialogs' own text (title, message) in the app's size and font, like the Mantine inputs in their content:
    // the values of the theme (the dialogs are outside the scopes, where Mantine's variables are not set).
    // The spinner placeholder (while a scope waits) in the accent's filled color (shade 6, 8 dark).
    theme: createDialogTheme({
      radius: radius.lg,
      actionRadius: radius.sm,
      fontSize: fontSize(FONT_SIZES.sm),
      fontFamily: FONT_FAMILY,
      spinner: filledAccent(accent, tokens.accent),
      // The icons of the dialogs (confirm, info: the accent; warn, error: the danger color), not the dialogs' blue.
      primaryBackground: filledAccent(accent, tokens.accent),
      dangerBackground: `light-dark(${danger[6]}, ${danger[8]})`,
    }),
    wrapContent: (content) => <Scope>{content}</Scope>,
    render: {
      // Answered (its scope still works): `disabled`. A form not valid yet: only the look of it (Mantine's
      // `data-disabled`, `aria-disabled`), the click still shows what is missing.
      actionButton: ({ text, variant, loading, disabled, invalid, onClick }) => (
        <Scope>
          <Button
            size="xs"
            variant={variant === 'secondary' ? 'default' : variant === 'link' ? 'subtle' : 'filled'}
            color={variant === 'danger' ? 'danger' : undefined}
            loading={loading}
            disabled={disabled}
            data-disabled={invalid || undefined}
            aria-disabled={invalid || undefined}
            onClick={onClick}
          >
            {text}
          </Button>
        </Scope>
      ),
      closeButton: ({ onClose }) => (
        <Scope>
          <CloseButton aria-label="Close" onClick={onClose} />
        </Scope>
      ),
      // A dialog with `maximizable`: like the close button (gray, subtle, its size), Tabler's maximize/minimize
      // arrows; the label ("Maximize", "Restore") as its name and its native tooltip.
      maximizeButton: ({ maximized, label, onToggle }) => (
        <Scope>
          <ActionIcon variant="subtle" color="gray" aria-label={label} title={label} onClick={onToggle}>
            {maximized ? <MinimizeIcon /> : <MaximizeIcon />}
          </ActionIcon>
        </Scope>
      ),
      // "Don't ask again" (a dialog with `optOutKey`): Mantine's checkbox, as small as the buttons.
      optOutCheckbox: ({ label, checked, onChange }) => (
        <Scope>
          <Checkbox
            size="xs"
            label={label}
            checked={checked}
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        </Scope>
      ),
    },
  };

  const toastsConfig: ToastsConfig = { placement: 'bottom-end', size: 'medium', stacked: true, theme: toastTheme };

  return { scope, theme, cssVariablesResolver, dialogsConfig, toastsConfig };
}
