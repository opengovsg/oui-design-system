---
name: tag-dd-privacy
description: Tag React components with Datadog RUM `data-dd-privacy` and `data-dd-action-name` attributes so session replays mask user data but stay readable, and click actions get stable names with no user data in them. Use when adding or changing an OUI component that renders user data, a form control, or a clickable; when reviewing RUM privacy tags; or when tagging an app built on OUI.
user-invocable: true
allowed-tools: Read, Glob, Grep, Edit, Bash
---

Tag components so Datadog session replay masks values but keeps labels readable, and so click actions are named after _what_ was clicked rather than the text inside it.

## 1. Know which side you are on

- **Design system** (`packages/components/src`): you are setting defaults for every app that consumes `@opengovsg/oui`. You don't know what callers will render, so only `allow` copy the component itself owns or that is near-universally static, and only name actions after stable identifiers (`name` prop, fixed verb + noun).
- **Consuming app**: the defaults (table in `apps/www/content/docs/guides/datadog-rum.mdx`, published at https://oui.open.gov.sg/llm/guides/datadog-rum.md) already cover form fields and their chrome. Don't re-tag them. Spend your effort on app surfaces that render user data (tables, cards, headers, badges) and on your own buttons and links. Find the RUM init first (`grep -rn "datadogRum.init"`): note `defaultPrivacyLevel` per environment, `trackUserInteractions`, `enablePrivacyForActionName`, and any `beforeSend` scrubbing.

  The recommended setup is `defaultPrivacyLevel: "mask"` in every environment (the SDK default is `mask-user-input`, which leaves text readable) plus `enablePrivacyForActionName: true` (the v7 default). Tagging then only adds readability (`allow`) and useful names, so a missed tag never leaks data. If the app isn't set up this way, recommend it to the user rather than changing it silently.

Before tagging, grep existing tags (`grep -rn "data-dd-"`) and match their naming style.

## 2. Why both attributes matter

If `defaultPrivacyLevel` is `mask` in production, replay is already safe there. Tagging `allow` makes prod replays _usable_, and tagging `mask` protects lower environments that default to `allow`. Action names are a separate leak: with `trackUserInteractions`, the SDK names a click after the element's inner text (a person's name, an ID) in every environment. With `enablePrivacyForActionName: true` (the SDK v7 default), any click under `mask` without an explicit `data-dd-action-name` becomes "Masked Element", so every clickable that matters needs a name. Regex scrubbing in `beforeSend` is a safety net, not a substitute.

SDK semantics (checked against `@datadog/browser-rum` source):

- A child's `data-dd-privacy` overrides its ancestor's. Privacy follows the **DOM**, not the React tree, so portalled content (popovers, menus, modals, toasts, tooltips) does not inherit from its trigger.
- The action name comes from `data-dd-action-name` on the clicked element **or its nearest ancestor**, and beats every other strategy.
- `input[type=password|email|tel|hidden]` and `autocomplete="cc-*"`/`*-password` are always masked, whatever you tag.
- Under `mask`, `data-*` attribute values are replaced with `***` but the attributes stay, so state styled via `[data-selected]` etc. is still visible. Masking an option label does not hide which option is selected.
- Prefer only `allow` and `mask`; `mask-user-input` and `hidden` are rarely worth the extra decision.

## 3. Rules

1. **Mask the element that owns a value; allow its static children.** A field, date input, tag list, file row, or table cell that renders user data gets `data-dd-privacy="mask"` on its root. Its label, description, error and static instructions get `allow`. In OUI, `Label`, `Description` and `FieldError` (`src/field/field.tsx`) already default to `allow`, so a field built from them only needs the root tagged.
2. **Standardised option copy stays readable; only the control masks.** Checkbox labels, radio options and toggle labels are fixed lists in a fixed order, so hiding their text hides nothing. Put `allow` on the option text and `mask` on the control or group root. Dropdown options are often fetched data (people, addresses), so select menus stay masked.
3. **Action name = stable identifier, never a value.** For form fields use the `name` prop (what react-hook-form's `register` passes). With no field name, use a fixed string, or leave it for the caller and say so in the docs. Never interpolate user data: `data-dd-action-name={person.name}` is exactly the leak being fixed. Array field paths keep their index (`items.0.name`).
4. **Every clickable gets an explicit name**, verb + noun: "Clear selection", "Remove file", "Close modal". A button _inside_ a masked field must be named too, or it inherits the field's name and a "clear" click is logged as `agency`. Non-button children (the input, an option row, the expand chevron) resolving to the field's name is fine.
5. **Defaults go before the props spread** so a caller can override: `<AriaTextField data-dd-privacy="mask" data-dd-action-name={props.name} {...props}>`. React Aria components forward `data-*` props to their root element. Hand-rolled components may not: `TagFieldRoot` strips them with `removeDataAttributes`, and `PhoneNumberField` forwards extra props to its inner input. Check where unknown props actually land.
6. **Tag the shared component, not the call site.** One tag on a primitive covers every use. Only tag a call site when no shared component owns the value.
7. **`allow` is for static text only.** Navigation, tab labels, headings, button labels, empty states. Never `allow` a container whose children can hold a value.
8. **Tag portals separately, from the same resolved values.** A popover that shows user data needs its own `mask` and action name. When the field accepts a caller override, resolve once and spread onto both, so one override covers the field and its popover. `Select`, `ComboBox` and `TagField` do this with `DatadogRumProps` from `src/system/types.ts`:

   ```tsx
   const ddProps = {
     "data-dd-privacy": props["data-dd-privacy"] ?? "mask",
     "data-dd-action-name": props["data-dd-action-name"] ?? props.name,
   }
   <AriaSelect {...props} {...ddProps}>…<Popover {...ddProps} {...popoverProps}>
   ```

9. **When unsure, mask and defer.** If you can't tell whether a surface holds user data or what a clickable should be called, pick the safe option (`mask`, nearest-ancestor name) and list the site and your reasoning in your summary for the user to decide.

## 4. Pattern

Field (value root, chrome already allowed):

```tsx
<AriaTextField
  data-dd-privacy="mask"
  data-dd-action-name={props.name}
  {...props}
>
  <Label>{label}</Label>
  <Input />
  <FieldError>{errorMessage}</FieldError>
</AriaTextField>
```

Option control (mask state, allow copy). Wrap children in a `contents` span when there is no existing label element, so layout is untouched:

```tsx
<AriaCheckbox
  data-dd-privacy="mask"
  data-dd-action-name={props.name}
  {...props}
>
  <div className={styles.box()} />
  <span className="contents" data-dd-privacy="allow">
    {children}
  </span>
</AriaCheckbox>
```

App surface rendering user data:

```tsx
<Card data-dd-privacy="mask">
  <Heading>{patient.name}</Heading>
  <Button data-dd-action-name="Edit patient">Edit</Button>
</Card>
```

## 5. Traps

- **Labels can carry values.** A `label` prop is only safe to `allow` or use as an action name if every caller passes static copy. In an app, grep `label={` at the call sites; a heading built from a selected record is user data. Wrap it: `label={<span data-dd-privacy="mask">{value}</span>}`, and wrap dynamic option labels the same way.
- **Filenames are PII.** Uploaded file names routinely contain a person's name. Mask every filename rendering (file rows, rejection errors, delete confirmations) and keep it out of action names and toasts.
- **Don't add block wrappers to carry a tag.** A new `div` inside a flex/grid parent changes layout. Put attributes on an element that already exists; if you must wrap, use a `span` with `className="contents"`.
- **Check the attribute reaches the DOM.** A dropped tag fails silently. Add the case to `src/system/stories/datadog-rum.stories.tsx`, whose play function asserts each default lands where intended.
- **Caller-supplied props may carry user data.** In shared chrome, don't build action names from `title`, `label` or `aria-label` props that callers fill freely; use a fixed string or the `name` prop.
- **Nested masked containers are fine.** The nearest ancestor wins for clicks inside.
- **Non-button clickables count.** A `Link`, a pressable card, or an `onClick` on an icon all generate actions and need a name.
- **Tagging is additive and env-sensitive.** In an environment that defaults to `allow`, a missing `mask` is a live leak; in one that defaults to `mask`, a missing `allow` is just an unreadable replay. Prioritise `mask` on value surfaces first.

## 6. Verify

```bash
pnpm --filter @opengovsg/oui typecheck
cd apps/storybook && pnpm exec vitest run --project storybook ../../packages/components/src/system/stories/datadog-rum.stories.tsx
git diff | grep "data-dd-action-name"   # no value interpolation, only names and fixed strings
```

For a design-system change, update the defaults table in `apps/www/content/docs/guides/datadog-rum.mdx` and add a changeset. Smoke in an app whose replay default is `allow` so a `mask` tag is visibly effective: values render as X's, labels stay readable, and clicking an option produces an action named after the field, not the option text.
