import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";

const meta = {
  title: "Design system/Card",
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CatalogItem: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle>Cable tray</CardTitle>
        <CardDescription>Accessories</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-3">
        <p>$24.00</p>
        <Badge variant="outline">Out of stock</Badge>
      </CardContent>
    </Card>
  ),
};
