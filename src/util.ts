import { glob } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { type GuildTextBasedChannel, PermissionFlagsBits } from 'discord.js';
import type { Application } from './application.ts';
import { env } from './env.ts';

export function fetchTags(client: Application, ids: string[]) {
  return Promise.all(ids.map(async id => (await client.users.fetch(id)).tag));
}

const extension = env.NODE_ENV === 'production' ? '.js' : '.ts';

export async function* loadDirectory<T>(relativePath: string) {
  const files = glob(join(import.meta.dirname, relativePath, `*${extension}`));

  for await (const file of files) {
    yield {
      name: basename(file, extension),
      data: (await import(`file://${file}`)) as T
    };
  }
}

export async function isSendable(channel: GuildTextBasedChannel) {
  if (channel.isThread()) {
    return channel.sendable;
  }

  const permissions = channel.permissionsFor(channel.client.user);

  if (!permissions || !channel.viewable) {
    return false;
  }

  if (permissions.has(PermissionFlagsBits.Administrator, false)) {
    return true;
  }

  const clientMember = await channel.guild.members.fetchMe();
  return permissions.has(PermissionFlagsBits.SendMessages, false) && !clientMember.isCommunicationDisabled();
}
