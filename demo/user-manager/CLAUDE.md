# User Manager

The "User Manager" app of the root's demo page (a mini-app of its app cockpit): a demo of the root (not of a package).
Users, groups, roles, and who may do what where, with a generic permission model that fits many apps. Same look as the
Board Manager (Mantine, the same theme); built like the File Center (the decided target structure). Three packages:
data tables for the lists (all compact, 2026-10-06), the dialogs and toasts of the overlays package, the kit's forms
for the forms (2026-10-06). The rules of the root's `CLAUDE.md` apply.
Started 2026-10-03.

## Permission model (IAM style, like Azure RBAC or Google Cloud IAM)

- Principals: users and groups (a group is a set of users; no nested groups). What a group is granted, its members get.
- Permissions: a catalog of `<app>.<resource>.<action>` (`media.file.delete`), registered by the apps; the user manager
  does not know what they mean. Today four apps: `media`, `boards`, `users`, `intranet` (32 permissions).
- Roles: named sets of permissions. Built-in roles ("Owner": all, "Reader": all `*.read`) cannot be changed or deleted;
  custom roles can, a role still granted cannot be deleted.
- Scopes: a resource tree (the organization › apps › their resources: folders, boards, sections). A scope may belong to
  an app (`app`: the app and everything below it); the organization has none.
- Grants (role assignments): who (a user or a group) gets which role where (a scope). A grant applies to its scope and
  everything below it.
- Allow only (no deny, no conditions): a user may do something somewhere if a grant gives a role with that permission
  to the user or one of their groups, on that scope or one above it, and only where the permission means something (a
  scope without an app, or of the permission's own app: "Reader on Intranet" gives no media permission, though the role
  contains it). A disabled user may do nothing (their grants stay).
- The rules are pure functions of the domain (`domain/access.ts`): `checkAccess()` (allowed, with every reason) and
  `effectivePermissions()` (every permission of a user, with where and why).

## Structure

- `domain/`: `principal.ts` (User, Group, PrincipalRef, repositories), `permission.ts` (Permission, Role,
  repositories), `scope.ts`, `grant.ts`, `access.ts` (the rules), `query.ts`. Pure TypeScript.
- `infra/in-memory/`: `seed.ts` (40 users in 8 departments, two disabled; 9 groups; 8 roles; the catalog; 18 scopes; 24
  grants), `repositories.ts` (one store; deleting a user or a group deletes its grants and memberships). Waits like a
  server. Only `app/` imports it.
- `features/`:
  - `iam/`: the service (`createIamService`: the repositories' methods, and `data()`: everything access depends on, in
    one read), its context, the query keys, `useAccessData()`, `useChanged()` (invalidates every read after a change),
    `useTableSource()` (a data table's source over rows made from the access data, searched, filtered, sorted and
    paged locally by the data table's `localPage`, 2026-10-17; `shared/lib/local-query.ts` before; each page is a
    TanStack query).
  - `users/`, `groups/`, `roles/` (with the permission catalog), `access/` (grants, "Grant access", the effective
    permissions, the check), `home/`. Each with an `index.ts`; they import each other only through it.
- Built on `@local/mantine-kit` (2026-10-17, the user's wish; the app's own copies before: the app frame, the look, the
  Mantine scope, the hash history, the data table's wrapper, the table actions, the saved filters' hook, `FieldError`
  and the form hook): `MicroAppFrame`, `createLook`, `MicroApp` (the providers, Mantine on the app's scope, the dialogs, the router), `mirrorInHash`, `DataTable`,
  `useTableActions`, `useSavedTableFilters`, `useForm` and its field components, `AnchorLink`, inside a `MicroAppProvider`. Routing
  with TanStack Router (React Router before), its routes typed: `app/router-types.ts` registers the app's router, only
  in the app's own check (`demo/user-manager/tsconfig.json`, `npm run typecheck` runs it), so a misspelled route or a
  missing param is a type error.
- `shared/`: icons, page parts (header, avatar, a user's or group's label), formatting, `lib/i18n.ts` (the app's
  i18next instance by the kit's `createMicroAppI18n`, English only, with the building blocks' texts), the forms by the kit's `useForm`; the
  tables' source through `useQuerySource` of `@local/data-table/react-query`.
- `app/`: `user-manager-demo.tsx` (the element `user-manager-demo`; the wiring, the look), `app.tsx` (the routes, the
  header, the hash), `router-types.ts`, `user-manager.css`.
  - The theme (2026-10-04): `createMantineTheme()` of `@local/mantine-kit/themes` (through `createLook`) merged with the app's own, like the Board Manager's:
    smaller corners and a bit more contrast (see its `CLAUDE.md`).
  - The accent (2026-10-03): `--user-manager-accent-color` (any CSS color, set by the host page's CSS; the root page
    maps its `--app-accent-color` to it), live in CSS (the `tokens` of `createLook`, also the font size, the
    font family and the scale); without it, Mantine's indigo.

## Data access

- TanStack Query, like the File Center: one query for the access data (without the query's signal: TanStack cancels a
  request that uses its signal when its last observer goes, e.g. in React's StrictMode, and a table's read that shares
  it would fail; it is a cheap read); every table's page a query; every change invalidates all (`iamKeys.all`).

## App

- Dates by the kit's `useFormat()` (`format.dateTime`), in the app's language (English: the app's i18next stays
  English); a file's size `formatSize(format, bytes)` (`shared/lib/format.ts`).
- Saved filters (2026-10-11, the user's wish) in Users and Access (`GrantTable` with `name="all"` only), with
  colleagues' shared filters: see "Saved filters in the root's apps" in the root's `CLAUDE.md`
  (`useSavedTableFilters` of `@local/mantine-kit`).
- The full-height layout of the Board Manager (2026-10-08, the user's wish): the app fills its element (the root
  page: `user-manager-demo { height: 100% }` in `demo/demo.css`), the app frame stays, `.user-manager__main` scrolls
  below it, and a page's table takes the rest of the height (its rows scroll, its toolbar, header and footer stay;
  `DataTable` wraps every table in a `mantine-kit__table` without a box, the layout's hook). Without a height (a host
  page that scrolls) the app frame's header is sticky.
- The header (`MicroAppFrame`, the cockpit's app frame since 2026-10-28, its own before; the app's own `AppFrame` from 2026-10-08 to 2026-10-17): the app icon
  (`TbShieldLock`, also the cockpit's), "User Manager", the modules as tabs (Overview, Users, Groups, Roles, and the folder "Access control" with
  Access, Check access and Permissions: a tab with a dropdown; in the tree a folder), each with an icon (the tree's
  rail), Back and Forward; below them the breadcrumb (Home › module › name). See the package's
  `CLAUDE.md`; it switches to a menu below 56rem (60rem with the app's own header, for its seven tabs).
- Routes: `/`, `/users`, `/users/$userId`, `/groups`, `/groups/$groupId`, `/roles`, `/roles/$roleId`, `/access`,
  `/check`, `/permissions` (an unknown path shows the start page, `notFoundComponent`); mirrored in the hash after
  `#user-manager`, with the browser's Back and Forward (`mirrorInHash` of `@local/mantine-kit`).
- Overview (the start page, titled "Overview" since 2026-10-08, the user's wish, like the Board Manager's; "Main"
  before; also its menu entry and the history's tooltips): six cards (counts) and a short explanation of the model.
- Users: a table (avatar, name with title, email, department and status filters, groups); New user, Edit, Grant access
  (for one selected), Enable, Disable, Delete (a critical confirmation: memberships and own grants go too).
  - A user's page: Overview (details, groups as links), Granted access (their own grants; "Grant access" preset to the
    user), Effective permissions (by app: each permission, where and why: "Media editor on File Center › Marketing,
    via group Marketing").
- Groups: a table (members, grants); New group, Edit, Grant access, Delete. A group's page: Members (add: a filtered
  checklist of the others; remove), Granted access.
- Roles: a table (built-in badge, number of permissions, number of grants); New role, Duplicate (a copy of the
  permissions), Delete (refusals in a warning: built-in, still granted). A role's page: the permission matrix (by app:
  a row per resource, a checkbox per action, with "all" per resource and per app; edited in place, then Save or Reset;
  read only for a built-in role), and where it is granted.
- Access: every grant (who, type, role, where, granted, by); Grant access, Revoke (a critical confirmation).
- Grant access: a form dialog: who (native select, groups and users), role (native select), where (the scope tree);
  any of them may be preset; the server refuses a grant that exists already. A toast: "Tim Neumann is now Media editor
  on File Center".
- Check access: user, permission (searchable Mantine selects, by app) and where (the scope tree) give "Allowed" or
  "Denied", with every reason, or why not; a disabled user is denied (said so).
- Forms: Mantine inputs in the overlays' form dialogs, validated by the kit's forms (`@local/mantine-kit/form`) (2026-10-06, the user's wish; a
  Zod schema each: the user, the group, the role, "Grant access", "Add members"); a refusal of the server (its `Error`'s
  message) is the dialog's note; native selects in dialogs (a Mantine select would open outside the modal dialog).
  - The app is English only: its i18next instance stays English whatever `<html lang>` says, so do the kit's form
    messages and the building blocks' texts; the fields give their labels (`<TextField bind={field.name} label="Name" />`).
  - The scope tree of "Grant access" is a field of its own (`ScopeField`: Mantine's `Input.Wrapper` with the label, the
    hint below the tree and the error; `defineField`), the checklist of "Add members" Mantine's
    `Checkbox.Group` (`ChecklistField`, `defineField`; the count below it by `useFieldValue`; at least one user; the filter only hides users, a chosen one stays chosen).
  - The message of an invalid field is a popover (`FieldError` of `@local/mantine-kit`).
  - Unsaved changes (2026-10-09, the user's wish, like the Board Manager's): `DialogForm` passes the form's
    `isDirty` to the overlays' `<Form dirty>`: after a change, closing a form dialog asks first, in place of the dialog's content
    ("Discard your changes?"). Escape there answers Discard (2026-10-09, the user's wish: Escape, Escape leaves a changed form), said in a line below the question ("Press Esc to discard them.", the overlays' text; only with a keyboard).
