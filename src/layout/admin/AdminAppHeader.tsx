"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    Menu,
    Search,
    Bell,
} from "lucide-react";

import { AdminSidebarNav } from "@/layout/admin/AdminSidebarNav";
import { UserNav } from "@/components/shared/UserNav";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

interface AdminAppHeaderProps {
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

export function AdminAppHeader({ isCollapsed = false, onToggleCollapse }: AdminAppHeaderProps) {
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
            {/* Mobile menu button */}
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                    <AdminSidebarNav isCollapsed={false} />
                </SheetContent>
            </Sheet>

            {/* Collapse button for desktop */}
            {onToggleCollapse && (
                <Button
                    variant="outline"
                    size="icon"
                    className="hidden md:flex shrink-0"
                    onClick={onToggleCollapse}
                >
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle sidebar</span>
                </Button>
            )}

            {/* Search */}
            <div className="w-full flex-1">
                <form>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Tìm kiếm..."
                            className="w-full appearance-none bg-muted pl-8 shadow-none md:w-2/3 lg:w-1/3"
                        />
                    </div>
                </form>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
                <ThemeToggle />

                {/* Notification bell */}
                <Button variant="outline" size="icon" className="relative">
                    <Bell className="h-4 w-4" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="sr-only">Notifications</span>
                </Button>

                <UserNav />
            </div>
        </header>
    );
}





