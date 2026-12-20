import { ChatInputCommandBuilder } from '@discordjs/builders';
import {
  ApplicationIntegrationType,
  type ChatInputCommandInteraction,
  ComponentType,
  InteractionContextType,
  MessageFlags
} from 'discord.js';
import type { Application } from '../application.ts';
import { env } from '../env.ts';
import { fetchTags } from '../util.ts';

export async function onChatInputCommand(client: Application, interaction: ChatInputCommandInteraction) {
  const developers = await fetchTags(client, client.developers);
  const specialThanksUsers = await fetchTags(client, client.specialThanksUsers);

  return interaction.reply({
    flags: MessageFlags.IsComponentsV2,
    components: [
      {
        type: ComponentType.Container,
        accentColor: client.color,
        components: [
          {
            type: ComponentType.TextDisplay,
            content: '# Credits'
          },
          {
            type: ComponentType.Separator
          },
          {
            type: ComponentType.TextDisplay,
            content: `### ${env.EMOJI_BOT_DEV} Developers\n${developers.join(', ')}`
          },
          {
            type: ComponentType.Separator
          },
          {
            type: ComponentType.TextDisplay,
            content: `### ⭐ Special Thanks\n${specialThanksUsers.join(', ')}`
          }
        ]
      }
    ]
  });
}

export const chatInputCommandData = new ChatInputCommandBuilder()
  .setName('credits')
  .setDescription('People who helped in the development')
  .setContexts([InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel])
  .setIntegrationTypes([ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall])
  .toJSON();
