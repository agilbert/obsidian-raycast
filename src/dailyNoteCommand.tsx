import { Action, ActionPanel, closeMainWindow, getPreferenceValues, List, open, popToRoot } from "@raycast/api";

import { NoVaultFoundMessage } from "./components/Notifications/NoVaultFoundMessage";
import AdvancedURIPluginNotInstalled from "./components/Notifications/AdvancedURIPluginNotInstalled";
import { useDailyNoteVaultPluginCheck, useObsidianVaults } from "./utils/hooks";
import { DailyNotePreferences } from "./utils/preferences";
import { Obsidian, ObsidianTargetType, Vault } from "@/obsidian";

export default function Command() {
  const { vaults, ready } = useObsidianVaults();
  const { vaultName } = getPreferenceValues<DailyNotePreferences>();
  const preselectedVault = vaults.find((vault) => vault.name === vaultName);

  const { vaultsWithPlugin } = useDailyNoteVaultPluginCheck(vaults);

  if (!ready) {
    return <List isLoading={true}></List>;
  } else if (vaults.length === 0) {
    return <NoVaultFoundMessage />;
  }

  if (vaultsWithPlugin.length == 0) {
    return <AdvancedURIPluginNotInstalled />;
  }

  if (preselectedVault || vaultsWithPlugin.length == 1) {
    const vaultToUse = preselectedVault || vaultsWithPlugin[0];
    const target = Obsidian.getTarget({
      type: ObsidianTargetType.DailyNote,
      vault: vaultToUse,
      launchStrategy: Vault.getDailyNoteLaunchStrategy(vaultToUse.path),
    });
    open(target);
    popToRoot();
    closeMainWindow();
  }

  return (
    <List isLoading={vaultsWithPlugin === undefined}>
      {vaultsWithPlugin?.map((vault) => (
        <List.Item
          title={vault.name}
          key={vault.key}
          actions={
            <ActionPanel>
              <Action.Open
                title="Daily Note"
                target={Obsidian.getTarget({
                  type: ObsidianTargetType.DailyNote,
                  vault: vault,
                  launchStrategy: Vault.getDailyNoteLaunchStrategy(vault.path),
                })}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
