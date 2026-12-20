import { styleText } from 'node:util';
import {
  ActivityType,
  type APIUser,
  Client,
  Colors,
  CompressionMethod,
  GatewayIntentBits,
  Partials,
  PresenceUpdateStatus,
  type RESTPostAPIApplicationCommandsJSONBody,
  Routes
} from 'discord.js';
import { Detector } from './detector.ts';
import {
  type Command,
  type Component,
  type Event,
  isChatInputCommand,
  isComponent,
  isContextMenuCommand
} from './types.ts';
import { loadDirectory } from './util.ts';

interface DevDeployOptions {
  type: 'dev' | 'all';
  guildId: string;
  delete?: boolean;
}

interface GlobalDeployOptions {
  type: 'global';
  delete?: boolean;
}

export type DeployOptions = DevDeployOptions | GlobalDeployOptions;

export class Application<Ready extends boolean = boolean> extends Client<Ready> {
  detector = new Detector(this);

  commands = new Map<string, Command>();
  components = new Map<string, Component>();

  color = Colors.Red;
  developers = ['478823932913516544', '682617926909427743', '348591272476540928'];
  specialThanksUsers = [
    '429935667737264139',
    '444550944110149633',
    '528229753258246145',
    '299921398992994304',
    '692037827940057129',
    '603635602809946113'
  ];

  constructor() {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent
      ],
      partials: [Partials.GuildMember, Partials.Message, Partials.Reaction, Partials.User],
      allowedMentions: { parse: ['users'] },
      presence: {
        activities: [{ name: 'Removinq G!', type: ActivityType.Custom }],
        status: PresenceUpdateStatus.DoNotDisturb
      },
      ws: {
        compression: CompressionMethod.ZstdNative
      }
    });
  }

  async deployCommands(options: DeployOptions) {
    const perf = performance.now();
    console.log(`${options.delete ? 'Deleting' : 'Deploying'} ${options.type} commands...`);

    const globalCommands: RESTPostAPIApplicationCommandsJSONBody[] = [];
    const guildCommands: RESTPostAPIApplicationCommandsJSONBody[] = [];
    if (!options.delete) {
      // we filter through the commands to deduplicate entries
      for (const [_key, command] of this.commands.entries().filter(e => e[0] === e[0].toLowerCase())) {
        if (command.dev) {
          if (options.type === 'global') {
            continue;
          }
          if (isChatInputCommand(command)) {
            guildCommands.push(command.chatInputCommandData);
          }
          if (isContextMenuCommand(command)) {
            guildCommands.push(command.contextMenuCommandData);
          }
          continue;
        }

        if (options.type === 'dev') {
          continue;
        }
        if (isChatInputCommand(command)) {
          globalCommands.push(command.chatInputCommandData);
        }
        if (isContextMenuCommand(command)) {
          globalCommands.push(command.contextMenuCommandData);
        }
      }
    }

    const { id } = this.user ?? ((await this.rest.get(Routes.user())) as APIUser);
    const promises: Promise<unknown>[] = [];
    if (options.type !== 'dev') {
      promises.push(this.rest.put(Routes.applicationCommands(id), { body: globalCommands }));
    }
    if (options.type !== 'global') {
      promises.push(this.rest.put(Routes.applicationGuildCommands(id, options.guildId), { body: guildCommands }));
    }
    await Promise.all(promises);

    console.log(
      `${options.delete ? 'Deleted' : 'Deployed'} commands ${styleText('dim', `(${Math.floor(performance.now() - perf)}ms)`)}`
    );
  }

  async loadEvents() {
    const perf = performance.now();
    const events = loadDirectory<Event>('./events');
    for await (const event of events) {
      this.on(event.name, (...args: unknown[]) => event.data.run(this, ...args));
    }
    console.log(`Loaded events ${styleText('dim', `(${Math.floor(performance.now() - perf)}ms)`)}`);
  }

  async loadCommands() {
    const perf = performance.now();
    const commands = loadDirectory<Command>('./commands');
    for await (const command of commands) {
      if (isChatInputCommand(command.data)) {
        this.commands.set(command.data.chatInputCommandData.name, command.data);
      }
      if (isContextMenuCommand(command.data)) {
        this.commands.set(command.data.contextMenuCommandData.name, command.data);
      }
      if (isComponent(command.data)) {
        this.components.set(command.name, command.data);
      }
    }
    console.log(`Loaded commands ${styleText('dim', `(${Math.floor(performance.now() - perf)}ms)`)}`);
  }
}
