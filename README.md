<a href="https://weond.com"><img align="right" src="https://weond.com/brand/badge/runs-on-weond-dark.svg" alt="Runs on Weond"></a>

<a href="https://weond.com/ui">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://weond.com/brand/logo/weond-logo-white.svg">
    <img alt="Weond" src="https://weond.com/brand/logo/weond-logo-black.svg" height="32">
  </picture>
</a>

# Weond UI

The design system of [Weond](https://weond.com): 94 React components for apps, analytics and AI agents, 30 color scales, 216 icons and the Weond logos. You set the corners, the motion and the icons, and all components follow.

[Documentation](https://weond.com/ui) · [Components](https://weond.com/ui/components) · [Colors](https://weond.com/ui/colors) · [Icons](https://weond.com/ui/assets) · [Terminal themes](https://weond.com/ui/terminal)

## Install

```bash
npm install @weond/ui
```

Weond UI needs React 19 and has no other dependencies. Load the stylesheet once, for example in the file that starts your app:

```tsx
import '@weond/ui/styles.css';
```

## Use

```tsx
import { PlusIcon } from '@weond/ui/assets';
import { Button, Field, Input } from '@weond/ui/components';

export default function AddDomain() {
  return (
    <form>
      <Field label="Domain" hint="A domain that you own.">
        <Input name="domain" placeholder="shop.example.com" />
      </Field>
      <Button type="submit" icon={<PlusIcon />}>Add domain</Button>
    </form>
  );
}
```

The package has three entry points and two stylesheets:

| Import | What it holds |
| --- | --- |
| `@weond/ui/components` | The React components |
| `@weond/ui/assets` | Icons and the Weond logos, as React components |
| `@weond/ui/colors` | The colors and the terminal themes, for use in JavaScript |
| `@weond/ui/styles.css` | The styles of the components, with all colors |
| `@weond/ui/colors.css` | The colors alone, as CSS variables |

## Your own look

Four settings change every component at once. Put them on the page, or on a part of it:

| Setting | Values |
| --- | --- |
| `--wui-radius` | The corners. `0px` is square and the default, `8px` is soft, `20px` is round |
| `data-motion="off"` | No animations. They are also off for people who ask their device for less motion |
| `data-icons="off"` | No icons next to a text. Buttons that have only an icon keep it |
| `data-theme` | `light` or `dark`. Without it, the components follow the device |

```html
<html style="--wui-radius: 8px" data-theme="dark" data-motion="off">
```

`ThemeSwitcher` sets `data-theme` for you and remembers the choice. Many components also have a `variant` that changes their look, such as `<Button variant="raised">`, `<Tabs variant="pills">` or `<Pagination variant="dots">`. You can try all of this at [weond.com/ui/components](https://weond.com/ui/components).

## Components

| | |
| --- | --- |
| Actions | Button, ButtonLink, IconButton, ButtonGroup, CopyButton, CommandPalette, ContextMenu, DropdownMenu, HoldButton, SlideToConfirm, Toggle |
| AI and agents | PromptInput, ChatMessage, Reasoning, ToolCall, ToolApproval, TaskList, AgentCard, CodeDiff, PromptSuggestions, Citations, VoiceVisualizer |
| Analytics | AreaChart, BarChart, DonutChart, BarList, FunnelChart, Heatmap, UptimeBar, Stat, NumberTicker, Progress, SparkBars, Sparkline |
| Forms | Field, Input, Textarea, Select, Checkbox, RadioGroup, Switch, Slider, Combobox, DatePicker, Calendar, FileUpload, NumberInput, OTPInput, PasswordInput, Rating, SearchInput, SegmentedControl, TagInput |
| Content | Accordion, AccordionItem, Avatar, AvatarGroup, Badge, Card, Carousel, CodeBlock, DescriptionList, FileTree, ImageComparison, Kbd, Snippet, SortableList, Table, Terminal, Timeline |
| Feedback | Alert, AlertDialog, Dialog, Drawer, EmptyState, HoverCard, Popover, Skeleton, Spinner, StatusIndicator, Stepper, Toaster, Tooltip |
| Navigation | Breadcrumbs, Dock, Pagination, Tabs, ThemeSwitcher |
| Motion | DotMatrix, DitherBackground, AnimatedIcon, AnimatedText, Marquee, TiltCard |

Two functions belong to them: `toast()` shows a message in the `Toaster`, and `confetti()` celebrates.

Every component has a page with live examples, their code and all of its properties. For AI assistants, [weond.com/ui/llms.txt](https://weond.com/ui/llms.txt) lists all of them as Markdown.

Form controls, dialogs and accordions are built on the elements of the browser, so they work with forms, screen readers and the keyboard. Components pass any property they do not know to their HTML element, `ref` included.

### Chat and agents

```tsx
import { ChatMessage, PromptInput, ToolCall } from '@weond/ui/components';

export function Chat({ onSend }: { onSend: (text: string) => void }) {
  return (
    <>
      <ChatMessage from="user">Why did the last build fail?</ChatMessage>
      <ChatMessage from="assistant">
        <ToolCall name="read_log" target="build 42" state="done" duration="0.2 s" />
        The build needs Node 22. Change the version in the settings.
      </ChatMessage>
      <PromptInput onSubmit={onSend} />
    </>
  );
}
```

These components only draw. They work with any model and any library, because you pass them plain text and states.

### Charts

```tsx
import { AreaChart } from '@weond/ui/components';

<AreaChart
  label="Visitors of the last three days"
  labels={['Mon', 'Tue', 'Wed']}
  series={[{ name: 'Visitors', values: [1240, 1680, 1510] }]}
/>
```

The charts are drawn as SVG without a chart library. The pointer, a finger and the arrow keys all show the values, and a screen reader hears them too.

### Server components

Components that need the browser are marked with `'use client'`. The others, such as `Badge`, `Table` and `Button`, also render in React Server Components.

## Colors

There are 30 scales with ten steps each: five grays, and the way around the color wheel from `pink` and `red` through `green` and `blue` to `magenta`, plus `brown` and `bronze`. A step has the same job in every scale:

| Steps | For |
| --- | --- |
| 1 to 3 | Backgrounds: resting, hover, pressed |
| 4 to 6 | Lines, from dividers to marks that have to be seen |
| 7 and 8 | Solid areas, and the same on hover |
| 9 and 10 | Quiet and normal text |

```css
.price {
  border-top: 1px solid var(--wui-line);
  color: var(--wui-purple-9);
}
```

```tsx
import { colors, palette } from '@weond/ui/colors';

colors.purple[9]; // 'var(--wui-purple-9)', follows the theme
palette.light.purple[7]; // '#4f46ff', for a canvas or an email
```

The tests check that quiet text on steps 1 to 3 reaches a contrast of 4.5:1, and normal text 7:1.

### Terminal themes

`TERMINAL_THEMES` holds four themes with 16 colors each, which the `Terminal` component uses as well. At [weond.com/ui/terminal](https://weond.com/ui/terminal) you can download them for Ghostty, Alacritty, Kitty, WezTerm, foot, iTerm2, Windows Terminal, VS Code and Warp.

## Icons

```tsx
import { CloudIcon } from '@weond/ui/assets';

<CloudIcon size={20} />
```

An icon is one line on a grid of 24, in the color of the text around it. It has no fill and no background. Give it an `aria-label` when it stands alone and says something.

## Fonts

Weond UI comes without a font and takes the one of your page. For code you can name another:

```css
:root {
  --wui-font-mono: 'JetBrains Mono', monospace;
}
```

## Browsers

Chrome and Edge 123, Firefox 125, Safari 17.5, and later versions. The limits come from `light-dark()` and the popover API.

## Development

```bash
git clone https://github.com/weondhq/weui.git
cd weui
npm install
npm test
```

`npm test` builds `dist` and checks it: every component has to render on a server, every class needs a rule in the stylesheet, corners have to follow `--wui-radius`, every property needs a description, and this README has to name every component. Those descriptions are the comments in the source. They end up in `dist/props.json`, which the documentation reads.

```text
src/components   One file per component, with its styles next to it
src/assets       Icons and logos
src/colors       The scales
```

Found a bug, or missing something? [Open an issue](https://github.com/weondhq/weui/issues).

## License

The code is under the [MIT license](LICENSE). The Weond name and logos are not part of it. The [brand guide](https://weond.com/brand) says how you may use them.
