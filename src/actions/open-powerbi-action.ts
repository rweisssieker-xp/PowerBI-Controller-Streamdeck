import streamDeck, { action, type KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { runPowerShell } from "../lib/powershell";
import { openPowerBIScript } from "../lib/scripts";
import type { PowerBISettings } from "./types";

@action({ UUID: "de.reiner.powerbi-controller.open" })
export class OpenPowerBIAction extends SingletonAction<PowerBISettings> {
  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    const settings = ev.payload.settings ?? {};

    try {
      await ev.action.setTitle("Open\n...");
      await runPowerShell(openPowerBIScript(settings.pbixPath, settings.powerBiPath));
      await ev.action.showOk();
      await ev.action.setTitle("Open");
    } catch (error) {
      streamDeck.logger.error("Opening Power BI failed", error);
      await ev.action.showAlert();
      await ev.action.setTitle("Error");
    }
  }
}
