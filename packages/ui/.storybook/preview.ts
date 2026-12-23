import { createElement, useLayoutEffect, type PropsWithChildren } from "react";
import type { Preview } from "@storybook/react-vite";
import "../src/styles/globals.css";

function ThemePreview({
  children,
  mode,
}: PropsWithChildren<{ mode: "light" | "dark" }>) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  return children;
}

const preview: Preview = {
  tags: ["autodocs"],
  parameters: { controls: { expanded: true } },
  globalTypes: {
    colorTheme: {
      description: "Color theme for the preview",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { colorTheme: "light" },
  decorators: [
    (Story, context) =>
      createElement(
        ThemePreview,
        { mode: context.globals.colorTheme === "dark" ? "dark" : "light" },
        createElement(Story),
      ),
  ],
};

export default preview;
