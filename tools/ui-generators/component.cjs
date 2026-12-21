const { createRequire } = require("node:module");
const path = require("node:path");

function generateComponent(tree, { name, existing }) {
  const words = name
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1));
  const component = words.join("");
  const title = words.join(" ");

  const ui = "packages/ui";
  const manifestPath = ui + "/package.json";
  const indexPath = ui + "/src/index.ts";
  const componentPath = ui + "/src/components/" + name + ".tsx";
  const storyPath = ui + "/src/components/" + name + ".stories.tsx";
  const subpath = "./components/" + name;
  const manifest = JSON.parse(tree.read(manifestPath, "utf8"));
  const index = tree.read(indexPath, "utf8");

  if (
    Object.hasOwn(manifest.exports, subpath) ||
    index.includes(`"${subpath}.js"`)
  ) {
    throw new Error("The UI package already exports " + name + ".");
  }
  if (existing && !tree.isFile(componentPath)) {
    throw new Error("Create " + componentPath + " before registering it.");
  }
  if (!existing && (tree.exists(componentPath) || tree.exists(storyPath))) {
    throw new Error(
      "A component or story already uses " +
        name +
        ". Use --existing to register a component.",
    );
  }

  checkPublicNames(
    tree.root,
    manifestPath,
    indexPath,
    existing ? componentPath : null,
    component,
  );
  if (!existing) {
    writeComponent(tree, componentPath, storyPath, { component, title, name });
  }

  tree.write(indexPath, index.trimEnd() + `\nexport * from "${subpath}.js";\n`);
  manifest.exports[subpath] = {
    import: {
      types: `./dist/esm/components/${name}.d.ts`,
      default: `./dist/esm/components/${name}.js`,
    },
    require: {
      types: `./dist/cjs/components/${name}.d.ts`,
      default: `./dist/cjs/components/${name}.js`,
    },
  };
  tree.write(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}

function checkPublicNames(
  root,
  manifestPath,
  indexPath,
  existingPath,
  component,
) {
  const uiRequire = createRequire(path.join(root, manifestPath));
  const ts = uiRequire("typescript");
  const entry = path.join(root, indexPath);
  const source = existingPath && path.join(root, existingPath);
  const program = ts.createProgram(source ? [entry, source] : [entry], {
    module: ts.ModuleKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    types: [],
    noLib: true,
  });
  const checker = program.getTypeChecker();
  const exportNames = (file) => {
    const symbol = checker.getSymbolAtLocation(program.getSourceFile(file));
    return symbol
      ? checker.getExportsOfModule(symbol).map(({ name }) => name)
      : [];
  };
  const currentNames = new Set(exportNames(entry));
  const newNames = source
    ? exportNames(source).filter((name) => name !== "default")
    : [component];
  if (newNames.length === 0) {
    throw new Error(
      existingPath + " needs a named export before it can be registered.",
    );
  }
  const duplicateName = newNames.find((name) => currentNames.has(name));
  if (duplicateName) {
    throw new Error(
      duplicateName +
        " is already exported by the UI package. Choose a different name.",
    );
  }
}

function writeComponent(
  tree,
  componentPath,
  storyPath,
  { component, title, name },
) {
  tree.write(
    componentPath,
    `"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/utils.js";

export function ${component}({ className, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="${name}" className={cn("inline-flex", className)} {...props} />
  );
}
`,
  );

  tree.write(
    storyPath,
    `import type { Meta, StoryObj } from "@storybook/react-vite";
import { ${component} } from "./${name}";

const meta = {
  title: "Design system/${title}",
  component: ${component},
  tags: ["autodocs"],
  args: { children: "${title}" },
} satisfies Meta<typeof ${component}>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
`,
  );
}

module.exports = generateComponent;
