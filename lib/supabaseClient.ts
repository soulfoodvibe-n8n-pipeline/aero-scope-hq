import { createClient } from '@supabase/supabase-js';

/**
 * Clerk-Supabase Bridge Client
 * 
 * This creates a Supabase client that automatically includes the Clerk JWT token
 * in all requests. The token is fetched fresh on each request to ensure it's valid.
 * 
 * Usage:
 * ```tsx
 * import { useSession } from '@clerk/nextjs';
 * import { createClerkSupabaseClient } from '@/lib/supabaseClient';
 * 
 * const { session } = useSession();
 * const supabase = createClerkSupabaseClient(session);
 * 
 * const { data, error } = await supabase.from('properties').select('*');
 * ```
 */
export const createClerkSupabaseClient = (clerkSession: any) => {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            global: {
                fetch: async (url, options = {}) => {
                    // Get fresh Clerk token for this request
                    const clerkToken = await clerkSession?.getToken();

                    const headers = new Headers(options?.headers);
                    headers.set('Authorization', `Bearer ${clerkToken}`);

                    return fetch(url, { ...options, headers });
                },
            },
        }
    );
};

/**
 * Server-side Supabase client (for API routes and Server Components)
 * Uses the service role key for admin operations
 */
export const createServerSupabaseClient = () => {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    );
};
