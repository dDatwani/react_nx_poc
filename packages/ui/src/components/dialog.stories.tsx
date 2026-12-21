import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const meta = {
  title: "Design system/Dialog",
  component: DialogContent,
  parameters: {
    docs: {
      description: {
        component:
          "A modal with Escape dismissal and keyboard focus restoration.",
      },
    },
  },
} satisfies Meta<typeof DialogContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ProductDetails: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button">View Desk lamp</Button>
      </DialogTrigger>
      <DialogContent {...args} showCloseButton={false}>
        <DialogTitle>Desk lamp</DialogTitle>
        <DialogDescription>
          An adjustable task light for a small workspace.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", {
      name: "View Desk lamp",
    });
    const documentBody = within(canvasElement.ownerDocument.body);

    await userEvent.click(trigger);
    const dialog = await documentBody.findByRole("dialog", {
      name: "Desk lamp",
    });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
