import { Detail } from "@raycast/api";

export type AdvancedUriPluginRequirement =
  | "open-daily-note"
  | "append-daily-note"
  | "advanced-uri-only"
  | "advanced-uri-workspaces";

const advancedUriLink = "[Advanced URI](https://obsidian.md/plugins?id=obsidian-advanced-uri)";

const messages: Record<AdvancedUriPluginRequirement, string> = {
  "open-daily-note": `This command requires the ${advancedUriLink} community plugin, plus **either** the core **Daily notes** plugin **or** the **Periodic Notes** community plugin (with daily notes configured).`,
  "append-daily-note": `This command requires the ${advancedUriLink} community plugin and the core **Daily notes** plugin. The Periodic Notes plugin is not enough for appending via this URI.`,
  "advanced-uri-only": `This command requires the ${advancedUriLink} community plugin to be installed and enabled.`,
  "advanced-uri-workspaces": `This command requires the ${advancedUriLink} community plugin and the core **Workspaces** plugin to be enabled.`,
};

export default function AdvancedURIPluginNotInstalled({
  vaultName,
  requirement = "open-daily-note",
}: {
  vaultName?: string;
  requirement?: AdvancedUriPluginRequirement;
}) {
  const vaultText = vaultName ? `vault "${vaultName}"` : "any vault";
  const body = messages[requirement];
  const text = `# Required plugins not installed or enabled in ${vaultText}.\n${body}  \n  \nInstall community plugins from Obsidian’s Community plugins list.`;

  return <Detail navigationTitle="Missing plugins for this command" markdown={text} />;
}
