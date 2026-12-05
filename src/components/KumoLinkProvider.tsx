"use client";

import { forwardRef, type ReactNode } from "react";
import NextLink from "next/link";
import { LinkProvider, type LinkComponentProps } from "@cloudflare/kumo/utils";

const AppLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(
  ({ href = "/", ...props }, ref) => (
    <NextLink ref={ref} href={href} {...props} />
  ),
);
AppLink.displayName = "AppLink";

export default function KumoLinkProvider({
  children,
}: {
  children: ReactNode;
}) {
  return <LinkProvider component={AppLink}>{children}</LinkProvider>;
}
