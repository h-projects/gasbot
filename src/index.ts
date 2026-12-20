import process from 'node:process';
import { styleText } from 'node:util';
import { disableValidators } from '@discordjs/builders';
import metadata from '../package.json' with { type: 'json' };
import { Application } from './application.ts';
import { env } from './env.ts';

if (env.NODE_ENV === 'production') {
  console.log(styleText('red', `⊘ G.A.S Bot v${metadata.version}`));
  disableValidators();
} else {
  console.log(`${styleText('red', `⊘ G.A.S Bot v${metadata.version}`)} ${styleText('blue', '(dev)')}`);
}

const client = new Application();

await Promise.all([client.loadEvents(), client.loadCommands()]);
await client.login(env.DISCORD_TOKEN);

process.on('uncaughtException', console.error);
