import { test } from "@playwright/test";
import { verifyHostTheme } from "../../examples/theme-test";

test(
  "the theme follows system and saved choices and applies to the federated portal",
  verifyHostTheme,
);
