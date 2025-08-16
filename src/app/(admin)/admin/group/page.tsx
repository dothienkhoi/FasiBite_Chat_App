"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Users,
    MessageSquare,
    Settings,
    Plus,
    BarChart3,
    Activity,
    TrendingUp,
    Shield,
} from "lucide-react";

// Import existing group components
import { CreateGroupDialog } from "@/components/features/dashboard/group/components/CreateGroupDialog";
import { GroupInvitations } from "@/components/features/dashboard/group/components/GroupInvitations";
import { PublicGroups } from "@/components/features/dashboard/group/components/PublicGroups";

import { Group } from "@/types/group.types";

export default function AdminGroupPage() {
    const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
    const [activeTab, setActiveTab] = useState("overview");

    const handleGroupSelect = (group: Group) => {
        setSelectedGroup(group);
        setActiveTab("posts");
    };

    const handleGroupUpdated = (group: Group) => {
        setSelectedGroup(group);
    };

    const handleGroupDeleted = () => {
        setSelectedGroup(null);
        setActiveTab("overview");
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Quản lý nhóm
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Quản lý tất cả các nhóm và thành viên trong hệ thống
                    </p>
                </div>
                <div className="flex gap-2">
                    <CreateGroupDialog />
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Users className="h-8 w-8 text-blue-600" />
                            <div>
                                <p className="text-sm text-gray-500">Tổng nhóm</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">24</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <MessageSquare className="h-8 w-8 text-green-600" />
                            <div>
                                <p className="text-sm text-gray-500">Bài viết</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">156</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Activity className="h-8 w-8 text-purple-600" />
                            <div>
                                <p className="text-sm text-gray-500">Thành viên</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">1,234</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-8 w-8 text-orange-600" />
                            <div>
                                <p className="text-sm text-gray-500">Hoạt động hôm nay</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">89</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Sidebar - My Groups */}
                <div className="lg:col-span-4 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Nhóm của tôi
                            </CardTitle>
                            <CardDescription>
                                Danh sách các nhóm bạn đang tham gia
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <p className="text-sm text-gray-500">Các component group đã được tạo:</p>
                                <ul className="space-y-2 text-sm">
                                    <li>✅ MyGroups - Danh sách nhóm của user</li>
                                    <li>✅ GroupPosts - Bài viết trong nhóm</li>
                                    <li>✅ GroupMembers - Quản lý thành viên</li>
                                    <li>✅ GroupManagement - Cài đặt admin</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Group Invitations */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Lời mời nhóm</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <GroupInvitations />
                        </CardContent>
                    </Card>
                </div>

                {/* Right Content */}
                <div className="lg:col-span-8">
                    {selectedGroup ? (
                        <Tabs value={activeTab} onValueChange={setActiveTab}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                            {selectedGroup.groupName}
                                        </h2>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant={selectedGroup.groupType === 0 ? "default" : "secondary"}>
                                                {selectedGroup.groupType === 0 ? "Công khai" : "Riêng tư"}
                                            </Badge>
                                            {selectedGroup.isAdmin && (
                                                <Badge variant="destructive">
                                                    <Shield className="h-3 w-3 mr-1" />
                                                    Admin
                                                </Badge>
                                            )}
                                            <span className="text-sm text-gray-500">
                                                {selectedGroup.memberCount} thành viên
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="posts">Bài viết</TabsTrigger>
                                <TabsTrigger value="members">Thành viên</TabsTrigger>
                                <TabsTrigger value="settings">Cài đặt</TabsTrigger>
                                <TabsTrigger value="analytics">Thống kê</TabsTrigger>
                            </TabsList>

                            <TabsContent value="posts" className="mt-4">
                                <Card>
                                    <CardContent className="py-8 text-center">
                                        <MessageSquare className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                            Component GroupPosts
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400">
                                            Hiển thị và tạo bài viết trong nhóm với TipTap editor, like, comment
                                        </p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="members" className="mt-4">
                                <Card>
                                    <CardContent className="py-8 text-center">
                                        <Users className="h-12 w-12 text-green-400 mx-auto mb-4" />
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                            Component GroupMembers
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400">
                                            Quản lý thành viên: mời, xóa, thăng cấp, tạo invite link
                                        </p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="settings" className="mt-4">
                                <Card>
                                    <CardContent className="py-8 text-center">
                                        <Settings className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                            Component GroupManagement
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400">
                                            Cài đặt nhóm cho admin: thông tin, quyền hạn, thống kê, xóa nhóm
                                        </p>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="analytics" className="mt-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Hoạt động gần đây</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium">Bài viết mới được đăng</p>
                                                        <p className="text-xs text-gray-500">2 phút trước</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium">Thành viên mới tham gia</p>
                                                        <p className="text-xs text-gray-500">5 phút trước</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium">Bình luận mới</p>
                                                        <p className="text-xs text-gray-500">10 phút trước</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Thống kê tương tác</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm">Lượt thích</span>
                                                    <span className="font-semibold">234</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm">Bình luận</span>
                                                    <span className="font-semibold">89</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm">Chia sẻ</span>
                                                    <span className="font-semibold">12</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm">Lượt xem</span>
                                                    <span className="font-semibold">1,456</span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>
                        </Tabs>
                    ) : (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Chọn một nhóm để bắt đầu
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400 mb-6">
                                    Chọn nhóm từ danh sách bên trái để xem chi tiết và quản lý
                                </p>

                                {/* Public Groups Section */}
                                <div className="mt-8">
                                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
                                        Khám phá nhóm công khai
                                    </h4>
                                    <PublicGroups />
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
