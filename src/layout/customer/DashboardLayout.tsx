"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ThemeIndicator } from "@/components/ui/theme-indicator";
import { NotificationDropdown } from "@/components/features/dashboard/notifications/NotificationDropdown";

import {
    Home,
    Settings,
    MessageSquare,
    Users,
    FileText,
    LogOut,
    Menu,
    X,
    Bell,
    Sun
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const { isAuthenticated, user, logout } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [avatarKey, setAvatarKey] = useState(0);
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, router]);

    // Auto-detect active tab based on current pathname
    useEffect(() => {
        const currentPath = pathname;
        if (currentPath === "/dashboard") {
            setActiveTab("dashboard");
        } else if (currentPath.startsWith("/dashboard/posts")) {
            setActiveTab("posts");
        } else if (currentPath.startsWith("/dashboard/chat")) {
            setActiveTab("chat");
        } else if (currentPath.startsWith("/dashboard/groups")) {
            setActiveTab("groups");
        } else if (currentPath.startsWith("/dashboard/notifications")) {
            setActiveTab("notifications");
        } else if (currentPath.startsWith("/dashboard/profile")) {
            setActiveTab("profile");
        }
    }, [pathname]);

    // Force avatar refresh when user avatar changes
    useEffect(() => {
        console.log('=== DASHBOARD LAYOUT: User avatar changed ===');
        console.log('New avatar URL:', user?.avatarUrl);
        setAvatarKey(prev => prev + 1);
    }, [user?.avatarUrl, user?.avatar]);

    // Also force refresh when user object reference changes
    useEffect(() => {
        if (user) {
            console.log('=== DASHBOARD LAYOUT: User object changed ===');
            console.log('User avatar URL:', user.avatarUrl);
            setAvatarKey(prev => prev + 1);
        }
    }, [user]);

    // Create avatar URL with cache busting
    const getAvatarUrl = (baseUrl: string | null | undefined) => {
        if (!baseUrl) return undefined;
        // Add timestamp and avatarKey to prevent caching issues
        const separator = baseUrl.includes('?') ? '&' : '?';
        const cacheBreaker = `${separator}t=${Date.now()}&k=${avatarKey}&refresh=${Math.random()}`;
        const finalUrl = `${baseUrl}${cacheBreaker}`;
        console.log('=== AVATAR URL GENERATED ===');
        console.log('Base URL:', baseUrl);
        console.log('Avatar Key:', avatarKey);
        console.log('Final URL:', finalUrl);
        return finalUrl;
    };

    // Don't render dashboard layout if not authenticated
    if (!isAuthenticated) {
        return null;
    }

    const navigation = [
        {
            id: "dashboard",
            label: "Trang chủ",
            icon: Home,
            href: "/dashboard"
        },
        {
            id: "posts",
            label: "Bài viết",
            icon: FileText,
            href: "/dashboard/posts"
        },
        {
            id: "chat",
            label: "Tin nhắn",
            icon: MessageSquare,
            href: "/dashboard/chat"
        },
        {
            id: "groups",
            label: "Nhóm",
            icon: Users,
            href: "/dashboard/groups"
        },
        {
            id: "notifications",
            label: "Thông báo",
            icon: Bell,
            href: "/dashboard/notifications"
        },
        {
            id: "profile",
            label: "Cài đặt",
            icon: Settings,
            href: "/dashboard/profile"
        },
    ];

    const handleNavigation = (href: string) => {
        router.push(href);
        setSidebarOpen(false);
    };

    const handleLogout = () => {
        setShowLogoutDialog(true);
    };

    const confirmLogout = () => {
        logout();
        router.push("/login");
        setShowLogoutDialog(false);
    };

    const cancelLogout = () => {
        setShowLogoutDialog(false);
    };

    return (
        <div className="h-screen overflow-hidden bg-white dark:bg-slate-900 flex flex-col">


            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm relative z-10 flex-shrink-0">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
                >
                    {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
                <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 ring-2 ring-gray-300 dark:ring-slate-600">
                        <AvatarImage
                            src={getAvatarUrl(user?.avatarUrl || user?.avatar)}
                            alt={user?.fullName || "User"}
                            key={`mobile-avatar-${avatarKey}`}
                        />
                        <AvatarFallback className="bg-gray-500 text-white font-semibold">
                            {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || "U"}
                        </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-sm text-gray-700 dark:text-white">
                        {user?.fullName || user?.firstName || "User"}
                    </span>
                </div>
            </div>



            <div className="flex flex-1 relative overflow-hidden">
                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Modern Customer Sidebar */}
                <aside
                    data-sidebar="true"
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 shadow-lg transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:flex-shrink-0",
                        sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    <div className="flex flex-col h-full relative overflow-hidden">

                        {/* User Profile Section - Always visible */}
                        <div className="p-6 border-b border-gray-200 dark:border-slate-700 relative z-10">
                            <div className="flex items-center gap-4 mb-4">
                                <Avatar
                                    className="h-14 w-14 ring-2 ring-gray-300 dark:ring-slate-600 shadow-md"
                                    key={`sidebar-avatar-${avatarKey}`}
                                >
                                    <AvatarImage
                                        src={getAvatarUrl(user?.avatarUrl || user?.avatar)}
                                        alt={user?.fullName || "User"}
                                        key={`sidebar-avatar-image-${avatarKey}`}
                                    />
                                    <AvatarFallback className="bg-gray-500 text-white font-bold text-lg">
                                        {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-gray-800 dark:text-white truncate text-lg">
                                        {user?.fullName || user?.firstName || "User"}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                                        {user?.email}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-full font-medium">
                                    ✨ Active
                                </div>
                                <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                                    ✅ Verified
                                </div>
                            </div>
                        </div>

                        {/* Navigation Menu */}
                        <nav className="flex-1 p-6 space-y-3 relative z-10">
                            {navigation.map((item, index) => {
                                const isActive = activeTab === item.id;
                                return (
                                    <div key={item.id} className="relative group">
                                        <Button
                                            variant="ghost"
                                            className={cn(
                                                "relative w-full justify-start gap-4 h-14 rounded-2xl font-medium transition-all duration-300 hover:scale-[1.02] text-left",
                                                isActive
                                                    ? "bg-blue-500 text-white shadow-lg border-0"
                                                    : "hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border border-transparent hover:border-gray-300 dark:hover:border-slate-600"
                                            )}
                                            onClick={() => {
                                                setActiveTab(item.id);
                                                handleNavigation(item.href);
                                            }}
                                        >
                                            <div className={cn(
                                                "p-2.5 rounded-xl transition-all duration-300",
                                                isActive
                                                    ? "bg-white/20 shadow-md"
                                                    : "bg-gray-100 dark:bg-slate-700 group-hover:shadow-sm"
                                            )}>
                                                <item.icon className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-semibold text-sm">
                                                    {item.label}
                                                </div>
                                                <div className={cn(
                                                    "text-xs transition-colors",
                                                    isActive
                                                        ? "text-white/80"
                                                        : "text-gray-500 dark:text-gray-400"
                                                )}>
                                                    {item.id === 'dashboard' && 'Trang chủ của bạn'}
                                                    {item.id === 'posts' && 'Chia sẻ khoảnh khắc'}
                                                    {item.id === 'chat' && 'Trò chuyện với bạn bè'}
                                                    {item.id === 'groups' && 'Tham gia cộng đồng'}
                                                    {item.id === 'notifications' && 'Cập nhật mới nhất'}
                                                    {item.id === 'profile' && 'Quản lý tài khoản'}
                                                </div>
                                            </div>
                                            {isActive && (
                                                <div className="w-3 h-3 bg-white rounded-full shadow-sm animate-pulse" />
                                            )}
                                        </Button>
                                    </div>
                                );
                            })}
                        </nav>

                        {/* Footer */}
                        <div className="p-6 border-t border-gray-200 dark:border-slate-700 relative z-10">
                            {/* Theme Toggle Section */}
                            <div className="mb-4">
                                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                            <Sun className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                                Chế độ sáng tối
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Tùy chỉnh giao diện
                                            </p>
                                        </div>
                                    </div>
                                    <ThemeToggle />
                                </div>
                            </div>

                            {/* Logout Button */}
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-4 h-12 rounded-2xl text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-medium transition-all duration-300 hover:scale-[1.02] border border-transparent hover:border-red-200/50"
                                onClick={handleLogout}
                            >
                                <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/30 shadow-sm">
                                    <LogOut className="h-4 w-4" />
                                </div>
                                <span className="font-semibold">Đăng xuất</span>
                            </Button>

                            {/* App Info */}
                            <div className="mt-4 text-center">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    FasiBite Social v1.0
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    Made with ❤️ for you
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-hidden relative min-w-0">

                    <div className="relative z-10 h-full overflow-y-auto custom-scroll">
                        <div className="p-4 sm:p-6 md:p-8 lg:p-10">
                            <div className="w-full max-w-none lg:max-w-6xl xl:max-w-7xl mx-auto">
                                <div className="min-h-0 flex-1 space-y-6">
                                    {children}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Logout Confirmation Dialog */}
            <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
                <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-lg">
                    <DialogHeader>
                        <div className="flex items-center justify-center mb-4">
                            <div className="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                                <LogOut className="h-8 w-8 text-white" />
                            </div>
                        </div>
                        <DialogTitle className="text-center text-xl font-bold text-gray-900 dark:text-white">
                            Xác nhận đăng xuất
                        </DialogTitle>
                        <DialogDescription className="text-center text-gray-600 dark:text-gray-400 mt-2">
                            Bạn có chắc chắn muốn đăng xuất khỏi tài khoản không?
                        </DialogDescription>
                    </DialogHeader>

                    <div className="my-6">
                        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-red-800 dark:text-red-200">
                                        Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng
                                    </p>
                                    <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                                        Tất cả dữ liệu chưa lưu sẽ bị mất
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-3">
                        <Button
                            variant="outline"
                            onClick={cancelLogout}
                            className="flex-1 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                        >
                            Hủy
                        </Button>
                        <Button
                            onClick={confirmLogout}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg transition-all duration-300"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Đăng xuất
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
