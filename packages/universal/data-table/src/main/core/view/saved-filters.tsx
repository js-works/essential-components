import type { KeyboardEvent } from 'react';
import { Fragment, useState } from 'react';

import type { SavedFilter, SavedFilters } from '../../api/react/index.js';
import { sameValue } from '../filters.js';
import type { Texts } from '../texts.js';
import * as styles from './classes.js';
import type { Filters } from './filter-shared.js';
import { icons } from './icons.js';
import { ActionButton } from './widgets/index.js';
import { MenuPopup, useKitMenu } from './widgets/kit-menu.js';

export { SavedFilterMenu, SaveFilterFooter };

type SavedFilterMenuProps = {
  savedFilters: SavedFilters;
  draft: Filters;
  texts: Texts;
  onLoad: (filters: Filters) => void;
};

// The saved filters, at the start of the drawer's bottom row: a ghost
// button
// with the name of the saved filter the draft equals (else "Saved filters") and a chevron, and its menu: a click on a
// name loads it into the draft (Apply applies it, as always), the × after it deletes it (the menu stays open). The
// check marks the one the draft equals.
function SavedFilterMenu({ savedFilters, draft, texts, onLoad }: SavedFilterMenuProps) {
  const filled = Object.keys(draft).length > 0;
  const current = filled ? savedFilters.items.find((item) => sameValue(item.filters, draft)) : undefined;

  // The app's answers: a rejection is only logged (the list stays as the app has it).
  const run = (action: () => void | Promise<void>) => {
    void Promise.resolve()
      .then(action)
      .catch((error: unknown) => console.error(error));
  };
  // Own filters can be shared and unshared in the menu: with `sharing` and `setShared`,
  // on the removable ones (not another user's).
  const toggles = (item: SavedFilter) =>
    savedFilters.sharing === true && savedFilters.setShared !== undefined && item.removable !== false;

  // The menu's items, in order: per saved filter its name (load), its share toggle and its ×, where it has them.
  const items = savedFilters.items.flatMap((item) => [
    { kind: 'load' as const, item },
    ...(toggles(item) ? [{ kind: 'share' as const, item }] : []),
    ...(item.removable !== false ? [{ kind: 'delete' as const, item }] : []),
  ]);

  const indexOf = (kind: 'load' | 'share' | 'delete', item: SavedFilter) =>
    items.findIndex((each) => each.kind === kind && each.item === item);

  const kit = useKitMenu({
    count: items.length,
    placement: 'top-start',
    // Sharing and deleting keep the menu open.
    keepOpen: (index) => items[index]?.kind !== 'load',
    onSelect: (index) => {
      const entry = items[index];

      if (entry === undefined) {
        return;
      }

      const { item } = entry;

      if (entry.kind === 'load') {
        onLoad(item.filters);
      } else if (entry.kind === 'share') {
        run(() => savedFilters.setShared?.(item.id, item.shared !== true));
      } else {
        run(() => savedFilters.remove(item.id));
      }
    },
  });

  return (
    <>
      <button
        ref={kit.triggerRef}
        type="button"
        className={`${styles.button} ${styles.savedFilterButton}`}
        data-placement="tool"
        // With a name shown, what the button is for.
        aria-description={current === undefined ? undefined : texts.savedFilters}
      >
        <span className={styles.buttonLabel}>{current?.name ?? texts.savedFilters}</span>
        <icons.ChevronDown size={14} />
      </button>
      <MenuPopup kit={kit} className={`${styles.popup} ${styles.savedFilterMenu}`} label={texts.savedFilters}>
        {savedFilters.items.map((item) => (
          <Fragment key={item.id}>
            <div role="menuitem" className={styles.menuItem} data-load="" {...kit.itemProps(indexOf('load', item))}>
              <span className={styles.menuIcon}>
                <span className={styles.selectCheck}>{item === current && <icons.Check size={14} />}</span>
              </span>
              <span className={styles.menuText}>
                <span>
                  <span className={styles.buttonLabel}>{item.name}</span>
                  {/* Shared: Tabler's `users`, named for screen readers; the toggle's instead, where it has one. */}
                  {item.shared === true && !toggles(item) && (
                    <span className={styles.savedFilterShared} role="img" aria-label={texts.sharedFilter}>
                      <icons.Users size={14} />
                    </span>
                  )}
                </span>
                {/* Someone else's: their name below, dimmed. */}
                {item.owner !== undefined && (
                  <span className={styles.savedFilterOwner}>{texts.filterOwner({ name: item.owner })}</span>
                )}
              </span>
            </div>
            {
              /* Share or unshare (a checkable item; the menu stays open): a chip with the state, "🔒 Private" or
              "👥 Shared" (in the accent): the icon alone, dimmed or in the accent, did not say which state was
              which. */
            }
            {toggles(item) && (
              <div
                role="menuitemcheckbox"
                className={styles.menuItem}
                data-share=""
                aria-label={texts.shareSavedFilter({ name: item.name })}
                aria-checked={item.shared === true}
                {...kit.itemProps(indexOf('share', item))}
              >
                <span className={styles.savedFilterChip}>
                  {item.shared === true ? <icons.Users size={14} /> : <icons.Lock size={14} />}
                  {item.shared === true ? texts.sharedFilter : texts.privateFilter}
                </span>
              </div>
            )}
            {/* Not removable (e.g. another user's): no ×. */}
            {item.removable !== false && (
              <div
                role="menuitem"
                className={styles.menuItem}
                data-delete=""
                aria-label={texts.deleteSavedFilter({ name: item.name })}
                {...kit.itemProps(indexOf('delete', item))}
              >
                <icons.Close size={14} />
              </div>
            )}
          </Fragment>
        ))}
      </MenuPopup>
    </>
  );
}

type SaveFilterFooterProps = {
  // The drawer's bottom row, or a row of the filter view (above its buttons), as wide as `width`.
  place: 'drawer' | 'view';
  width?: string;
  savedFilters: SavedFilters;
  draft: Filters;
  texts: Texts;
  onLoad: (filters: Filters) => void;
};

// The bottom row of the drawer with saved filters: the saved filters' menu on the left
// (see `SavedFilterMenu`), "Save as…" on the right (a ghost button with Tabler's
// `device-floppy`; only while there is something to save: not while the draft is empty or equals a saved filter), which
// becomes a name field with Cancel and Save. Save (or Enter)
// saves the draft, not the applied filters, by the app's `save`: the app decides what a name that exists already
// means. While it saves, Save turns its icon; a rejection keeps the field and shows the message (the `Error`'s, else
// `saveFilterFailed`); the next change removes it. Escape in the field closes it (not the drawer).
function SaveFilterFooter(props: SaveFilterFooterProps) {
  const { place, width, savedFilters, draft, texts, onLoad } = props;
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  // "Share" (only with `sharing`): off for every new name.
  const [shared, setShared] = useState(false);
  const filled = Object.keys(draft).length > 0;
  const trimmed = name.trim();
  const known = savedFilters.items.some((item) => sameValue(item.filters, draft));

  const close = () => {
    setNaming(false);
    setName('');
    setShared(false);
    setError(undefined);
  };

  const save = async () => {
    if (trimmed === '' || !filled || saving) {
      return;
    }

    setSaving(true);
    setError(undefined);

    try {
      await savedFilters.save(trimmed, draft, { shared: savedFilters.sharing === true && shared });
      close();
    } catch (caught) {
      setError(caught instanceof Error && caught.message !== '' ? caught.message : texts.saveFilterFailed);
    } finally {
      setSaving(false);
    }
  };

  // Enter and Escape belong to the field: they neither apply nor cancel the drawer.
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      void save();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  const saveable = filled && !known;
  const loadable = savedFilters.items.length > 0;

  if (!naming && !saveable && !loadable) {
    return null;
  }

  return (
    <div className={styles.filterSidebarFooter} data-place={place} style={width === undefined ? undefined : { width }}>
      {naming
        ? (
          <div className={styles.savedFilterForm}>
            <div className={styles.field}>
              <input
                type="text"
                className={styles.input}
                aria-label={texts.filterName}
                placeholder={texts.filterName}
                value={name}
                readOnly={saving}
                autoFocus
                onChange={(event) => {
                  setName(event.currentTarget.value);
                  setError(undefined);
                }}
                onKeyDown={keyDown}
              />
            </div>
            {savedFilters.sharing === true && (
              <label className={styles.savedFilterShare}>
                <input
                  type="checkbox"
                  className={styles.check}
                  checked={shared}
                  disabled={saving}
                  onChange={(event) => setShared(event.currentTarget.checked)}
                />
                {texts.shareFilter}
              </label>
            )}
            {
              /* Cancel and Save as icons, outlined and square, their texts as the tooltips and names (the words are too
              long in some languages). */
            }
            <ActionButton
              look={{ icon: <icons.Close size={14} />, tip: texts.cancelSaveFilter }}
              variant="secondary"
              placement="toolbar"
              onClick={close}
            />
            <ActionButton
              // While it saves, a turning icon in place of the check (like OK of the edit form).
              look={{
                icon: saving ? <icons.Refresh size={14} /> : <icons.Check size={14} />,
                tip: texts.confirmSaveFilter,
              }}
              variant="secondary"
              placement="toolbar"
              busy={saving}
              disabled={trimmed === '' || !filled}
              onClick={() =>
                void save()}
            />
            {error !== undefined && <span role="alert" className={styles.savedFilterError}>{error}</span>}
          </div>
        )
        : (
          <>
            {loadable && <SavedFilterMenu savedFilters={savedFilters} draft={draft} texts={texts} onLoad={onLoad} />}
            {saveable && (
              <ActionButton
                look={{ icon: <icons.Save size={16} />, label: texts.saveFilter }}
                variant="secondary"
                placement="tool"
                onClick={() => setNaming(true)}
              />
            )}
          </>
        )}
    </div>
  );
}
