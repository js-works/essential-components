import type { CockpitTheme } from '@local/cockpit';
import { createCockpitTheme } from '@local/cockpit';
import type { DataTableTheme } from '@local/data-table';
import { createDataTableTheme } from '@local/data-table/themes';
import type { DialogTheme } from '@local/dialogs';
import { createDialogTheme } from '@local/dialogs';
import type { ToastTheme } from '@local/toasts';
import { createToastTheme } from '@local/toasts';
import type { UiElementsTheme } from '@local/ui-elements';
import type { FileUploadTheme } from '@local/ui-elements/file-upload';
import { createFileUploadTheme } from '@local/ui-elements/file-upload/themes';
import { createUiElementsTheme } from '@local/ui-elements/themes';

import type { AppTheme } from './api/theme.js';

export type { PackageThemes };
export { packageThemesOf };

/** The theme of every package the app-kit package uses, made from one `AppTheme`. */
type PackageThemes = {
  cockpit: CockpitTheme;
  dataTable: Required<DataTableTheme>;
  dialogs: DialogTheme;
  fileUpload: FileUploadTheme;
  forms: UiElementsTheme;
  toasts: ToastTheme;
};

// A shade of the accent on the page's background: the selected rows, their hover and border.
const accentOn = (theme: AppTheme, percent: number) =>
  `color-mix(in srgb, ${theme.colorAccent} ${percent}%, ${theme.colorBackground})`;

/**
 * The packages' themes from the app-kit package's: each package's default with the app-kit package's values on top, its other
 * keys (sizes, transitions, the dark toasts) its own. Only strings: a value that refers to a custom property stays
 * live.
 */
function packageThemesOf(theme: AppTheme): PackageThemes {
  return {
    cockpit: createCockpitTheme({
      accentColor: theme.colorAccent,
      fontFamily: theme.fontSans,
      fontSize: theme.fontSizeSm,
      buttonBorderRadius: theme.radiusMd,
      headerBackgroundColor: theme.colorBackground,
      headerTextColor: theme.colorText,
      headerDividerColor: theme.colorDivider,
      headerIconBackgroundColor: theme.colorAccent,
      headerIconColor: theme.colorOnAccent,
      headerIconBorderRadius: theme.radiusMd,
      headerTabHoverBackgroundColor: theme.colorHover,
      headerTabActiveBackgroundColor: theme.colorSubtle,
      headerTabActiveTextColor: theme.colorText,
      headerLinkTextColor: theme.colorAccent,
      headerSeparatorColor: theme.colorMuted,
      headerMenuBackgroundColor: theme.colorField,
      headerMenuBoxShadow: theme.shadowMd,
      headerMenuDescriptionTextColor: theme.colorMuted,
      headerTooltipBorderRadius: theme.radiusSm,
      headerBorderRadius: theme.radiusSm,
      headerFocusRingColor: theme.colorAccent,
    }),
    dataTable: createDataTableTheme({
      colorText: theme.colorText,
      colorTextDimmed: theme.colorMuted,
      colorSurface: theme.colorBackground,
      colorSurfaceStrong: theme.colorActive,
      colorBorder: theme.colorBorder,
      colorDivider: theme.colorDivider,
      colorHover: theme.colorHover,
      colorHoverAccent: accentOn(theme, 16),
      colorSelected: accentOn(theme, 10),
      colorSelectedBorder: accentOn(theme, 35),
      colorPrimary: theme.colorAccent,
      colorPrimaryHover: `color-mix(in oklab, ${theme.colorAccent} 88%, ${theme.colorText})`,
      colorOnPrimary: theme.colorOnAccent,
      colorDanger: theme.colorDanger,
      colorFocus: theme.colorAccent,
      radius: theme.radiusSm,
      buttonRadius: theme.radiusMd,
      shadow: theme.shadowMd,
      shadowSm: theme.shadowSm,
      fontFamily: theme.fontSans,
      fontSize: theme.fontSizeSm,
      fontSizeSm: theme.fontSizeXs,
    }),
    dialogs: createDialogTheme({
      background: theme.colorBackground,
      text: theme.colorText,
      radius: theme.radiusLg,
      divider: theme.colorDivider,
      primaryText: theme.colorOnAccent,
      primaryBackground: theme.colorAccent,
      secondaryText: theme.colorFieldText,
      secondaryBackground: theme.colorField,
      secondaryBorder: theme.colorBorder,
      dangerText: theme.colorOnAccent,
      dangerBackground: theme.colorDanger,
      successAccent: theme.colorSuccess,
      actionRadius: theme.radiusMd,
      fontSize: theme.fontSizeSm,
      fontFamily: theme.fontSans,
      spinner: theme.colorAccent,
    }),
    fileUpload: createFileUploadTheme({
      badgeIconColor: theme.colorOnAccent,
      borderColor: theme.colorBorder,
      borderRadius: theme.radiusMd,
      buttonBorderColor: theme.colorBorder,
      buttonBorderRadius: theme.radiusMd,
      buttonHoverBackgroundColor: theme.colorHover,
      dangerColor: theme.colorDanger,
      dividerColor: theme.colorDivider,
      dragOverBackgroundColor: `color-mix(in srgb, ${theme.colorAccent} 10%, transparent)`,
      dragOverBorderColor: theme.colorAccent,
      focusRingColor: theme.colorAccent,
      fontFamily: theme.fontSans,
      fontSize: theme.fontSizeSm,
      iconButtonColor: theme.colorMuted,
      mutedTextColor: theme.colorMuted,
      previewBackgroundColor: theme.colorField,
      previewBorderRadius: theme.radiusLg,
      progressColor: theme.colorAccent,
      progressTrackColor: theme.colorDivider,
      successColor: theme.colorSuccess,
      textColor: theme.colorText,
      thumbnailBackgroundColor: theme.colorSubtle,
      thumbnailBorderRadius: theme.radiusSm,
      thumbnailIconColor: theme.colorMuted,
      tooltipBorderRadius: theme.radiusSm,
    }),
    forms: createUiElementsTheme({
      textColor: theme.colorText,
      mutedTextColor: theme.colorMuted,
      backgroundColor: theme.colorBackground,
      fieldBackgroundColor: theme.colorField,
      fieldTextColor: theme.colorFieldText,
      borderColor: theme.colorBorder,
      dividerColor: theme.colorDivider,
      hoverBackgroundColor: theme.colorHover,
      activeBackgroundColor: theme.colorActive,
      highlightBackgroundColor: theme.colorSubtle,
      accentColor: theme.colorAccent,
      accentTextColor: theme.colorOnAccent,
      dangerColor: theme.colorDanger,
      borderRadius: theme.radiusSm,
      buttonBorderRadius: theme.radiusMd,
      popupBorderRadius: theme.radiusLg,
      popupBoxShadow: theme.shadowMd,
      fontSize: theme.fontSizeSm,
      smallFontSize: theme.fontSizeXs,
      largeFontSize: theme.fontSizeMd,
    }),
    toasts: createToastTheme({
      backgroundColor: theme.colorField,
      textColor: theme.colorFieldText,
      borderRadius: theme.radiusMd,
      infoAccentColor: theme.colorInfo,
      successAccentColor: theme.colorSuccess,
      warnAccentColor: theme.colorWarning,
      errorAccentColor: theme.colorDanger,
      loadingAccentColor: theme.colorInfo,
      titleColor: theme.colorFieldText,
      messageColor: theme.colorMuted,
      closeButtonColor: theme.colorMuted,
      closeButtonHoverColor: theme.colorFieldText,
      closeButtonHoverBackgroundColor: theme.colorHover,
    }),
  };
}
