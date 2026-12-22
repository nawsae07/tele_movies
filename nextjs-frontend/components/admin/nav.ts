import {
  Clapperboard,
  Trash2,
  Tags,
  Menu,
  Users,
  ScrollText,
  Palette,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export const ADMIN_NAV: AdminNavItem[] = [
  {
    href: "/admin/videos",
    label: "Videos",
    description: "Publish and manage videos",
    icon: Clapperboard,
  },
  {
    href: "/admin/trash",
    label: "Trash",
    description: "Restore or permanently delete",
    icon: Trash2,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    description: "Public filter categories",
    icon: Tags,
  },
  {
    href: "/admin/navigation",
    label: "Navigation",
    description: "Public header links",
    icon: Menu,
  },
  {
    href: "/admin/appearance",
    label: "Appearance / UI Settings",
    description: "Theme templates and brand colors",
    icon: Palette,
  },
  {
    href: "/admin/settings/site",
    label: "Site Identity",
    description: "Logo image or text brand name",
    icon: BadgeCheck,
  },
  {
    href: "/admin/admins",
    label: "Admins",
    description: "Admin accounts and roles",
    icon: Users,
  },
  {
    href: "/admin/logs",
    label: "Activity Log",
    description: "Admin audit trail",
    icon: ScrollText,
  },
];

export const AUTH_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export function getAdminNavItem(pathname: string): AdminNavItem | undefined {
  return ADMIN_NAV.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}
