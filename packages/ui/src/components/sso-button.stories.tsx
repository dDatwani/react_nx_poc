import type { Meta, StoryObj } from "@storybook/react-vite";
import { SsoButton } from "./sso-button";

const meta = {
  title: "Design system/SSO button",
  component: SsoButton,
  tags: ["autodocs"],
  args: {
    loginHref: "#sign-in",
    logoutAction: "#sign-out",
  },
  decorators: [
    (Story) => (
      <div onSubmit={(event) => event.preventDefault()}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SsoButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  args: { status: "signed-out" },
};

export const SignedIn: Story = {
  args: { status: "signed-in" },
};

export const CustomLabels: Story = {
  args: { status: "signed-out", signInLabel: "Sign in with your work account" },
};
