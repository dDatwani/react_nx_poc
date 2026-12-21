import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge";

const meta = {
  title: "Design system/Badge",
  component: Badge,
  args: { children: "In stock", variant: "secondary" },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InStock: Story = {};
export const OutOfStock: Story = {
  args: { children: "Out of stock", variant: "outline" },
};
