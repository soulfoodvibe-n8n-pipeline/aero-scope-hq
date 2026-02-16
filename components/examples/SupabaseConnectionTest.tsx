'use client';

import { useSession } from '@clerk/nextjs';
import { createClerkSupabaseClient } from '@/lib/supabaseClient';
import { useState } from 'react';

/**
 * Quick test component to verify Supabase connection
 */
export default function SupabaseConnectionTest() {
    const { session } = useSession();
    const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const testConnection = async () => {
        if (!session) {
            setStatus('error');
            setMessage('Please sign in first');
            return;
        }

        setStatus('testing');
        setMessage('Testing Supabase connection...');

        try {
            const supabase = createClerkSupabaseClient(session);

            // Simple query to test connection
            const { data, error } = await supabase
                .from('properties')
                .select('count')
                .limit(1);

            if (error) {
                // If table doesn't exist yet, that's expected
                if (error.code === '42P01') {
                    setStatus('success');
                    setMessage('✅ Supabase connected! (Tables not created yet - run schema.sql)');
                } else {
                    throw error;
                }
            } else {
                setStatus('success');
                setMessage('✅ Supabase connected and working!');
            }
        } catch (error) {
            setStatus('error');
            setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    return (
        <div className="neo-card">
            <h3 className="text-xl font-bold mb-4">Supabase Connection Test</h3>

            <button
                onClick={testConnection}
                disabled={status === 'testing' || !session}
                className="neo-button mb-4"
            >
                {status === 'testing' ? 'Testing...' : 'Test Connection'}
            </button>

            {!session && (
                <p className="text-muted-foreground mb-4">
                    Please sign in to test Supabase connection
                </p>
            )}

            {message && (
                <div className={`glass-card ${status === 'success' ? 'border-l-4 border-green-500' :
                        status === 'error' ? 'border-l-4 border-red-500' : ''
                    }`}>
                    <p className="text-sm">{message}</p>
                </div>
            )}

            <div className="mt-4 text-xs text-muted-foreground">
                <p>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL}</p>
                <p>Anon Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...</p>
            </div>
        </div>
    );
}
