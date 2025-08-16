"use client";

import { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
    Clock,
    Heart,
    TrendingUp,
    Filter,
    Calendar,
    User,
    Tag,
    X,
} from "lucide-react";

interface PostFiltersProps {
    sortBy: string;
    setSortBy: (sort: string) => void;
    filters: FilterSettings;
    onFiltersChange: (filters: FilterSettings) => void;
}

export interface FilterSettings {
    showImages: boolean;
    showVideos: boolean;
    showTextOnly: boolean;
    dateRange: string;
    authorFilter: string;
    tagFilter: string;
}

export function PostFilters({
    sortBy,
    setSortBy,
    filters,
    onFiltersChange
}: PostFiltersProps) {
    const [showFilterDialog, setShowFilterDialog] = useState(false);

    const getSortIcon = () => {
        switch (sortBy) {
            case "popular":
                return <Heart className="h-4 w-4" />;
            case "trending":
                return <TrendingUp className="h-4 w-4" />;
            default:
                return <Clock className="h-4 w-4" />;
        }
    };

    const getSortLabel = () => {
        switch (sortBy) {
            case "popular":
                return "Phổ biến";
            case "trending":
                return "Thịnh hành";
            default:
                return "Mới nhất";
        }
    };

    const handleFilterChange = (key: keyof FilterSettings, value: boolean | string) => {
        const newFilters = {
            ...filters,
            [key]: value
        };
        onFiltersChange(newFilters);
    };

    const applyFilters = () => {
        console.log('Applying filters:', filters);
        setShowFilterDialog(false);
    };

    const resetFilters = () => {
        const defaultFilters: FilterSettings = {
            showImages: true,
            showVideos: true,
            showTextOnly: true,
            dateRange: 'all',
            authorFilter: '',
            tagFilter: '',
        };
        onFiltersChange(defaultFilters);
    };

    return (
        <>
            <div className="flex items-center justify-end gap-2">
                {/* Sort Options */}
                <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[140px] border-slate-300/50 dark:border-slate-600/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm hover:border-blue-500/50 focus:border-blue-500 focus:ring-blue-500/50 transition-all duration-200">
                        <div className="flex items-center gap-2">
                            <div className="text-blue-600 dark:text-blue-400">
                                {getSortIcon()}
                            </div>
                            <span className="text-sm text-slate-900 dark:text-slate-100">{getSortLabel()}</span>
                        </div>
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                        <SelectItem value="latest" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-slate-900 dark:text-slate-100">Mới nhất</span>
                            </div>
                        </SelectItem>
                        <SelectItem value="popular" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70">
                            <div className="flex items-center gap-2">
                                <Heart className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                <span className="text-slate-900 dark:text-slate-100">Phổ biến</span>
                            </div>
                        </SelectItem>
                        <SelectItem value="trending" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                                <span className="text-slate-900 dark:text-slate-100">Thịnh hành</span>
                            </div>
                        </SelectItem>
                    </SelectContent>
                </Select>

                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowFilterDialog(true)}
                    className="border-slate-300/50 dark:border-slate-600/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-blue-500/50"
                >
                    <Filter className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </Button>
            </div>

            {/* Enhanced Filter Dialog */}
            <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
                <DialogContent className="max-w-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                    <DialogHeader className="space-y-2 pb-3 border-b border-slate-200/50 dark:border-slate-700/50">
                        <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur-sm opacity-30" />
                                <div className="relative p-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md">
                                    <Filter className="h-4 w-4" />
                                </div>
                            </div>
                            <span className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                                Bộ lọc nâng cao
                            </span>
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground ml-8">
                            Tùy chỉnh cách hiển thị bài viết
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {/* Enhanced Content Type Filters */}
                        <div className="relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-lg blur-sm opacity-50" />
                            <div className="relative p-3 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-lg border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1 rounded-md bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-md">
                                        <Tag className="h-3 w-3" />
                                    </div>
                                    <Label className="text-sm font-semibold text-slate-900 dark:text-slate-100">Loại nội dung</Label>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between p-2 rounded-md bg-white/70 dark:bg-slate-800/70 border border-slate-200/50 dark:border-slate-700/50">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1 rounded-md bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm">
                                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">Hiển thị ảnh</span>
                                        </div>
                                        <Switch
                                            checked={filters.showImages}
                                            onCheckedChange={(checked) => handleFilterChange('showImages', checked)}
                                            className="[&>span]:bg-black [&>span]:shadow-md scale-75"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-2 rounded-md bg-white/70 dark:bg-slate-800/70 border border-slate-200/50 dark:border-slate-700/50">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1 rounded-md bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm">
                                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                                                </svg>
                                            </div>
                                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">Hiển thị video</span>
                                        </div>
                                        <Switch
                                            checked={filters.showVideos}
                                            onCheckedChange={(checked) => handleFilterChange('showVideos', checked)}
                                            className="[&>span]:bg-black [&>span]:shadow-md scale-75"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-2 rounded-md bg-white/70 dark:bg-slate-800/70 border border-slate-200/50 dark:border-slate-700/50">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm">
                                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">Chỉ hiển thị văn bản</span>
                                        </div>
                                        <Switch
                                            checked={filters.showTextOnly}
                                            onCheckedChange={(checked) => handleFilterChange('showTextOnly', checked)}
                                            className="[&>span]:bg-black [&>span]:shadow-md scale-75"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Date Range */}
                        <div className="relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-lg blur-sm opacity-50" />
                            <div className="relative p-3 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-lg border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md">
                                        <Calendar className="h-3 w-3" />
                                    </div>
                                    <Label className="text-sm font-semibold text-slate-900 dark:text-slate-100">Khoảng thời gian</Label>
                                </div>
                                <Select
                                    value={filters.dateRange}
                                    onValueChange={(value) => handleFilterChange('dateRange', value)}
                                >
                                    <SelectTrigger className="h-8 bg-white/70 dark:bg-slate-800/70 border-slate-300/50 dark:border-slate-600/50 rounded-md shadow-sm">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="h-3 w-3 text-slate-500 dark:text-slate-400" />
                                            <span className="text-xs font-medium">
                                                {filters.dateRange === 'today' && 'Hôm nay'}
                                                {filters.dateRange === 'week' && 'Tuần này'}
                                                {filters.dateRange === 'month' && 'Tháng này'}
                                                {filters.dateRange === 'all' && 'Tất cả'}
                                            </span>
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                                        <SelectItem value="today" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70 text-xs">Hôm nay</SelectItem>
                                        <SelectItem value="week" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70 text-xs">Tuần này</SelectItem>
                                        <SelectItem value="month" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70 text-xs">Tháng này</SelectItem>
                                        <SelectItem value="all" className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70 text-xs">Tất cả</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Enhanced Search Filters */}
                        <div className="relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-lg blur-sm opacity-50" />
                            <div className="relative p-3 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-lg border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1 rounded-md bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md">
                                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <Label className="text-sm font-semibold text-slate-900 dark:text-slate-100">Tìm kiếm</Label>
                                </div>
                                <Input
                                    placeholder="Tìm theo tác giả..."
                                    value={filters.authorFilter}
                                    onChange={(e) => handleFilterChange('authorFilter', e.target.value)}
                                    className="h-8 bg-white/70 dark:bg-slate-800/70 border-slate-300/50 dark:border-slate-600/50 rounded-md shadow-sm text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="flex gap-2 pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                        <Button
                            variant="outline"
                            onClick={resetFilters}
                            className="flex-1 h-8 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md font-medium text-xs"
                        >
                            <X className="h-3 w-3 mr-1" />
                            Đặt lại
                        </Button>
                        <Button
                            onClick={applyFilters}
                            className="flex-1 h-8 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl transition-all duration-300 rounded-md font-medium text-white text-xs"
                        >
                            Áp dụng
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}