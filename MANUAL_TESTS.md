# Schedule management manual test checklist

Use a non-production Home Assistant instance and a harmless test switch.

## Schedule editing

- Add the card without `manage_schedule` and confirm that it behaves exactly
  like the display-only version.
- Enable management as an administrator and confirm that **Edit schedule**
  appears.
- Create a Schedule Helper from the visual card editor and confirm that the new
  `schedule.*` entity is selected.
- Add, resize with both pointer grips, edit with both time inputs, delete and
  copy a day to weekdays, weekend and every day.
- Confirm that ranges snap to five minutes, cannot overlap, and can end at
  24:00.
- Start editing, change the same helper elsewhere, wait for the card to refresh,
  and confirm that saving is blocked until **Reload schedule** is used.
- Open the dashboard as a non-administrator and confirm that the schedule
  remains visible while all management controls are unavailable.
- Configure a YAML schedule and confirm that it is display-only.

## Device control

- Select one entity, one device and one area. Save the schedule and verify that
  exactly one automation with the displayed `automation_id` is created.
- During an active period, verify that all targets turn on. Outside a period,
  verify that they turn off.
- Close every dashboard and verify the next transition still runs.
- Restart Home Assistant during an active period and during an inactive period;
  verify that the targets synchronize after startup.
- Manually change a target during a period and verify that the manual state is
  kept until the next schedule transition.
- Replace the target selection. Verify that old targets turn off and the new
  targets immediately receive the current schedule state.
- Create an unrelated automation using the configured ID and verify that the
  card refuses to overwrite or delete it.
- Use **Remove device control** and verify that the old targets turn off, the
  owned automation is deleted and the schedule remains.

## Failure handling

- Temporarily remove automation configuration permission after loading the
  editor. Verify that a schedule save reports the partial failure and offers a
  retry without losing the saved schedule.
- Disconnect Home Assistant while saving and verify that the draft and error
  remain visible.
