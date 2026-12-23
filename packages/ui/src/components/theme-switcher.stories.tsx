import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeSwitcher, type ThemePreference } from "./theme-switcher";

const meta = {
  title: "Design system/Theme switcher",
  component: ThemeSwitcher,
  tags: ["autodocs"],
} satisfies Meta<typeof ThemeSwitcher>;

export default meta;

function ControlledThemeSwitcher() {
  const [value, setValue] = useState<ThemePreference>("system");
  return <ThemeSwitcher value={value} onChange={setValue} />;
}

export const Controlled: StoryObj = {
  render: () => <ControlledThemeSwitcher />,
};
