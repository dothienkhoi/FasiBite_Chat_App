'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function RootInvitePage() {
    const params = useParams();
    const router = useRouter();
    const invitationCode = params.code as string;

    useEffect(() => {
        if (invitationCode) {
            // Redirect to the dashboard invite page
            router.replace(`/dashboard/invite/${invitationCode}`);
        }
    }, [invitationCode, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
            <Card className="w-full max-w-md">
                <CardContent className="p-8 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
                    <p className="text-slate-600 dark:text-slate-400">Đang chuyển hướng...</p>
                </CardContent>
            </Card>
        </div>
    );
}


