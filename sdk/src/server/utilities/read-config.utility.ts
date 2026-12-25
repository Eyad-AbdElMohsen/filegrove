import type {
  FilegroveClientOptions,
  ServerConfig,
} from '../types/client-options.type.js';

export function readConfig(options: FilegroveClientOptions): ServerConfig {
  const url = readAddress('FILEGROVE_URL', 'url', options.url);
  const apiKey = options.apiKey ?? process.env.FILEGROVE_API_KEY;

  if (!apiKey) {
    throw createMissingError('FILEGROVE_API_KEY', 'apiKey');
  }

  const hasPublicUrl = options.publicUrl ?? process.env.FILEGROVE_PUBLIC_URL;

  return {
    url,
    apiKey,
    publicUrl: hasPublicUrl
      ? readAddress('FILEGROVE_PUBLIC_URL', 'publicUrl', options.publicUrl)
      : url,
  };
}

function readAddress(variable: string, option: string, value?: string): string {
  const address = value ?? process.env[variable];

  if (!address) {
    throw createMissingError(variable, option);
  }

  if (!/^https?:\/\//.test(address) || !URL.canParse(address)) {
    throw new TypeError(
      `${variable} must be an address such as http://localhost:3000`,
    );
  }

  return address.replace(/\/+$/, '');
}

function createMissingError(variable: string, option: string): Error {
  return new Error(
    `${variable} is not set. Set it before your app starts, or pass ` +
      `new FilegroveClient({ ${option} }). Node.js does not read .env by ` +
      'itself: start it with --env-file=.env. Next.js reads .env.local',
  );
}
