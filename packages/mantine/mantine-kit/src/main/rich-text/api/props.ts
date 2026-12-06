import type { InputWrapperProps, MantineRadius, MantineSize } from '@mantine/core';

export type { MentionOption, RichTextEditorProps, RichTextFormat, RichTextMentions, RichTextProps };

/**
 * The format of the value: `blocknote` (BlockNote's block JSON, lossless; the default), `html` or `markdown` (lossy).
 */
type RichTextFormat = 'blocknote' | 'html' | 'markdown';

/** A person or thing to mention. */
type MentionOption = { id: string; label: string };

/** The app's mentions: `@` opens the list of `suggest`. */
type RichTextMentions = {
  /** The options for the text after `@`. */
  suggest: (query: string) => readonly MentionOption[] | Promise<readonly MentionOption[]>;
  /** The current label of a mentioned id. */
  labelOf: (id: string) => string;
  /** A mention as a link in the read-only view. */
  hrefOf?: (id: string) => string | undefined;
  /** A click on a mention (a click with a modifier key stays the browser's). */
  onOpen?: (id: string) => void;
};

/** The props of `RichTextEditor`: Mantine's input wrapper's, and the editor's own. */
type RichTextEditorProps = Omit<InputWrapperProps, 'children' | 'onChange' | 'size'> & {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  format?: RichTextFormat;
  mentions?: RichTextMentions;
  uploadFile?: (file: File) => Promise<string>;
  placeholder?: string;
  size?: MantineSize;
  radius?: MantineRadius;
  variant?: 'default' | 'filled' | 'unstyled';
  disabled?: boolean;
  readOnly?: boolean;
  autosize?: boolean;
  minRows?: number;
  maxRows?: number;
};

/** The props of `RichText`. */
type RichTextProps = {
  /** The value; empty shows nothing. */
  value: string;
  format?: RichTextFormat;
  mentions?: Pick<RichTextMentions, 'labelOf' | 'hrefOf' | 'onOpen'>;
  className?: string;
};
