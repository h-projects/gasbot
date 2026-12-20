import { ApplicationIntegrationType, type Interaction, MessageFlags } from 'discord.js';
import type { Application } from '../application.ts';
import { isChatInputCommand, isContextMenuCommand } from '../types.ts';

export function run(client: Application, interaction: Interaction) {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (!command || !isChatInputCommand(command)) {
      return console.warn(`Unknown chat input command: ${interaction.commandName}`);
    }

    if (
      interaction.inRawGuild() &&
      command.chatInputCommandData.integration_types?.includes(ApplicationIntegrationType.UserInstall) === false
    ) {
      return interaction.reply({
        content: "The bot wasn't invited properly, please invite it with the correct scopes",
        flags: MessageFlags.Ephemeral
      });
    }

    if (command.appPermissions && !interaction.appPermissions.has(command.appPermissions)) {
      return interaction.reply({
        content: `I need the \`${command.appPermissions}\` permission to use this command`,
        flags: MessageFlags.Ephemeral
      });
    }

    const run = command.onChatInputCommand ?? command.onCommand ?? command.onInteraction;
    return run?.(client, interaction);
  }

  if (interaction.isContextMenuCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (!command || !isContextMenuCommand(command)) {
      return console.warn(`Unknown context menu command: ${interaction.commandName}`);
    }

    if (
      interaction.inRawGuild() &&
      command.contextMenuCommandData.integration_types?.includes(ApplicationIntegrationType.UserInstall) === false
    ) {
      return interaction.reply({
        content: "The bot wasn't invited properly, please invite it with the correct scopes",
        flags: MessageFlags.Ephemeral
      });
    }

    if (!client.developers.includes(interaction.user.id) && command.dev) {
      return;
    }

    if (command.appPermissions && !interaction.appPermissions.has(command.appPermissions)) {
      return interaction.reply({
        content: `I need the \`${command.appPermissions}\` permission to use this command`,
        flags: MessageFlags.Ephemeral
      });
    }

    const run = command.onContextMenuCommand ?? command.onCommand ?? command.onInteraction;
    return run?.(client, interaction);
  }

  if (interaction.isMessageComponent()) {
    const [name, value, author] = interaction.customId.split(':');
    const component = client.components.get(name);

    if (!component) {
      return console.warn(`Unknown component: ${name}`);
    }

    if (author !== interaction.user.id) {
      return interaction.reply({
        content: 'Only the user who created this component can use it',
        flags: MessageFlags.Ephemeral
      });
    }

    if (component.appPermissions && !interaction.appPermissions.has(component.appPermissions)) {
      return interaction.reply({
        content: `I need the \`${component.appPermissions}\` permission to use this command`,
        flags: MessageFlags.Ephemeral
      });
    }

    const run = component.onComponent ?? component.onInteraction;
    return run?.(client, interaction, value);
  }
}
