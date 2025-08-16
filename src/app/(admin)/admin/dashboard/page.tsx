"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardSummary } from "@/lib/api-client";
import { UserGrowthChart } from "@/components/features/dashboard/UserGrowthChart";
import { RecentActivityLists } from "@/components/features/dashboard/RecentActivityLists";
import {
    Users,
    UserPlus,
    MessageCircle,
    FileText,
    AlertCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Loading skeleton for the stats cards
function StatsCardSkeleton() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-8 w-[80px] mb-2" />
                <Skeleton className="h-3 w-[140px]" />
            </CardContent>
        </Card>
    );
}

// Loading skeleton for the chart
function ChartSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-[200px]" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-[300px] w-full" />
            </CardContent>
        </Card>
    );
}

// Loading skeleton for recent activity lists
function RecentActivitySkeleton() {
    return (
        <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-5 w-[120px]" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3].map((j) => (
                                <div key={j} className="flex items-center space-x-4">
                                    <Skeleton className="h-9 w-9 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-[120px]" />
                                        <Skeleton className="h-3 w-[80px]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

// Stats card component
function StatsCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: number;
    description?: string;
    icon: React.ElementType;
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value.toLocaleString()}</div>
                {description && (
                    <p className="text-xs text-muted-foreground">{description}</p>
                )}
            </CardContent>
        </Card>
    );
}

// Error display component
function ErrorDisplay({ error, retry }: { error: Error; retry: () => void }) {
    return (
        <Card>
            <CardContent className="flex items-center justify-center h-[400px]">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                    <p className="text-lg font-medium text-destructive mb-2">
                        Không thể tải dữ liệu dashboard
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                        {error.message || "Đã xảy ra lỗi không xác định"}
                    </p>
                    <p className="text-xs text-muted-foreground mb-4">
                        Vui lòng đảm bảo bạn đã đăng nhập với tài khoản admin
                    </p>
                    <button
                        onClick={retry}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    >
                        Thử lại
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}

export default function AdminDashboardPage() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();

    // Check authentication and admin role
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }

        if (!user?.roles?.includes("Admin")) {
            router.push("/access-denied");
            return;
        }
    }, [isAuthenticated, user, router]);

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ["dashboard-summary"],
        queryFn: async () => {
            const response = await getDashboardSummary();
            if (!response.success || !response.data) {
                throw new Error(response.message || "Failed to fetch dashboard data");
            }
            return response.data;
        },
        retry: 2,
        retryDelay: 1000,
        // Only run query if user is authenticated and has admin role
        enabled: isAuthenticated && user?.roles?.includes("Admin"),
    });

    // Show loading or redirect if not authenticated/authorized
    if (!isAuthenticated || !user?.roles?.includes("Admin")) {
        return (
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <StatsCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            </div>

            {isLoading && (
                <>
                    {/* Stats Cards Skeleton */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((i) => (
                            <StatsCardSkeleton key={i} />
                        ))}
                    </div>

                    {/* Chart Skeleton */}
                    <ChartSkeleton />

                    {/* Recent Activity Skeleton */}
                    <RecentActivitySkeleton />
                </>
            )}

            {error && <ErrorDisplay error={error as Error} retry={() => refetch()} />}

            {data && (
                <>
                    {/* Key Statistics */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatsCard
                            title="Tổng người dùng"
                            value={data.keyStats.totalUsers}
                            icon={Users}
                        />
                        <StatsCard
                            title="Người dùng mới (7 ngày)"
                            value={data.keyStats.newUsersLast7Days}
                            description="So với tuần trước"
                            icon={UserPlus}
                        />
                        <StatsCard
                            title="Tổng nhóm"
                            value={data.keyStats.totalGroups}
                            icon={MessageCircle}
                        />
                        <StatsCard
                            title="Tổng bài viết"
                            value={data.keyStats.totalPosts}
                            icon={FileText}
                        />
                    </div>

                    {/* User Growth Chart */}
                    <UserGrowthChart data={data.userGrowthChartData} />

                    {/* Recent Activity Lists */}
                    <RecentActivityLists
                        recentUsers={data.recentUsers}
                        recentGroups={data.recentGroups}
                    />
                </>
            )}
        </div>
    );
}
