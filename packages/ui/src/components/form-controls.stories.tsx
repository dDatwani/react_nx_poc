import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./checkbox";
import { DatePicker } from "./date-picker";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "./field";
import { Input } from "./input";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Textarea } from "./textarea";

const meta = { title: "Design system/Form controls" } satisfies Meta;
export default meta;

export const TextFields: StoryObj = {
  render: () => (
    <div className="grid max-w-md gap-5">
      <Field data-invalid>
        <FieldLabel htmlFor="story-title">Title</FieldLabel>
        <Input
          id="story-title"
          aria-invalid
          aria-describedby="story-title-error"
        />
        <FieldError id="story-title-error">Enter a title.</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="story-notes">Notes</FieldLabel>
        <Textarea id="story-notes" placeholder="Optional details" />
      </Field>
    </div>
  ),
};

export const Choices: StoryObj = {
  render: () => (
    <div className="grid max-w-md gap-5">
      <Field orientation="horizontal">
        <Checkbox id="story-check" />
        <FieldLabel htmlFor="story-check">Confirm details</FieldLabel>
      </Field>
      <FieldSet>
        <FieldLegend id="story-contact">Contact method</FieldLegend>
        <RadioGroup defaultValue="email" aria-labelledby="story-contact">
          <Field orientation="horizontal">
            <RadioGroupItem id="story-email" value="email" />
            <FieldLabel htmlFor="story-email">Email</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem id="story-phone" value="phone" />
            <FieldLabel htmlFor="story-phone">Phone</FieldLabel>
          </Field>
        </RadioGroup>
      </FieldSet>
      <Field>
        <FieldLabel htmlFor="story-priority">Priority</FieldLabel>
        <Select>
          <SelectTrigger id="story-priority">
            <SelectValue placeholder="Choose a priority" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
};

function DateFieldExample() {
  const [value, setValue] = useState("");
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="story-due-date">Due date</FieldLabel>
      <DatePicker
        id="story-due-date"
        name="dueDate"
        value={value}
        onChange={setValue}
      />
    </Field>
  );
}

export const DateField: StoryObj = {
  render: () => <DateFieldExample />,
};
