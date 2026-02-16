'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface ProjectCardProps {
    id: string;
    address: string;
    roofArea?: number;
    maxPanels?: number;
    annualSavings?: number;
    createdAt: string;
    status?: 'analyzing' | 'complete' | 'error';
}

export default function ProjectCard({
    id,
    address,
    roofArea,
    maxPanels,
    annualSavings,
    createdAt,
    status = 'complete',
}: ProjectCardProps) {
    const router = useRouter();
    const [isHovered, setIsHovered] = useState(false);

    const handleClick = () => {
        router.push(`/property/${id}`);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const statusColors = {
        analyzing: 'border-l-4 border-ocean',
        complete: 'border-l-4 border-palm',
        error: 'border-l-4 border-sunset',
    };

    const statusLabels = {
        analyzing: '🔄 Analyzing',
        complete: '✅ Complete',
        error: '❌ Error',
    };

    return (
        <div
            className={`neo-card cursor-pointer ${statusColors[status]} ${isHovered ? 'scale-105' : ''
                } transition-all duration-300`}
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Status Badge */}
            <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-medium text-muted-foreground">
                    {statusLabels[status]}
                </span>
                <span className="text-xs text-muted-foreground">
                    {formatDate(createdAt)}
                </span>
            </div>

            {/* Address */}
            <h3 className="text-xl font-bold mb-4 text-foreground">{address}</h3>

            {/* Stats Grid */}
            {status === 'complete' && (
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gradient-ocean">
                            {roofArea ? `${roofArea.toFixed(0)}` : '—'}
                        </div>
                        <div className="text-xs text-muted-foreground">m² Roof</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gradient-ocean">
                            {maxPanels || '—'}
                        </div>
                        <div className="text-xs text-muted-foreground">Max Panels</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gradient-sunset">
                            {annualSavings ? `$${annualSavings.toLocaleString()}` : '—'}
                        </div>
                        <div className="text-xs text-muted-foreground">Annual Savings</div>
                    </div>
                </div>
            )}

            {status === 'analyzing' && (
                <div className="py-8 text-center">
                    <div className="animate-pulse text-muted-foreground">
                        Analyzing solar potential...
                    </div>
                </div>
            )}

            {/* View Details Button */}
            <div className="mt-4 pt-4 border-t border-border">
                <button className="text-sm text-ocean hover:text-ocean-light transition-colors font-medium">
                    View Details →
                </button>
            </div>
        </div>
    );
}
