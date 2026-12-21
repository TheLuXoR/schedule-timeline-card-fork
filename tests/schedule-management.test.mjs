import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../schedule-timeline-card.js", import.meta.url), "utf8");
const exposed = source + "\n;globalThis.__scheduleTests = {" +
  "safeCssColor, parseScheduleTime, scheduleTime, editableSchedule, validateSchedule, scheduleKey, findOpenRange," +
  "addSchedulePeriod, updateSchedulePeriod, deleteSchedulePeriod, copyScheduleDay, normalizeTarget, targetKey," +
  "hasTarget, automationIdFor, buildManagedAutomation, isManagedAutomation," +
  "managedTargetFromAutomation, deleteManagedAutomation, isScheduleActive, ScheduleTimelineCard, ScheduleTimelineCardEditor};";

class MockElement {
  attachShadow() {
    return { innerHTML: "", querySelector: () => null };
  }
  appendChild() {}
}

const sandbox = {
  HTMLElement: MockElement,
  customElements: { define() {} },
  window: { customCards: [], addEventListener() {}, removeEventListener() {} },
  document: { createElement: () => new MockElement(), addEventListener() {}, removeEventListener() {} },
  navigator: { language: "en" },
  CustomEvent: class {},
  console: { info() {}, warn() {} },
  setInterval() {},
  clearInterval() {},
  setTimeout() {},
  crypto: { randomUUID: () => "12345678-1234-1234-1234-123456789abc" },
};

vm.runInNewContext(exposed, sandbox);
const api = sandbox.__scheduleTests;

const blankSchedule = () => ({
  id: "garden",
  name: "Garden",
  sunday: [],
  monday: [],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
});

function cardWithScheduleDraft(config, apiMethods) {
  const saved = blankSchedule();
  const card = new api.ScheduleTimelineCard();
  card._config = { entity: "schedule.garden", manage_schedule: true, language: "en", ...config };
  card._scheduleDraft = api.addSchedulePeriod(saved, "monday");
  card._scheduleSnapshot = api.scheduleKey(saved);
  card._editingSchedule = true;
  card._hass = {
    user: { is_admin: true },
    callWS: async (request) => {
      if (request.type === "schedule/list") return [saved];
      assert.equal(request.type, "schedule/update");
      assert.equal(request.schedule_id, saved.id);
      assert.equal(request.monday[0].from, "08:00:00");
    },
    ...apiMethods,
  };
  card._render = () => {};
  card._fetch = () => {};
  return card;
}

test("a delegated editor saves only time ranges through the companion integration", async () => {
  const entity = "schedule_timeline_access.garden";
  const existing = { ...blankSchedule(), revision: 3, can_edit: true };
  const requests = [];
  const card = cardWithScheduleDraft({ entity, target: { entity_id: "switch.pump" } }, {
    user: { is_admin: false },
    callWS: async (request) => {
      requests.push(request);
      if (request.type === "schedule_timeline_access/get") return existing;
      assert.equal(request.entity_id, entity);
      assert.equal(request.revision, 3);
      assert.deepEqual(Object.keys(request).sort(), ["entity_id", "periods", "revision", "type"]);
      assert.equal(request.periods.monday[0].from, "08:00:00");
      return { ...existing, ...request.periods, revision: 4 };
    },
    callApi: async () => assert.fail("delegated users cannot manage automations"),
    callService: async () => assert.fail("delegated users do not call target services"),
  });
  card._list = [existing];
  card._scheduleRevision = 3;
  await card._saveScheduleAndControl();
  assert.deepEqual(requests.map(({ type }) => type), [
    "schedule_timeline_access/get", "schedule_timeline_access/update",
  ]);
  assert.equal(card._managerMessage, "Schedule saved.");
  assert.equal(card._scheduleRevision, 4);
});

test("read-only users cannot submit edits from either card type", async () => {
  for (const entity of ["schedule.garden", "schedule_timeline_access.garden"]) {
    const card = cardWithScheduleDraft({ entity }, {
      user: { is_admin: false },
      callWS: async () => assert.fail("read-only card must not submit changes"),
    });
    card._list = [{ ...blankSchedule(), revision: 2, can_edit: false }];
    assert.equal(card._canEditSchedule(), false);
    await card._saveScheduleAndControl();
  }
});

test("updating sharing sends the selected account IDs and access revision as an admin", async () => {
  const editor = new api.ScheduleTimelineCardEditor();
  const sharing = {
    entity: "schedule_timeline_access.garden",
    access: { mode: "users", user_ids: ["alice"], access_revision: 2 },
  };
  editor._config = { entity: sharing.entity, language: "en" };
  editor._sharing = sharing;
  editor._renderSharing = () => {};
  editor._hass = {
    user: { is_admin: false },
    callWS: async () => assert.fail("only admins may send permission settings"),
  };
  await editor._saveSharing(sharing);
  editor._hass = {
    user: { is_admin: true },
    callWS: async (request) => {
      assert.deepEqual(JSON.parse(JSON.stringify(request)), {
        type: "schedule_timeline_access/set_access",
        entity_id: sharing.entity,
        mode: "users",
        user_ids: ["alice"],
        access_revision: 2,
      });
      return { access_revision: 3 };
    },
  };
  await editor._saveSharing(sharing);
  assert.equal(sharing.access.access_revision, 3);
  assert.equal(sharing.message, "Permissions saved.");
});

test("saves a schedule with no card-managed target without calling the automation API", async () => {
  const mock = {
    callApi: async () => assert.fail("schedule-only edits must not look up an automation"),
    callService: async () => assert.fail("schedule-only edits must not switch devices"),
  };
  for (const config of [{}, { target: {}, automation_id: "stale_id" }]) {
    const card = cardWithScheduleDraft(config, mock);
    await card._saveScheduleAndControl();
    assert.equal(card._managerMessage, "Schedule saved.");
    assert.equal(card._managerError, false);
    assert.equal(card._editingSchedule, false);
  }
});

test("creates configured device control after a Home Assistant 404 response", async () => {
  const apiCalls = [];
  const serviceCalls = [];
  const card = cardWithScheduleDraft({ target: { entity_id: "switch.pump" } }, {
    callApi: async (method, path, automation) => {
      apiCalls.push([method, path, automation]);
      if (method === "GET") throw { status_code: 404, error: "Response error: 404" };
    },
    callService: async (...args) => serviceCalls.push(args),
  });
  await card._saveScheduleAndControl();
  assert.deepEqual(apiCalls.map(([method]) => method), ["GET", "POST"]);
  assert.equal(apiCalls[1][2].id, "schedule_timeline_garden");
  assert.equal(serviceCalls.length, 1);
  assert.equal(card._managerMessage, "Schedule and device control saved.");
});

test("reports the Home Assistant message if configured device control cannot be saved", async () => {
  const card = cardWithScheduleDraft({ target: { entity_id: "switch.pump" } }, {
    callApi: async (method) => {
      assert.equal(method, "GET");
      throw { status_code: 403, error: "Response error: 403", body: { message: "Permission denied" } };
    },
    callService: async () => assert.fail("must not switch devices after an API error"),
  });
  await card._saveScheduleAndControl();
  assert.equal(card._managerMessage, "The schedule was saved, but device control failed: Permission denied");
  assert.equal(card._scheduleDraft.monday[0].from, "08:00:00");
  assert.equal(card._controlRetry, true);
});

test("parses and serializes schedule times including 24:00", () => {
  assert.equal(api.parseScheduleTime("08:35"), 515);
  assert.equal(api.parseScheduleTime("24:00:00"), 1440);
  assert.equal(api.scheduleTime(1440), "24:00:00");
  assert.ok(Number.isNaN(api.parseScheduleTime("24:05")));
  assert.ok(Number.isNaN(api.parseScheduleTime("not-a-time")));
});

test("rejects CSS property injection in configurable colors", () => {
  assert.equal(api.safeCssColor("#2196f3", "red"), "#2196f3");
  assert.equal(
    api.safeCssColor("red; background-image:url(https://example.invalid)", "blue"),
    "blue"
  );
});

test("adds, moves and deletes periods without losing data", () => {
  const schedule = blankSchedule();
  schedule.monday.push({ from: "10:00:00", to: "11:00:00", data: { mode: "eco", enabled: true } });
  const added = api.addSchedulePeriod(schedule, "monday");
  assert.equal(added.monday[0].from, "08:00:00");
  assert.equal(added.monday[0].to, "09:00:00");

  const moved = api.updateSchedulePeriod(added, "monday", 1, 660, 720);
  assert.deepEqual(
    JSON.parse(JSON.stringify(moved.monday[1].data)),
    { mode: "eco", enabled: true }
  );
  assert.equal(moved.monday[1].from, "11:00:00");
  assert.equal(moved.monday[1].to, "12:00:00");

  const deleted = api.deleteSchedulePeriod(moved, "monday", 0);
  assert.equal(deleted.monday.length, 1);
  assert.equal(deleted.monday[0].data.mode, "eco");
});

test("rejects overlaps, invalid steps and invalid custom data", () => {
  const overlap = blankSchedule();
  overlap.monday = [
    { from: "08:00:00", to: "10:00:00" },
    { from: "09:00:00", to: "11:00:00" },
  ];
  assert.throws(() => api.validateSchedule(overlap), /Invalid period/);

  const badStep = blankSchedule();
  badStep.monday = [{ from: "08:03:00", to: "09:00:00" }];
  assert.throws(() => api.validateSchedule(badStep), /Invalid period/);

  const badData = blankSchedule();
  badData.monday = [{ from: "08:00:00", to: "09:00:00", data: { nested: {} } }];
  assert.throws(() => api.validateSchedule(badData), /Invalid period data/);
});

test("copies a whole day as an independent deep copy", () => {
  const schedule = blankSchedule();
  schedule.monday = [{ from: "08:00:00", to: "09:00:00", data: { mode: "comfort" } }];
  const copied = api.copyScheduleDay(schedule, "monday", ["tuesday", "wednesday"]);
  assert.equal(copied.tuesday[0].data.mode, "comfort");
  copied.tuesday[0].data.mode = "eco";
  assert.equal(copied.monday[0].data.mode, "comfort");
  assert.equal(copied.wednesday[0].data.mode, "comfort");
});

test("schedule snapshots ignore harmless custom-data key order", () => {
  const first = blankSchedule();
  first.monday = [{ from: "08:00:00", to: "09:00:00", data: { mode: "eco", level: 2 } }];
  const second = blankSchedule();
  second.monday = [{ from: "08:00:00", to: "09:00:00", data: { level: 2, mode: "eco" } }];
  assert.equal(api.scheduleKey(first), api.scheduleKey(second));
});

test("finds no gap in a full day", () => {
  assert.equal(
    api.findOpenRange([{ from: "00:00:00", to: "24:00:00" }]),
    null
  );
});

test("normalizes entity, device and area targets and rejects other input", () => {
  const target = api.normalizeTarget({
    entity_id: ["switch.pump", "light.garden", "switch.pump"],
    device_id: "abc-123",
    area_id: ["garden"],
  });
  assert.deepEqual(
    JSON.parse(JSON.stringify(target)),
    {
      entity_id: ["switch.pump", "light.garden"],
      device_id: ["abc-123"],
      area_id: ["garden"],
    }
  );
  assert.throws(() => api.normalizeTarget({ label_id: "outdoor" }), /Invalid target/);
  assert.throws(() => api.normalizeTarget({ entity_id: "switch.pump'; bad" }), /Invalid target/);
  assert.equal(
    api.targetKey({ entity_id: ["switch.b", "switch.a"] }),
    api.targetKey({ entity_id: ["switch.a", "switch.b"] })
  );
});

test("builds an owned server-side automation with startup synchronization", () => {
  const target = { entity_id: ["switch.pump"], device_id: ["abc123"], area_id: ["garden"] };
  const automation = api.buildManagedAutomation(
    "schedule.garden",
    target,
    "schedule_timeline_garden_123",
    "Garden"
  );
  assert.equal(automation.id, "schedule_timeline_garden_123");
  assert.equal(automation.triggers.length, 3);
  assert.deepEqual(
    JSON.parse(JSON.stringify(automation.actions[1].choose[0].sequence[0].target)),
    target
  );
  assert.equal(automation.actions[1].default[0].action, "homeassistant.turn_off");
  assert.equal(api.isManagedAutomation(automation, "schedule.garden"), true);
  assert.equal(api.isManagedAutomation(automation, "schedule.other"), false);
  assert.deepEqual(
    JSON.parse(JSON.stringify(api.managedTargetFromAutomation(automation))),
    target
  );
  assert.throws(
    () => api.buildManagedAutomation("schedule.garden'); malicious", target, "id", "Bad"),
    /Invalid schedule entity/
  );
});

test("derives stable fallback IDs and detects active periods", () => {
  assert.equal(
    api.automationIdFor({ entity: "schedule.garden" }),
    "schedule_timeline_garden"
  );
  const schedule = blankSchedule();
  schedule.monday = [{ from: "08:00:00", to: "09:00:00" }];
  const hass = { config: { time_zone: "UTC" } };
  assert.equal(api.isScheduleActive(schedule, hass, new Date("2024-01-01T08:30:00Z")), true);
  assert.equal(api.isScheduleActive(schedule, hass, new Date("2024-01-01T09:30:00Z")), false);
});

test("deletes only owned automations and turns off their previous targets", async () => {
  const owned = api.buildManagedAutomation(
    "schedule.garden",
    { entity_id: ["switch.pump"] },
    "managed",
    "Garden"
  );
  const calls = [];
  const hass = {
    callApi: async (method) => {
      calls.push(["api", method]);
      return method === "GET" ? owned : undefined;
    },
    callService: async (domain, service, data, target) => {
      calls.push(["service", domain, service, data, target]);
    },
  };
  assert.equal(
    await api.deleteManagedAutomation(hass, "schedule.garden", "managed", "not owned"),
    true
  );
  assert.equal(calls[1][2], "turn_off");
  assert.equal(calls[2][1], "DELETE");

  const foreignHass = {
    callApi: async () => ({ description: "user automation", actions: [] }),
    callService: async () => assert.fail("foreign targets must not be changed"),
  };
  await assert.rejects(
    api.deleteManagedAutomation(foreignHass, "schedule.garden", "managed", "not owned"),
    /not owned/
  );
});
