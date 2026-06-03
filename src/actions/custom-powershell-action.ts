import streamDeck, { action, type KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { runPowerShell } from "../lib/powershell";
import type { PowerBISettings } from "./types";

@action({ UUID: "de.reiner.powerbi-controller.command" })
export class CustomPowerShellAction extends SingletonAction<PowerBISettings> {
  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    const command = ev.payload.settings?.command?.trim();

    if (!command) {
      await ev.action.showAlert();
      await ev.action.setTitle("No cmd");
      return;
    }

    try {
      await ev.action.setTitle("Run\n...");
      await runPowerShell(command);
      await ev.action.showOk();
      await ev.action.setTitle("PS");
    } catch (error) {
      streamDeck.logger.error("Custom PowerShell command failed", error);
      await ev.action.showAlert();
      await ev.action.setTitle("Error");
    }
  }
}
