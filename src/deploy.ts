import { styleText } from 'node:util';
import metadata from '../package.json' with { type: 'json' };
import { Application } from './application.ts';
import { env } from './env.ts';

console.log(styleText('magenta', `⊘ G.A.S Bot v${metadata.version} command deployment`));

const client = new Application();
await client.loadCommands();

client.rest.setToken(env.DISCORD_TOKEN);
await client.deployCommands({
  type: 'all',
  guildId: env.TEST_GUILD
});
