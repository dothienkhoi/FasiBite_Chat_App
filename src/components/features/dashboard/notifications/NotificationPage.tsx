// src/components/features/dashboard/notifications/NotificationPage.tsx

"use client";

import { useState } from 'react';
import { Filter, Search, Bell, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NotificationList } from './NotificationList';
import { InvitationsList } from './InvitationsList';

export function NotificationPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'unread' | 'read'>('all');

    return (
        <div className="w-full max-w-none lg:max-w-4xl xl:max-w-5xl mx-auto space-y-6 lg:space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Thông báo & Lời mời</h1>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="notifications" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="notifications" className="flex items-center gap-2">
                        <Bell className="h-4 w-4" />
                        Thông báo
                    </TabsTrigger>
                    <TabsTrigger value="invitations" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Lời mời nhóm
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="notifications" className="space-y-6">
                    {/* Search and Filter */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Tìm kiếm thông báo..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value as 'all' | 'unread' | 'read')}
                                className="pl-10 pr-8 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                            >
                                <option value="all">Tất cả</option>
                                <option value="unread">Chưa đọc</option>
                                <option value="read">Đã đọc</option>
                            </select>
                        </div>
                    </div>

                    {/* Notification List */}
                    <NotificationList
                        variant="page"
                        pageSize={20}
                        showStats={true}
                        showLoadMore={true}
                        searchQuery={searchQuery}
                        filterType={filterType}
                    />
                </TabsContent>

                <TabsContent value="invitations" className="space-y-6">
                    {/* Invitations List */}
                    <InvitationsList />
                </TabsContent>
            </Tabs>
        </div>
    );
}
