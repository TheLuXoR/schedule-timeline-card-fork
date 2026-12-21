# Schedule Timeline Card

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz)
[![Validate](https://github.com/andregoncalvespires/schedule-timeline-card/actions/workflows/validate.yml/badge.svg)](https://github.com/andregoncalvespires/schedule-timeline-card/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A Lovelace card for Home Assistant [`schedule`](https://www.home-assistant.io/integrations/schedule/) entities.
The default entity card only tells you whether a schedule is on or off. This card also shows **when** it runs.

Three display modes:

| Mode | What it shows |
| --- | --- |
| `simple` | A clean on/off indicator with your own icon. |
| `next` | The next activation or deactivation, with a countdown ("Turns off at 20:00, in 1h 00min"). |
| `calendar` | A 24h timeline per day, with the configured on-periods painted in. Today comes first and is highlighted, with a marker for the current time. |

## Screenshots

The images follow your GitHub theme (light or dark).

**Calendar mode**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/calendar-dark.png">
  <img alt="Calendar mode: 5-day timeline with today highlighted" src="images/calendar-light.png" width="480">
</picture>

**Next event mode**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/next-dark.png">
  <img alt="Next event mode: next switch time with countdown" src="images/next-light.png" width="480">
</picture>

**Simple mode**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/simple-dark.png">
  <img alt="Simple mode: icon and on/off state" src="images/simple-light.png" width="480">
</picture>

## Features

- Custom icons for the on and off states (`icon`, `icon_off`), falling back to the entity icon.
- Calendar view for 1 to 7 days, starting with the current weekday.
- Optional visible hour window (`start_hour`, `end_hour`), for example 06:00 to 22:00.
- Tooltips on each block with start, end, duration and the interval `data`, if any.
- Optional total of on-hours per day.
- Uses the time zone configured in Home Assistant for the "now" marker.
- Uses your theme colors by default. Colors can be overridden.
- Visual editor, so no YAML is required.
- Optional schedule management: create a native Schedule Helper and edit its
  weekly on-periods directly in the card.
- Optional companion integration for sharing time editing with selected users
  or all eligible signed-in users on individual schedules.
- Optional server-side device control for Home Assistant entities, devices and
  areas. The generated automation keeps running when no dashboard is open.
- English, German, French, Spanish and Portuguese texts, chosen from your Home Assistant language.
- Optional language override per card; unsupported locales fall back to English.

## Installation

### HACS (recommended)

1. Open HACS and search for **Schedule Timeline Card**.
2. Click **Download** and reload your browser.

[![Open your Home Assistant instance and open this repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=andregoncalvespires&repository=schedule-timeline-card&category=plugin)

### HACS (custom repository)

Use this if the card does not show up in the HACS search yet (for example, right after it was added to the default list), or if you want to install it from the repository directly.

1. Open HACS and go to the menu in the top right, then **Custom repositories**.
2. Add `https://github.com/andregoncalvespires/schedule-timeline-card` with the category **Dashboard**.
3. Search for **Schedule Timeline Card**, install it, and reload your browser.

### Manual

1. Download `schedule-timeline-card.js` from the [latest release](https://github.com/andregoncalvespires/schedule-timeline-card/releases/latest).
2. Copy it to `/config/www/schedule-timeline-card.js`.
3. Go to **Settings > Dashboards > Resources** and add `/local/schedule-timeline-card.js` as a **JavaScript module**.
4. Hard refresh the browser (Ctrl+F5).

## Usage

```yaml
type: custom:schedule-timeline-card
entity: schedule.irrigation
mode: calendar
language: auto
icon: mdi:sprinkler
icon_off: mdi:sprinkler-variant
days: 5
```

### Simple

```yaml
type: custom:schedule-timeline-card
entity: schedule.irrigation
mode: simple
icon: mdi:sprinkler
```

### Next event

```yaml
type: custom:schedule-timeline-card
entity: schedule.irrigation
mode: next
```

### Calendar with a limited hour window and totals

```yaml
type: custom:schedule-timeline-card
entity: schedule.pool_pump
mode: calendar
days: 7
start_hour: 6
end_hour: 22
show_total: true
on_color: "#2196f3"
```

### Editable schedule with device control

The visual card editor is the easiest way to configure this feature. Select an
existing Schedule Helper or create one there, enable schedule management, and
choose the targets that should be on during active periods.

The equivalent YAML is:

```yaml
type: custom:schedule-timeline-card
entity: schedule.garden
mode: calendar
days: 7
manage_schedule: true
target:
  entity_id:
    - switch.garden_pump
    - light.garden
  device_id:
    - 0123456789abcdef0123456789abcdef
  area_id:
    - garden
automation_id: schedule_timeline_garden_2f8a6c4d10
```

An administrator can press **Edit schedule** in the card to add, delete, resize
and copy on-periods. Gaps between periods are off-time. The same targets are
turned on at the beginning of an active period and off at its end.

## Shared schedules

The optional **Schedule Timeline Access** integration adds per-schedule editing
permissions to the card editor. Home Assistant's built-in Schedule helpers
require administrator rights to be edited. A shared schedule has its own entity
and uses Home Assistant's scheduling logic with a separate store.

1. Copy the repository's [schedule_timeline_access](custom_components/schedule_timeline_access)
   directory to /config/custom_components/schedule_timeline_access on your
   Home Assistant server. Add the following top-level entry to configuration.yaml,
   then restart Home Assistant. The integration was tested with Home Assistant
   Core 2026.10.4.

   ```yaml
   schedule_timeline_access:
   ```

2. Load card version 1.3.0 or later. Open the dashboard card editor as an
   administrator and select a native Schedule Helper. Under **Schedule sharing**,
   choose **Copy as shared schedule**. The card selects the copy and enables its
   time editor. Save the card to use this new selection on the dashboard.
3. In the card editor, choose **Administrators only**, **Selected users**, or
   **All signed-in users**, then select **Save permissions**. Permissions are
   applied immediately on the server. A new copy defaults to administrators
   only. The last two options apply to active accounts that already have read
   and control access to the shared entity. Read-only accounts retain read-only
   access.
4. To have existing automations follow the shared plan, change their state
   triggers and conditions to the new schedule_timeline_access entity. For
   card-managed control, use an administrator account to transition the old
   binding and configure the new target. Making a copy leaves the original
   schedule and its automations in place.

Delegated users can add, move, copy and remove time blocks. Only administrators
can grant access, create a shared copy or set up device control. The companion
currently accepts time-only schedules on the card's five-minute grid. It rejects
copies of schedules with additional block data instead of discarding it.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `entity` | string | **required** | A native `schedule.*` or companion `schedule_timeline_access.*` entity. |
| `name` | string | entity name | Overrides the displayed name. |
| `language` | string | `auto` | `auto`, `en`, `de`, `fr`, `es` or `pt`. `auto` follows the Home Assistant language. |
| `mode` | string | `simple` | `simple`, `next` or `calendar`. |
| `icon` | string | entity icon | Icon used when the schedule is on. Also used when off if `icon_off` is not set. |
| `icon_off` | string | `icon` | Icon used when the schedule is off. |
| `show_icon` | boolean | `true` | Show or hide the icon. |
| `days` | number | `5` | Number of days in `calendar` mode (1 to 7). The first row is today. |
| `start_hour` | number | `0` | First hour shown in the timeline (0 to 23). |
| `end_hour` | number | `24` | Last hour shown in the timeline (1 to 24). |
| `show_next` | boolean | `true` | Show the next event under the name in `calendar` mode. |
| `show_now_marker` | boolean | `true` | Show the current time marker on today's row. |
| `show_total` | boolean | `false` | Show the total on-time of each day. |
| `show_legend` | boolean | `true` | Show the legend under the timeline. |
| `on_color` | string | `var(--success-color)` | Any CSS color for the on-periods. |
| `now_color` | string | `var(--error-color)` | Any CSS color for the current time marker. |
| `tap_action` | string | `more-info` | `more-info` or `none`. |
| `manage_schedule` | boolean | `false` | Allow administrators to edit the native Schedule Helper from the card. |
| `target` | object | none | Home Assistant service target containing `entity_id`, `device_id` and/or `area_id`. |
| `automation_id` | string | generated | Stable ID of the server-side automation managed by this card. The visual editor creates and stores it automatically. |

## How it works

- The on/off state and the `next_event` attribute come from the entity itself.
- The configured periods are read with the Home Assistant WebSocket command `schedule/list`, which any logged-in frontend user can call.
- Administrators can create and update UI-managed Schedule Helpers with
  `schedule/create` and `schedule/update`.
- When device control is configured, the card creates one ordinary Home
  Assistant automation through the same configuration API used by Home
  Assistant's automation editor. It reacts to the schedule's `on` and `off`
  states and synchronizes the target after Home Assistant starts.
- Manual target changes are respected until the next schedule transition.
- If `next_event` is missing, the card computes the next change from the configured periods.
- The list is refreshed when the entity changes and every 5 minutes.

## Limitations

- Schedules defined in YAML may not be returned by `schedule/list`. In that case `simple` and `next` modes keep working, and `calendar` mode shows a notice. Schedules created in the UI (helpers) are fully supported.
- YAML schedules are display-only. Creating helpers, editing periods and
  managing automations require a Home Assistant administrator account.
- Removing the dashboard card cannot safely be detected because Home Assistant
  also disconnects cards during normal navigation. Use **Remove device
  control** in the visual editor before deleting a managed card. This turns off
  its previous targets and deletes only the automation carrying the card's
  ownership marker.
- Periods in Home Assistant schedules end at 24:00 at most, so a period that spans midnight appears as two blocks, one at the end of a day and one at the start of the next.

## Security

- The card has no telemetry and makes no requests outside the connected Home
  Assistant instance.
- It accepts only native schedule ranges and standard Home Assistant target
  IDs. It does not accept arbitrary actions or templates.
- Before updating or deleting an automation, the card verifies an ownership
  marker containing the selected schedule entity. An unrelated automation with
  the same ID is never overwritten.
- User-controlled names and schedule data are escaped before they are inserted
  into the card's HTML.

## Troubleshooting

- **The card is not found**: check that the resource was added as a *JavaScript module* and hard refresh the browser.
- **Old version after an update**: clear the browser cache or add a version suffix to the resource URL, for example `/local/schedule-timeline-card.js?v=2`.
- **Weird characters in labels**: make sure you are running version 1.0.1 or newer.

## Versions

Tags and releases are created automatically by the `Release` workflow (`.github/workflows/release.yml`).

The version lives in a single place: the `CARD_VERSION` constant at the top of `schedule-timeline-card.js`.

To publish a new version:

1. Bump `CARD_VERSION` in `schedule-timeline-card.js` (for example from `1.0.1` to `1.0.2`).
2. Commit and push to `main`.

The `Release` workflow runs only after the `Validate` workflow (HACS validation and syntax check) has finished successfully on `main`, so a release is always created after the validation has passed. It reads the version and checks whether the release `v<version>` already exists. If it does not, it creates the tag and the release, attaches the card file and generates the release notes from the commits. If it already exists, nothing happens, so the workflow is safe to run more than once. Pushes that do not change the version simply end with "already exists".

The workflow can also be started manually from the **Actions** tab (**Run workflow**). This is useful for the very first release, or to retry after a failure.

Repository setting required: **Settings > Actions > General > Workflow permissions > Read and write permissions**.

## Contributing

Issues and pull requests are welcome.

All user-facing strings live in the `TRANSLATIONS` object near the top of
`schedule-timeline-card.js`. See [TRANSLATIONS.md](TRANSLATIONS.md) for the short
translation workflow and validation rules. The visual editor, the card and its
date formatting all use the same selected language.

The localization architecture and the German, French and Spanish translations
were contributed by [TheLuXoR](https://github.com/TheLuXoR).

Before submitting changes, run:

- `node --test tests/schedule-management.test.mjs`
- `node scripts/check-translations.mjs`
- `node --check schedule-timeline-card.js`

The Home Assistant integration scenarios are listed in
[MANUAL_TESTS.md](MANUAL_TESTS.md).

The editing workflow was inspired by
[ha-comfort-schedule](https://github.com/InspireNXE/ha-comfort-schedule). The
implementation in this card is independent and uses Home Assistant's native
Schedule Helper data model.

## License

[MIT](LICENSE)
