import { test } from "@playwright/test";
import { verifyComponentLab } from "../../examples/component-lab-test";

test(
  "the shared form is server-rendered and validates, submits, and resets",
  verifyComponentLab,
);
