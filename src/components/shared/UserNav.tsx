// components/shared/UserNav.tsx
"use client";

import { useAuthStore } from "@/store/authStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LogoutButton } from "./LogoutButton"; // Import nút Logout

export function UserNav() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    // Nếu chưa đăng nhập, hiển thị nút Login/Register
    return (
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost">
          <Link href="/auth/login">Đăng nhập</Link>
        </Button>
        <Button asChild>
          <Link href="/auth/register">Đăng ký</Link>
        </Button>
      </div>
    );
  }

  // Nếu đã đăng nhập
  return (
    <div className="flex items-center gap-4">
      {/* Thêm các icon khác nếu cần, ví dụ chuông thông báo */}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.avatarUrl || ""} alt={user.fullName} />
              <AvatarFallback>
                {user.firstName?.charAt(0).toUpperCase()}
                {user.lastName?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {user.fullName}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile">Hồ sơ</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">Cài đặt</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {/* ĐẶT LOGOUT BUTTON Ở ĐÂY */}
          <DropdownMenuItem className="p-0">
            <LogoutButton />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
