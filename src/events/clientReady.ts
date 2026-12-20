import type { Application } from '../application.ts';
import { env } from '../env.ts';

export function run(client: Application<true>) {
  console.log('Ready!');

  if (env.NODE_ENV === 'production' && env.TOPGG_TOKEN) {
    setInterval(
      async () => {
        const response = await fetch(`https://top.gg/api/bots/${client.user.id}/stats`, {
          method: 'POST',
          headers: {
            Authorization: env.TOPGG_TOKEN,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ server_count: client.guilds.cache.size })
        });

        if (!response.ok) {
          console.warn(`Failed to update top.gg stats, status code ${response.status}`);
        }
      },
      30 * 60 * 1000
    );
  }
}
