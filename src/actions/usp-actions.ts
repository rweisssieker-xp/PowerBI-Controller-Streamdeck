import streamDeck, {
  action,
  type KeyDownEvent,
  type WillAppearEvent,
  SingletonAction
} from "@elgato/streamdeck";

import { runPowerShell } from "../lib/powershell";
import {
  backupPbixScript,
  daxSnippetScript,
  guidedRitualScript,
  powerBIStatusScript,
  qaChecklistScript,
  reportDeliveryScript,
  sessionSetupScript,
  teamProfileCommandScript
} from "../lib/scripts";
import type { PowerBISettings } from "./types";

abstract class PowerBIScriptAction extends SingletonAction<PowerBISettings> {
  constructor(private readonly statusTitle: string) {
    super();
  }

  protected abstract buildScript(settings: PowerBISettings): string;

  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    try {
      await ev.action.setTitle(`${this.statusTitle}\n...`);
      await runPowerShell(this.buildScript(ev.payload.settings ?? {}));
      await ev.action.showOk();
      await ev.action.setTitle(this.statusTitle);
    } catch (error) {
      streamDeck.logger.error(`${this.statusTitle} failed`, error);
      await ev.action.showAlert();
      await ev.action.setTitle("Error");
    }
  }
}

@action({ UUID: "de.reiner.powerbi-controller.session" })
export class SessionSetupAction extends PowerBIScriptAction {
  constructor() {
    super("Session");
  }

  protected buildScript(settings: PowerBISettings): string {
    return sessionSetupScript(settings);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.delivery" })
export class ReportDeliveryAction extends PowerBIScriptAction {
  constructor() {
    super("Deliver");
  }

  protected buildScript(settings: PowerBISettings): string {
    return reportDeliveryScript(settings);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.dax-snippet" })
export class DaxSnippetAction extends PowerBIScriptAction {
  constructor() {
    super("DAX");
  }

  protected buildScript(settings: PowerBISettings): string {
    return daxSnippetScript(settings.windowTitle || "Power BI", settings.snippet);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.qa-check" })
export class QaChecklistAction extends PowerBIScriptAction {
  constructor() {
    super("QA");
  }

  protected buildScript(settings: PowerBISettings): string {
    return qaChecklistScript(settings);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.panic-backup" })
export class PanicBackupAction extends PowerBIScriptAction {
  constructor() {
    super("Backup");
  }

  protected buildScript(settings: PowerBISettings): string {
    return backupPbixScript(settings.pbixPath, settings.deliveryFolder);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.team-command" })
export class TeamProfileCommandAction extends PowerBIScriptAction {
  constructor() {
    super("Team");
  }

  protected buildScript(settings: PowerBISettings): string {
    return teamProfileCommandScript(settings.profileConfigPath, settings.profileName, settings.commandName);
  }
}

@action({ UUID: "de.reiner.powerbi-controller.ritual" })
export class GuidedRitualAction extends SingletonAction<PowerBISettings> {
  private readonly labels = ["Refresh", "Save", "Backup", "QA"];

  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    const settings = ev.payload.settings ?? {};
    const currentStep = typeof settings.step === "number" ? settings.step : 0;
    const label = this.labels[currentStep] ?? "Ritual";

    try {
      await ev.action.setTitle(`${label}\n...`);
      await runPowerShell(guidedRitualScript(currentStep, settings));
      const nextStep = (currentStep + 1) % this.labels.length;
      await ev.action.setSettings({ ...settings, step: nextStep });
      await ev.action.showOk();
      await ev.action.setTitle(this.labels[nextStep]);
    } catch (error) {
      streamDeck.logger.error("Guided ritual failed", error);
      await ev.action.showAlert();
      await ev.action.setTitle("Error");
    }
  }

  override async onWillAppear(ev: WillAppearEvent<PowerBISettings>): Promise<void> {
    const step = typeof ev.payload.settings?.step === "number" ? ev.payload.settings.step : 0;
    await ev.action.setTitle(this.labels[step] ?? "Ritual");
  }
}

@action({ UUID: "de.reiner.powerbi-controller.status" })
export class PowerBIStatusAction extends SingletonAction<PowerBISettings> {
  override async onKeyDown(ev: KeyDownEvent<PowerBISettings>): Promise<void> {
    await this.updateStatus(ev.action, ev.payload.settings ?? {});
  }

  override async onWillAppear(ev: WillAppearEvent<PowerBISettings>): Promise<void> {
    await this.updateStatus(ev.action, ev.payload.settings ?? {});
  }

  private async updateStatus(actionInstance: TitleTarget, settings: PowerBISettings): Promise<void> {
    try {
      const output = await runPowerShell(powerBIStatusScript(settings.windowTitle || "Power BI"));
      const title = output.includes("RUNNING") ? "PBI\nON" : "PBI\nOFF";
      await actionInstance.setTitle(title);
    } catch (error) {
      streamDeck.logger.error("Power BI status failed", error);
      await actionInstance.setTitle("Status\nError");
    }
  }
}

type TitleTarget = {
  setTitle(title: string): Promise<void>;
};
