'use client';

import { useSession } from '@clerk/nextjs';
import { createClerkSupabaseClient } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import ProjectCard from '@/components/dashboard/ProjectCard';
import { useRouter } from 'next/navigation';

interface Project {
    id: string;
    address: string;
    roof_area_m2: number;
    max_panels: number;
    annual_savings: number;
    created_at: string;
}

export default function DashboardPage() {
    const { session } = useSession();
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!session) {
            setLoading(false);
            return;
        }

        loadProjects();
    }, [session]);

    const loadProjects = async () => {
        if (!session) return;

        try {
            const supabase = createClerkSupabaseClient(session);

            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(12);

            if (error) throw error;

            setProjects(data || []);
        } catch (err) {
            console.error('Error loading projects:', err);
            setError(err instanceof Error ? err.message : 'Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    if (!session) {
        return (
            <div className="min-h-screen p-8 bg-background flex items-center justify-center">
                <div className="neo-card text-center max-w-md">
                    <h2 className="text-2xl font-bold mb-4 text-foreground">
                        Sign In Required
                    </h2>
                    <p className="text-muted-foreground mb-6">
                        Please sign in to view your dashboard
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="neo-button"
                    >
                        Go to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-5xl font-bold mb-2 text-gradient-ocean">
                                Your Projects
                            </h1>
                            <p className="text-lg text-muted-foreground">
                                Manage your roofing intelligence scans
                            </p>
                        </div>
                        <button
                            onClick={() => router.push('/')}
                            className="neo-button"
                        >
                            + New Scan
                        </button>
                    </div>

                    {/* Stats Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-card">
                            <div className="text-3xl font-bold text-gradient-ocean mb-2">
                                {projects.length}
                            </div>
                            <div className="text-sm text-muted-foreground">Total Scans</div>
                        </div>
                        <div className="glass-card">
                            <div className="text-3xl font-bold text-gradient-sunset mb-2">
                                {projects
                                    .reduce((sum, p) => sum + (p.annual_savings || 0), 0)
                                    .toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'USD',
                                        maximumFractionDigits: 0,
                                    })}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                Total Annual Savings
                            </div>
                        </div>
                        <div className="glass-card">
                            <div className="text-3xl font-bold text-gradient-ocean mb-2">
                                {projects.reduce((sum, p) => sum + (p.max_panels || 0), 0)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                Total Solar Panels
                            </div>
                        </div>
                    </div>
                </div>

                {/* Projects Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="neo-card animate-pulse">
                                <div className="h-32 bg-surface rounded"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="neo-card text-center">
                        <div className="text-sunset text-5xl mb-4">⚠️</div>
                        <h3 className="text-xl font-bold mb-2 text-foreground">
                            Error Loading Projects
                        </h3>
                        <p className="text-muted-foreground mb-6">{error}</p>
                        <button onClick={loadProjects} className="neo-button">
                            Try Again
                        </button>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="neo-card text-center">
                        <div className="text-5xl mb-6">🏠</div>
                        <h3 className="text-2xl font-bold mb-4 text-foreground">
                            No Projects Yet
                        </h3>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            Start by scanning your first property to see solar potential,
                            roof measurements, and Florida code compliance.
                        </p>
                        <button
                            onClick={() => router.push('/')}
                            className="neo-button"
                        >
                            Scan Your First Property
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                id={project.id}
                                address={project.address || 'Unknown Address'}
                                roofArea={project.roof_area_m2}
                                maxPanels={project.max_panels}
                                annualSavings={project.annual_savings}
                                createdAt={project.created_at}
                                status="complete"
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
