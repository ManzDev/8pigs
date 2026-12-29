import { updateChannelSeed, updateChannelUser } from '../ui/channels.js';

export function createTwitchActions(app, { persist, scheduleRender }) {
  function assignUser(channelId, username) {
    const { state, ui } = app;
    if (!state.twitch.enabled) return;
    const user = state.twitch.users.find((item) => item.username === username);
    const channel = state.channels.find((item) => item.id === channelId);
    if (!user || !channel) return;
    channel.seed = user.seed;
    channel.twitchUser = user.nick;
    updateChannelSeed(ui.channels, channel.id, channel.seed);
    updateChannelUser(ui.channels, channel.id, channel.twitchUser, true);
    persist();
    scheduleRender();
  }

  return { assignUser };
}
