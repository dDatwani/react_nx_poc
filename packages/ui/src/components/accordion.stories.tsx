import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion";

const meta = {
  title: "UI/Accordion",
  component: Accordion,
  tags: ["autodocs"],
} satisfies Meta<typeof Accordion>;

export default meta;

export const SingleItem: StoryObj = {
  render: () => (
    <Accordion type="single" collapsible>
      <AccordionItem value="delivery">
        <AccordionTrigger>When will the order arrive?</AccordionTrigger>
        <AccordionContent>
          Delivery typically takes three business days.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
