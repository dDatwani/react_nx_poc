"use client";

import { useState, type ComponentProps } from "react";
import { CalendarDaysIcon } from "lucide-react";
import { Button } from "./button.js";
import { Calendar } from "./calendar.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog.js";

export type DatePickerProps = Omit<
  ComponentProps<"button">,
  "children" | "defaultValue" | "onBlur" | "onChange" | "type" | "value"
> & {
  /** A calendar date in YYYY-MM-DD format, or an empty string. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  calendarOptions?: Pick<
    ComponentProps<typeof Calendar>,
    "defaultMonth" | "disabled" | "endMonth" | "locale" | "startMonth"
  >;
};

function dateValue(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function selectedDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(value + "T12:00:00");
  // Match the input to exclude dates the Date constructor silently rolls over.
  return Number.isFinite(date.getTime()) && dateValue(date) === value
    ? date
    : undefined;
}

export function DatePicker({
  name,
  value,
  onChange,
  onBlur,
  placeholder = "Select a date",
  calendarOptions,
  disabled,
  className,
  ...triggerProps
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = selectedDate(value);

  function updateDate(date?: Date) {
    onChange(date ? dateValue(date) : "");
    setOpen(false);
  }

  return (
    <>
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            {...triggerProps}
            className={className}
            variant="outline"
            type="button"
            disabled={disabled}
            onBlur={() => {
              if (!open) onBlur?.();
            }}
          >
            <CalendarDaysIcon />
            {selected ? value : placeholder}
          </Button>
        </DialogTrigger>
        <DialogContent
          className="w-fit sm:max-w-sm"
          onCloseAutoFocus={() => onBlur?.()}
        >
          <DialogHeader>
            <DialogTitle>Choose a date</DialogTitle>
            <DialogDescription>
              Select a day from the calendar.
            </DialogDescription>
          </DialogHeader>
          <Calendar
            {...calendarOptions}
            defaultMonth={selected ?? calendarOptions?.defaultMonth}
            mode="single"
            selected={selected}
            onSelect={updateDate}
            autoFocus
          />
          <Button
            type="button"
            variant="ghost"
            onClick={() => updateDate()}
            disabled={!value}
          >
            Clear date
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
