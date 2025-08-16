"use client";

import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    User,
    Shield,
} from "lucide-react";
import { ProfileTabNew } from "./tabs/ProfileTabNew";
import { SecurityTabNew } from "./tabs/SecurityTabNew";
import { useProfileData } from "./hooks/useProfileData";

export function ProfileSettings() {
    const { profileData, setProfileData, securityData, setSecurityData, syncAvatarFromUser } = useProfileData();

    // Tab configuration
    const tabs = [
        {
            value: "profile",
            label: "Hồ sơ",
            icon: User,
        },
        {
            value: "security",
            label: "Bảo mật",
            icon: Shield,
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 relative overflow-hidden">
            {/* Fun Background Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-pink-300/30 to-purple-300/30 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-blue-300/30 to-indigo-300/30 rounded-full blur-3xl animate-pulse" />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-purple-200/20 to-pink-200/20 rounded-full blur-2xl" />

            <div className="relative z-10 p-6 sm:p-8 md:p-12">
                <div className="w-full max-w-4xl mx-auto space-y-8 lg:space-y-12">
                    {/* Fun Header Section */}
                    <div className="text-center space-y-6 py-8">
                        <div className="relative inline-flex items-center justify-center mb-6">
                            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-3xl blur-lg opacity-40 animate-pulse" />
                            <div className="relative w-20 h-20 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-3xl shadow-2xl flex items-center justify-center transform hover:scale-110 transition-all duration-300">
                                <User className="h-10 w-10 text-white" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 dark:from-pink-400 dark:via-purple-400 dark:to-indigo-400 bg-clip-text text-transparent leading-tight">
                                Cài đặt của tôi ⚙️
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                                Tùy chỉnh hồ sơ và bảo mật tài khoản theo cách bạn muốn
                            </p>
                            <div className="flex justify-center gap-3 mt-6">
                                <div className="px-4 py-2 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 text-sm rounded-full font-medium">
                                    ✨ Cá nhân hóa
                                </div>
                                <div className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm rounded-full font-medium">
                                    🔒 An toàn
                                </div>
                                <div className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm rounded-full font-medium">
                                    🚀 Dễ dàng
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Fun Tabs Container */}
                    <div className="w-full bg-gradient-to-br from-white/80 via-pink-50/80 to-white/80 dark:from-slate-900/80 dark:via-slate-800/80 dark:to-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-pink-200/30 dark:border-slate-700/30 overflow-hidden">
                        <Tabs defaultValue="profile" className="w-full">
                            {/* Fun Navigation Tabs */}
                            <div className="relative border-b border-pink-200/40 dark:border-slate-700/40 bg-gradient-to-r from-pink-50/60 via-white/60 to-purple-50/60 dark:from-slate-800/60 dark:via-slate-700/60 dark:to-slate-800/60 px-6 sm:px-8 py-6">
                                <TabsList className="grid w-full max-w-lg mx-auto grid-cols-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-2 gap-2 h-auto rounded-2xl border border-pink-200/50 dark:border-slate-700/50 shadow-xl">
                                    {tabs.map((tab) => {
                                        const IconComponent = tab.icon;
                                        return (
                                            <TabsTrigger
                                                key={tab.value}
                                                value={tab.value}
                                                className="group relative gap-3 py-4 px-6 text-sm font-bold rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:via-purple-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-xl hover:bg-gradient-to-r hover:from-pink-50 hover:to-purple-50 dark:hover:from-slate-700 dark:hover:to-slate-600 transition-all duration-300 min-h-[50px] justify-center border-0 text-gray-700 dark:text-gray-300 data-[state=active]:scale-105"
                                            >
                                                <IconComponent className="h-5 w-5 transition-transform duration-300 group-data-[state=active]:scale-110" />
                                                <div className="flex flex-col">
                                                    <span className="relative z-10 font-bold">{tab.label}</span>
                                                    <span className="text-xs opacity-80">
                                                        {tab.value === 'profile' ? 'Thông tin cá nhân' : 'Bảo mật tài khoản'}
                                                    </span>
                                                </div>
                                            </TabsTrigger>
                                        );
                                    })}
                                </TabsList>
                            </div>

                            {/* Fun Tab Content */}
                            <div className="p-6 sm:p-8 md:p-10 min-h-[600px] sm:min-h-[700px] bg-gradient-to-br from-white/40 via-pink-50/20 to-purple-50/40 dark:from-slate-900/40 dark:via-slate-800/20 dark:to-slate-700/40">
                                <TabsContent value="profile" className="space-y-6 sm:space-y-8 mt-0 w-full animate-in fade-in-0 slide-in-from-bottom-6 duration-700">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                                            🎨 Hồ sơ của bạn
                                        </h2>
                                        <p className="text-gray-600 dark:text-gray-300">
                                            Cập nhật thông tin để mọi người biết thêm về bạn
                                        </p>
                                    </div>
                                    <ProfileTabNew />
                                </TabsContent>

                                <TabsContent value="security" className="space-y-6 sm:space-y-8 mt-0 w-full animate-in fade-in-0 slide-in-from-bottom-6 duration-700">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                                            🔐 Bảo mật tài khoản
                                        </h2>
                                        <p className="text-gray-600 dark:text-gray-300">
                                            Giữ tài khoản của bạn an toàn với các tùy chọn bảo mật
                                        </p>
                                    </div>
                                    <SecurityTabNew />
                                </TabsContent>
                            </div>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}