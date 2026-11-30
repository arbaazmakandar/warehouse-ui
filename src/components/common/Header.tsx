import {
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  User,
  Menu,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useNavigate } from "react-router";
import { authService } from "@/features/auth/authService";
import type { CurrentUser } from "@/features/auth/authService";

interface HeaderProps {
  currentUser: CurrentUser;
  onMenuClick: () => void;
}

function Header({
  currentUser,
  onMenuClick,
}: HeaderProps) {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await authService.logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  const initials = currentUser.username
    .slice(0, 2)
    .toUpperCase();

  const formattedRole =
    currentUser.role.charAt(0) +
    currentUser.role.slice(1).toLowerCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </Button>
      <div>
        <p className="text-xs text-muted-foreground">
          Warehouse Operations
        </p>
        <h2 className="text-sm font-semibold tracking-tight">
          Management Console
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-blue-600 ring-2 ring-background" />
        </Button>

        <div className="hidden h-8 w-px bg-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 items-center gap-2 rounded-md px-2 text-sm hover:bg-accent hover:text-accent-foreground">
            <Avatar className="size-8">
              <AvatarFallback className="bg-blue-100 text-xs font-semibold text-blue-700">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium">
                {currentUser.username}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {formattedRole}
              </p>
            </div>

            <ChevronDown
              size={15}
              className="text-muted-foreground"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-52"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                My Account
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem disabled>
              <User size={16} className="mr-2" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuItem disabled>
              <Settings
                size={16}
                className="mr-2"
              />
              Settings
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut
                size={16}
                className="mr-2"
              />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default Header;
