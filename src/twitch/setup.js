import { createTwitchController } from './controller.js';
import { createTwitchActions } from './actions.js';
import { bindTwitchPanel, updateTwitchPanel } from '../ui/twitchPanel.js';
import { syncChannelTwitch } from '../ui/channels.js';

export function setupTwitch(app, ui, actions) {
  const controller = createTwitchController(app, {
    onChange: (view) => {
      updateTwitchPanel(ui.twitch, view);
      syncChannelTwitch(ui.channels, app.state);
    },
    persist: actions.persist,
  });
  const twitchActions = createTwitchActions(app, {
    persist: actions.persist,
    scheduleRender: actions.scheduleRender,
  });
  app.twitch = controller;
  bindTwitchPanel(ui.twitch, {
    onToggle: (enabled) => (enabled ? controller.enable() : controller.disable()),
    onRecordToggle: controller.toggleRecording,
    onClear: controller.clearUsers,
    onChannelChange: controller.setChannel,
  });
  updateTwitchPanel(ui.twitch, controller.view());
  if (app.state.twitch.enabled) controller.resume();
  return twitchActions;
}
