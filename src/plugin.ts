import streamDeck from "@elgato/streamdeck";

import { CustomPowerShellAction } from "./actions/custom-powershell-action";
import { OpenPowerBIAction } from "./actions/open-powerbi-action";
import {
  CopyPowerBIAction,
  DuplicateVisualPowerBIAction,
  FocusPowerBIAction,
  PastePowerBIAction,
  RedoPowerBIAction,
  RefreshPowerBIAction,
  SavePowerBIAction,
  UndoPowerBIAction
} from "./actions/powerbi-hotkey-action";
import {
  DaxSnippetAction,
  GuidedRitualAction,
  PanicBackupAction,
  PowerBIStatusAction,
  QaChecklistAction,
  ReportDeliveryAction,
  SessionSetupAction,
  TeamProfileCommandAction
} from "./actions/usp-actions";

streamDeck.settings.useExperimentalMessageIdentifiers = true;

streamDeck.actions.registerAction(new RefreshPowerBIAction());
streamDeck.actions.registerAction(new SavePowerBIAction());
streamDeck.actions.registerAction(new FocusPowerBIAction());
streamDeck.actions.registerAction(new UndoPowerBIAction());
streamDeck.actions.registerAction(new RedoPowerBIAction());
streamDeck.actions.registerAction(new CopyPowerBIAction());
streamDeck.actions.registerAction(new PastePowerBIAction());
streamDeck.actions.registerAction(new DuplicateVisualPowerBIAction());
streamDeck.actions.registerAction(new PowerBIStatusAction());
streamDeck.actions.registerAction(new SessionSetupAction());
streamDeck.actions.registerAction(new ReportDeliveryAction());
streamDeck.actions.registerAction(new DaxSnippetAction());
streamDeck.actions.registerAction(new QaChecklistAction());
streamDeck.actions.registerAction(new GuidedRitualAction());
streamDeck.actions.registerAction(new PanicBackupAction());
streamDeck.actions.registerAction(new TeamProfileCommandAction());
streamDeck.actions.registerAction(new OpenPowerBIAction());
streamDeck.actions.registerAction(new CustomPowerShellAction());

streamDeck.connect();
