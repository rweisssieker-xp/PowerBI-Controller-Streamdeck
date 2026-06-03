import streamDeck, { action, type KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { runPowerShell } from "../lib/powershell";
import { focusWindowAndSendKeysScript } from "../lib/scripts";
import type { PowerBISettings } from "./types";

abstract class PowerBIHotkeyAction extends SingletonAction<PowerBISettings> {
  constructor(
    private readonly defaultHotkey: string | string[],
    private readonly statusTitle: string
  ) {
    super();
  }

  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    const settings = ev.payload.settings ?? {};
    const hotkey = settings.hotkey || this.defaultHotkey;
    const windowTitle = settings.windowTitle || "Power BI";

    try {
      await ev.action.setTitle(`${this.statusTitle}\n...`);
      await runPowerShell(focusWindowAndSendKeysScript(windowTitle, hotkey));
      await ev.action.showOk();
      await ev.action.setTitle(this.statusTitle);
    } catch (error) {
      streamDeck.logger.error(`Power BI hotkey failed for ${this.statusTitle}`, error);
      await ev.action.showAlert();
      await ev.action.setTitle("Error");
    }
  }
}

@action({ UUID: "de.reiner.powerbi-controller.refresh" })
export class RefreshPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^r", "Refresh");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.save" })
export class SavePowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^s", "Save");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.focus" })
export class FocusPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("", "Focus");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.undo" })
export class UndoPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^z", "Undo");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.redo" })
export class RedoPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^y", "Redo");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.copy" })
export class CopyPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^c", "Copy");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.paste" })
export class PastePowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super("^v", "Paste");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.duplicate" })
export class DuplicateVisualPowerBIAction extends PowerBIHotkeyAction {
  constructor() {
    super(["^c", "^v"], "Duplicate");
  }
}
