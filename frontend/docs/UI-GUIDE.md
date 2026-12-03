# AlAmal UI guide

How the frontend's design system and bilingual (Arabic / English) support work,
and the rules to follow when adding screens.

## Localization

| Piece | Location |
| --- | --- |
| Locales, cookie name, direction map | `src/i18n/config.ts` |
| Dictionaries | `src/i18n/messages/en.ts` (reference shape), `src/i18n/messages/ar.ts` (typed against it) |
| Client hook | `useI18n()` from `src/i18n/I18nProvider.tsx` → `{ t, fmt, locale, dir, setLocale }` |
| Server helper | `getServerI18n()` from `src/i18n/server.ts` |

- The locale lives in the `alamal_locale` cookie (one year). On a first visit
  without the cookie, `Accept-Language: ar*` selects Arabic, otherwise English.
- The root layout reads the cookie, so `<html lang dir>` is correct on first
  paint (no RTL/LTR flash). URLs are unchanged; there is no locale segment.
- `t("some.key", { name })` interpolates `{name}`. Unknown keys fall back to
  English, then to the key itself, so raw API messages can be passed through `t()`.
- Validation schemas, hooks and error mappers store **translation keys**, not
  text. Components translate at render time, so switching language updates
  messages that are already on screen.
- Never translate API values. Enum values (`PENDING`, `RIGHT_ARM`…) and stored
  strings (city names, inventory colours) are mapped to labels in
  `src/lib/labels.ts`.
- Numbers, currency and dates go through `fmt` (`fmt.currency`, `fmt.date`…).
  Arabic uses Latin digits (`ar-u-nu-latn`) to match what people type.

**Adding text:** add the key to `en.ts` and `ar.ts`. TypeScript reports a
missing Arabic key because `ar` is typed as `Messages`.

## Direction (RTL / LTR)

- Use logical utilities only: `ms-/me-`, `ps-/pe-`, `start-/end-`,
  `text-start/text-end`, `border-s/border-e`. Avoid `left`/`right`/`ml`/`mr`.
- Directional icons (arrows, chevrons) get the `flip-rtl` class.
- Keep inherently LTR content in LTR islands: OTP digits, emails, phone
  numbers and the Stripe card field use `dir="ltr"`.

## Tokens

Defined in `src/app/globals.css` under `@theme`:

- Brand: `navy-900 #142C3E`, `navy-700 #244B63`, `teal-600 #39877E`
  (fills and accents), `teal-700 #2F7169` (AA-compliant teal text and buttons),
  `teal-50 #E8F2EF`.
- Surfaces: `canvas #FAFAF7`, `ivory #F4F2EC`, white.
- Text: `ink #1E2933`, `ink-muted #5F6D78` (adjusted from #687681 to meet AA
  contrast on ivory).
- Semantic: `success-*`, `warning-*`, `danger-*`, `info-*`.
- Radius is restrained (`rounded-md` 6px, `rounded-lg` 10px, `rounded-xl` 14px).
- Type roles: `.type-display`, `.type-h1`, `.type-h2`, `.type-h3`,
  `.type-lede`, `.eyebrow`.

## Components (`src/components`)

| Folder | Contents |
| --- | --- |
| `ui/` | `Button`/`ButtonLink`, `Field` + `Input`/`Select`/`Textarea`/`FormSection`, `FileUpload`, `Card`/`DescriptionList`, `Badge`/`RequestStatusBadge`/`CampaignStatusBadge`, `DataTable` (table on desktop, cards on mobile), `Dialog`/`ConfirmDialog`, `Tabs`/`Segmented`/`Breadcrumbs`/`PageHeader`/`Menu`, `Alert`/`EmptyState`/`ErrorState`/`SuccessState`/`Skeleton`/`ProgressBar`/`MetricGroup`, `Spinner`, `Avatar` |
| `layout/` | `SiteHeader`, `SiteFooter`, `AuthSplit`/`AuthTopBar`, `OnboardingCard`, `SidebarShell` (organization portal), `TopNavShell` (donor and patient portals), `LanguageSwitcher`, `AppToaster` |
| `brand/` | `Logo`, `LogoMark` |
| `campaigns/` | `CampaignCard`, `CampaignImage`, `FundingProgress` |
| `landing/` | Public home page sections |

Rules:

- Don't override a component's background or text colour through `className`.
  Classes aren't merged, so the result depends on CSS order. Add a variant
  instead (see `Button`'s `inverse-outline` and `ghost-danger`).
- Controls placed inside `<Field>` get `id`, `aria-describedby`,
  `aria-invalid` and `aria-required` automatically.
- Use `ConfirmDialog` for destructive or consequential actions.
- Only show real data. When figures are unavailable, show an informational
  state, never placeholder numbers.

## Data

- `useApi(path)` (`src/lib/useApi.ts`) handles loading, error and reload for
  GET endpoints. `useRedirectOnUnauthorized(error)` sends a 401/403 to sign-in.
- Organization actions (accept, decline, release, grant, inventory, campaign
  delete) live in `src/app/components/organizations/org-api.ts`, with the same
  endpoints and payloads as before.
- Public pages use the read-only `GET /api/public/{campaigns,campaigns/:id,stats}`
  backend routes.

## Imagery

Photographs live in `public/images` (Unsplash License; see `CREDITS.md`).
Campaign uploads are served directly from Cloudinary (`unoptimized`) and fall
back to a branded placeholder when a stored value isn't a valid URL or fails to load.
