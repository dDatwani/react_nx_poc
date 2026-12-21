import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";

const meta = {
  title: "Design system/Button",
  component: Button,
  args: { children: "View product" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Outline: Story = {
  args: { variant: "outline", children: "Save" },
};
export const Disabled: Story = { args: { disabled: true } };
