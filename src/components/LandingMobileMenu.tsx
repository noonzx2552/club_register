"use client";

import { Button } from "@cloudflare/kumo/components/button";
import { DropdownMenu } from "@cloudflare/kumo/components/dropdown";
import { List } from "@phosphor-icons/react";

export default function LandingMobileMenu() {
  return (
    <div className="landing-mobile-menu">
      <DropdownMenu>
        <DropdownMenu.Trigger
          render={
            <Button
              aria-label="เปิดเมนู"
              className="landing-menu-trigger"
              icon={List}
              shape="square"
              size="base"
              variant="ghost"
            />
          }
        />
        <DropdownMenu.Content align="end">
          <DropdownMenu.LinkItem href="#landing-steps">
            วิธีใช้งาน
          </DropdownMenu.LinkItem>
          <DropdownMenu.LinkItem href="/clubs">รายชื่อชุมนุม</DropdownMenu.LinkItem>
          <DropdownMenu.LinkItem href="/booth/login">
            เจ้าของชุมนุม
          </DropdownMenu.LinkItem>
        </DropdownMenu.Content>
      </DropdownMenu>
    </div>
  );
}
