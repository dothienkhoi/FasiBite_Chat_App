"use client";

import { DashboardLayout } from "@/layout/customer/DashboardLayout";

export default function Layout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardLayout>{children}</DashboardLayout>;
}







