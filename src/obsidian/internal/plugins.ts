import { getPreferenceValues } from "@raycast/api";
import fs from "fs";
import { Logger } from "../../api/logger/logger.service";
import { ObsidianVault } from "./vault";

const logger: Logger = new Logger("Plugins");

export interface VaultPluginCheckParams {
  vaults: ObsidianVault[];
  communityPlugins?: string[];
  corePlugins?: string[];
}

export function readCommunityPlugins(vaultPath: string): string[] | undefined {
  const { configFileName } = getPreferenceValues();
  const path = `${vaultPath}/${configFileName || ".obsidian"}/community-plugins.json`;
  if (!fs.existsSync(path)) return;
  const content = fs.readFileSync(path, "utf-8");
  try {
    const plugins: string[] = JSON.parse(content);
    return plugins;
  } catch (error) {
    logger.error(`Failed to parse community-plugins.json for vault ${vaultPath}: ${error}`);
    return undefined;
  }
}

/** Reads the core-plugins.json file and returns a record with plugin name keys. The values
 * are booleans, indicating whether the plugin is enabled or not.
 */
export function readCorePlugins(vaultPath: string): Record<string, boolean> | undefined {
  const { configFileName } = getPreferenceValues();
  const path = `${vaultPath}/${configFileName || ".obsidian"}/core-plugins.json`;
  if (!fs.existsSync(path)) return;
  const content = fs.readFileSync(path, "utf-8");
  try {
    const plugins: Record<string, boolean> = JSON.parse(content);
    return plugins;
  } catch (error) {
    logger.error(`Failed to parse core-plugins.json for vault ${vaultPath}: ${error}`);
    return undefined;
  }
}

export function vaultPluginCheck(params: VaultPluginCheckParams) {
  const vaultsWithoutPlugin: ObsidianVault[] = [];
  const vaultsWithPlugin = params.vaults.filter((vault: ObsidianVault) => {
    const toCheckCommunityPlugins = params.communityPlugins;
    const toCheckCorePlugins = params.corePlugins;

    if (toCheckCommunityPlugins) {
      const plugins = readCommunityPlugins(vault.path);
      if (!plugins || !toCheckCommunityPlugins.every((c) => plugins.includes(c))) {
        vaultsWithoutPlugin.push(vault);
        return false;
      }
    }

    if (toCheckCorePlugins) {
      const plugins = readCorePlugins(vault.path);
      if (!plugins || !toCheckCorePlugins.every((c) => c in plugins && plugins[c])) {
        vaultsWithoutPlugin.push(vault);
        return false;
      }
    }

    return true;
  });
  logger.info(`Vaults with requested plugins: ${vaultsWithPlugin.map((v) => v.name).join(", ")}`);
  return [vaultsWithPlugin, vaultsWithoutPlugin];
}

export type DailyNoteLaunchStrategy = "core-adv-uri" | "periodic-command";

const ADVANCED_URI_PLUGIN_ID = "obsidian-advanced-uri";
const PERIODIC_NOTES_PLUGIN_ID = "periodic-notes";
const CORE_DAILY_NOTES_ID = "daily-notes";

export function isAdvancedUriEnabled(vaultPath: string): boolean {
  const plugins = readCommunityPlugins(vaultPath);
  return Boolean(plugins?.includes(ADVANCED_URI_PLUGIN_ID));
}

export function isPeriodicNotesEnabled(vaultPath: string): boolean {
  const plugins = readCommunityPlugins(vaultPath);
  return Boolean(plugins?.includes(PERIODIC_NOTES_PLUGIN_ID));
}

export function isCoreDailyNotesEnabled(vaultPath: string): boolean {
  const core = readCorePlugins(vaultPath);
  return Boolean(core && core[CORE_DAILY_NOTES_ID]);
}

export function vaultSupportsRaycastDailyNote(vaultPath: string): boolean {
  const community = readCommunityPlugins(vaultPath);
  const hasAdvancedUri = Boolean(community?.includes(ADVANCED_URI_PLUGIN_ID));
  const hasPeriodicNotes = Boolean(community?.includes(PERIODIC_NOTES_PLUGIN_ID));
  return hasAdvancedUri && (isCoreDailyNotesEnabled(vaultPath) || hasPeriodicNotes);
}

export function getDailyNoteLaunchStrategy(vaultPath: string): DailyNoteLaunchStrategy {
  if (isCoreDailyNotesEnabled(vaultPath)) return "core-adv-uri";
  return "periodic-command";
}

export function vaultPluginCheckDailyNote(vaults: ObsidianVault[]): [ObsidianVault[], ObsidianVault[]] {
  const vaultsWithout: ObsidianVault[] = [];
  const vaultsWith: ObsidianVault[] = [];
  for (const vault of vaults) {
    if (vaultSupportsRaycastDailyNote(vault.path)) vaultsWith.push(vault);
    else vaultsWithout.push(vault);
  }
  logger.info(`Vaults with daily note integration: ${vaultsWith.map((v) => v.name).join(", ")}`);
  return [vaultsWith, vaultsWithout];
}
