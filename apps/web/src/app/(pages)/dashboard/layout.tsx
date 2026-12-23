import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { ReactNode } from 'react';

import { fetchMyPostsServer, userQueries } from '@/features/user/index.server';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery({
        queryKey: userQueries.myPosts.key(),
        queryFn: fetchMyPostsServer,
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <div className="min-h-screen bg-background">
                <div className="mx-auto w-full max-w-5xl px-4 pt-24 pb-16 sm:px-6 lg:px-8">
                    {children}
                </div>
            </div>
        </HydrationBoundary>
    );
}
