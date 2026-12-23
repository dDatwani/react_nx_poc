"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select.js";

const labels = {
  system: "System",
  light: "Light",
  dark: "Dark",
} as const;

export type ThemePreference = keyof typeof labels;

export type ThemeSwitcherProps = {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
  label?: string;
};

export function ThemeSwitcher({
  value,
  onChange,
  label = "Color theme",
}: ThemeSwitcherProps) {
  return (
    <Select
      value={value}
      onValueChange={(choice) => {
        if (choice === "system" || choice === "light" || choice === "dark") {
          onChange(choice);
        }
      }}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue>{labels[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {Object.entries(labels).map(([preference, name]) => (
          <SelectItem key={preference} value={preference}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
