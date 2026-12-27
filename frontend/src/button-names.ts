import { entityIds, friendlyName } from "./helpers";
import type { ButtonSource, Hass } from "./types";
import { t } from "./i18n";

/** Entities a button can be: an event entity (many Zigbee and Matter buttons), a helper button or a device button. */
const BUTTON_DOMAINS = ["event", "input_button", "button"];
/** Button entities that make a device do something ("identify", "restart"): nobody presses those by hand. */
const NOT_A_BUTTON = ["identify", "restart", "update"];

/** The button entities to choose from, without the ones that only control a device. */
export function buttonEntities(hass: Hass | undefined): string[] {
  return entityIds(hass, BUTTON_DOMAINS).filter(
    (id) => !hass?.entities?.[id]?.entity_category && !NOT_A_BUTTON.includes(String(hass?.states[id]?.attributes?.device_class ?? ""))
  );
}

/** The name of a button: of its entity, or of the device when it has no entity of its own. */
export function buttonName(hass: Hass | undefined, b: ButtonSource): string {
  if (!b.device_id) return friendlyName(hass, b.entity_id);
  const device = hass?.devices?.[b.device_id];
  return device?.name_by_user || device?.name || b.device_id;
}

/** What tells two remotes of the same name apart: the room, or the end of the device id when the room does not. */
export function deviceHint(hass: Hass | undefined, deviceId: string, sameName: string[]): string {
  const room = (id: string) => hass?.areas?.[hass?.devices?.[id]?.area_id ?? ""]?.name ?? "";
  const mine = room(deviceId);
  return mine && sameName.every((id) => id === deviceId || room(id) !== mine) ? mine : deviceId.slice(-6);
}

/** The press types an event entity reports ("single", "double", ...). */
export function pressTypes(hass: Hass | undefined, entityId: string): string[] {
  const types = hass?.states[entityId]?.attributes?.event_types;
  return Array.isArray(types) ? types.map(String) : [];
}

const HOW: Record<string, string> = {
  single: "buttons.press_single",
  double: "buttons.press_double",
  triple: "buttons.press_triple",
  hold: "buttons.press_hold",
  long: "buttons.press_hold",
  release: "buttons.press_release",
  on: "buttons.press_on",
  off: "buttons.press_off",
  toggle: "buttons.press_toggle",
  brightness_stop: "buttons.press_release",
  // ZHA
  remote_button_short_press: "buttons.press_single",
  remote_button_double_press: "buttons.press_double",
  remote_button_triple_press: "buttons.press_triple",
  remote_button_long_press: "buttons.press_hold",
  remote_button_long_release: "buttons.press_release",
};

const plain = (raw: string): string => {
  const words = raw.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function oneLabel(press: string, all: string[]): string {
  const parts = press.split("|");
  const device = parts.length >= 3;
  const kind = device ? parts[1] : "";
  const raw = device ? parts.slice(2).join("|") : press;
  // A dimmer with an on and an off button (IKEA RODRET, TRADFRI) says "brightness_move_up" while "on" is held.
  const has = (subtype: string) => all.some((p) => p.split("|").slice(2).join("|") === subtype);
  if (raw === "brightness_move_up" && has("on")) return t("buttons.press_on_held");
  if (raw === "brightness_move_down" && has("off")) return t("buttons.press_off_held");
  // Integrations that name the way of pressing first and the button second (ZHA: remote_button_short_press, turn_on).
  if (device && kind !== "action") return t("buttons.press_of", { button: plain(raw), press: HOW[kind] ? t(HOW[kind]) : plain(kind) });
  if (HOW[raw]) return t(HOW[raw]);
  // Remotes with several buttons: "1_single", "left_hold".
  const several = /^(.+)_(single|double|triple|hold|long|release)$/.exec(raw);
  if (several) return t("buttons.press_of", { button: plain(several[1]), press: t(HOW[several[2]]) });
  return plain(raw);
}

/** The name of a press. `all` are the presses of the same button: two that would read the same show their raw name too. */
export function pressLabel(press: string, all: string[] = [press]): string {
  const label = oneLabel(press, all);
  const same = all.filter((p) => oneLabel(p, all) === label).length > 1;
  return same ? `${label} (${press.split("|").slice(-1)[0]})` : label;
}
