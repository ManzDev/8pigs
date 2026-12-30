import { DEFAULT_CHANNEL, normalizeChannel } from './channel.js';

const MTMI_URL = 'https://unpkg.com/mtmi@0.0.20/dist/index.js';

export function createTwitchConnection({ onMessage, onStatus, getChannel } = {}) {
  let client = null;
  let loading = null;
  let wanted = false;
  let started = false;
  let bound = false;

  const currentChannel = () => normalizeChannel(getChannel?.() ?? DEFAULT_CHANNEL);

  async function loadClient() {
    if (loading) return loading;
    loading = import(MTMI_URL).then((module) => {
      client = module.client;
      if (!bound) {
        bound = true;
        const handleEvent = (data) => {
          if (!wanted) return;
          if (data?.type === 'roomstate') {
            onStatus?.('connected');
            return;
          }
          onStatus?.('connected');
          onMessage?.(data);
        };
        client.on('roomstate', handleEvent);
        client.on('message', handleEvent);
        client.on('action', handleEvent);
      }
      return client;
    }).catch((error) => {
      loading = null;
      throw error;
    });
    return loading;
  }

  async function connect() {
    wanted = true;
    onStatus?.('connecting');
    const instance = await loadClient();
    if (!wanted || started) return;
    started = true;
    instance.connect({ channels: [currentChannel()], secure: true, debug: false });
  }

  function disconnect() {
    wanted = false;
    started = false;
    onStatus?.('disconnected');
    if (!client) return;
    client.options = undefined;
    client.close();
  }

  return { connect, disconnect };
}
