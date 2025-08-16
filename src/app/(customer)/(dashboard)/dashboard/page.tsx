"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    FileText,
    MessageSquare,
    Users,
    User
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
    const { user } = useAuthStore();

    const quickActions = [
        {
            title: "Tạo bài viết",
            description: "Chia sẻ những khoảnh khắc đặc biệt",
            icon: FileText,
            href: "/dashboard/posts",
            color: "from-purple-500 to-pink-500",
            bgColor: "bg-purple-100 dark:bg-purple-900/20",
            iconColor: "text-purple-600"
        },
        {
            title: "Tin nhắn",
            description: "Trò chuyện với bạn bè",
            icon: MessageSquare,
            href: "/dashboard/chat",
            color: "from-green-500 to-emerald-500",
            bgColor: "bg-green-100 dark:bg-green-900/20",
            iconColor: "text-green-600"
        },
        {
            title: "Nhóm",
            description: "Tham gia cộng đồng",
            icon: Users,
            href: "/dashboard/groups",
            color: "from-orange-500 to-red-500",
            bgColor: "bg-orange-100 dark:bg-orange-900/20",
            iconColor: "text-orange-600"
        },
        {
            title: "Hồ sơ",
            description: "Cập nhật thông tin cá nhân",
            icon: User,
            href: "/dashboard/profile",
            color: "from-blue-500 to-indigo-500",
            bgColor: "bg-blue-100 dark:bg-blue-900/20",
            iconColor: "text-blue-600"
        }
    ];





    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
            {/* Hero Welcome Section */}
            <div className="relative overflow-hidden bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-b-3xl mb-8">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-20 translate-x-20"></div>
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl translate-y-20 -translate-x-20"></div>

                <div className="relative z-10 px-6 py-12 lg:px-12 lg:py-16">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="mb-6">
                            <Avatar className="h-24 w-24 mx-auto border-4 border-white/30 shadow-2xl">
                                <AvatarImage src={user?.avatar || undefined} alt={user?.fullName || "User"} />
                                <AvatarFallback className="bg-white/20 text-white text-3xl font-bold">
                                    {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || "U"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                            Xin chào, {user?.fullName || user?.firstName || "Bạn"}! 🌟
                        </h1>

                        <div className="flex flex-wrap justify-center gap-3">
                            <Badge className="bg-white/20 text-white border-white/30 px-4 py-2 text-sm">
                                ✨ Thành viên FasiBite
                            </Badge>
                            <Badge className="bg-white/20 text-white border-white/30 px-4 py-2 text-sm">
                                🎉 Đã xác thực
                            </Badge>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 pb-12">



                {/* What would you like to do today? */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
                        Bạn muốn làm gì hôm nay? 🚀
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 text-lg">
                        Chọn một hoạt động để bắt đầu hành trình khám phá của bạn
                    </p>
                </div>

                {/* Fun Action Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                    {quickActions.map((action, index) => (
                        <Link key={index} href={action.href} className="block group">
                            <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-800 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10 group-hover:opacity-20 transition-opacity", action.color)}></div>
                                <div className="relative p-8">
                                    <div className="flex items-center gap-6">
                                        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform", action.bgColor)}>
                                            <action.icon className={cn("h-8 w-8", action.iconColor)} />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                                {action.title}
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-300 text-lg">
                                                {action.description}
                                            </p>
                                        </div>
                                        <div className="text-gray-400 group-hover:text-purple-500 transition-colors">
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                <div className={cn("absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left", action.color)}></div>
                            </div>
                        </Link>
                    ))}
                </div>


            </div>
        </div>
    );
}




