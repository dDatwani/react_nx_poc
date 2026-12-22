import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Sidebar, SidebarLink } from "./sidebar";
import { Spinner } from "./spinner";
import { Widget } from "./widget";

const meta = { title: "Design system/Dashboard components" } satisfies Meta;
export default meta;

export const LoadingWidget: StoryObj = {
  render: () => (
    <div className="grid items-start gap-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <Sidebar aria-label="Dashboard">
        <SidebarLink href="#overview" aria-current="page">
          Overview
        </SidebarLink>
        <SidebarLink href="#reports">Reports</SidebarLink>
      </Sidebar>
      <Widget
        id="overview"
        heading="Overview"
        action={
          <Button type="button" size="sm" variant="outline" disabled>
            Refresh
          </Button>
        }
      >
        <p role="status" className="flex items-center gap-2">
          <Spinner aria-hidden="true" />
          Loading dashboard…
        </p>
      </Widget>
    </div>
  ),
};
