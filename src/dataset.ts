import { DatasetGroup } from './types';

export const DATASET_GROUPS: DatasetGroup[] = [
  {
    name: 'short',
    description:
      'Short Rocket.Chat-style inline messages covering mentions, markdown-like emphasis, URLs, emoji tokens, and mixed inline text.',
    iterationCount: 10000,
    messages: [
      'hello @alice',
      'check https://open.rocket.chat',
      '*deploy* now',
      '_status_ update',
      'ship it :rocket:',
      '@bob see *this* now',
      'mix @sam :smile: https://docs.rocket.chat',
      'note _mobile_ fix for @qa',
    ],
  },
  {
    name: 'medium',
    description:
      'Medium-sized support and release messages with mixed inline structures similar to EmbeddedChat and Rocket.Chat issue reports.',
    iterationCount: 10000,
    messages: [
      'Hey @alice please review *this EmbeddedChat patch* before :rocket: rollout at https://github.com/RocketChat/EmbeddedChat/pulls/Shreyas2004wagh',
      'Reminder for @ops: _service window_ starts at 10am and details are in https://status.rocket.chat',
      'Team update: *API changes* are live, please validate _mobile layout_ and react with :white_check_mark:',
      'Can someone from @support verify https://open.rocket.chat/channel/opensource2026 and summarize it as *community-ready* text?',
    ],
  },
  {
    name: 'long',
    description:
      'Long Rocket.Chat-style updates stressing repeated inline parsing, multiple mentions, URLs, emoji tokens, and nested emphasis.',
    iterationCount: 10000,
    messages: [
      'Release summary for @platform: *Phase one complete* with dashboards at https://docs.rocket.chat and follow-up tasks in https://github.com/RocketChat/Rocket.Chat/issues. Please keep _incident notes_ updated and react with :rocket: once validation finishes. Also notify @release-managers if anything looks off.',
      'Embedded widget review: @frontend please check *responsive layout behavior*, _keyboard navigation_, message composer spacing, and toast visibility on narrow screens. Repro steps and assets live at https://github.com/RocketChat/EmbeddedChat and design notes are in https://developer.rocket.chat with final sign-off emoji :white_check_mark:.',
      'Parser benchmark candidate: compare *plain text throughput*, _format-heavy inputs_, mention scanning for @alice and @bob, emoji handling like :smile: and :rocket:, and long URLs such as https://github.com/RocketChat/Rocket.Chat/pull/39477. Document every observation before posting the update to @mentors.',
    ],
  },
  {
    name: 'malformed',
    description:
      'Malformed inline structures that should gracefully fall back to plain text instead of throwing.',
    iterationCount: 10000,
    messages: [
      '*unmatched deploy note',
      '_broken status update',
      ':rocket',
      'https://',
      '*bold _bad* nesting_',
      '@',
      'mix *broken https://open.rocket.chat and :emoji',
      'text with _broken and @user and https://docs',
    ],
  },
];

export const ALL_DATASET_MESSAGES = DATASET_GROUPS.flatMap((group) =>
  group.messages.map((message) => ({ group: group.name, message }))
);
