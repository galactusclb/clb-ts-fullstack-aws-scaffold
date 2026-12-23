import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { ReactNode } from 'react';

import { authQueries, fetchMeServer } from '@/features/auth/index.server';

export default async function ServerDataProvider({ children }: { children: ReactNode }) {
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery({ queryKey: authQueries.me.key(), queryFn: fetchMeServer });

    return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
