import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import AddressSearch from '@/components/search/AddressSearch';

export default function HomePage() {
    return (
        <main className="min-h-screen p-8 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Auth Section */}
                <div className="flex justify-between items-center mb-8">
                    <SignedIn>
                        <Link href="/dashboard" className="neo-button">
                            📊 Dashboard
                        </Link>
                    </SignedIn>
                    <div className="ml-auto">
                        <SignedOut>
                            <SignInButton mode="modal">
                                <button className="neo-button">Sign In</button>
                            </SignInButton>
                        </SignedOut>
                        <SignedIn>
                            <UserButton afterSignOutUrl="/" />
                        </SignedIn>
                    </div>
                </div>

                {/* Hero Section */}
                <div className="neo-card mb-12 text-center">
                    <h1 className="text-7xl font-bold mb-6 text-gradient-ocean">
                        AeroScopeHQ
                    </h1>
                    <p className="text-2xl text-foreground mb-4 font-semibold">
                        Florida Roofing Intelligence Platform
                    </p>
                    <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                        Instant, insurance-grade roof measurements with Florida code compliance built-in.
                        Powered by Google Solar API and 3D visualization.
                    </p>
                </div>

                {/* Address Search */}
                <div className="max-w-2xl mx-auto mb-12">
                    <AddressSearch />
                </div>

                {/* Feature Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {/* Obra Precision Engine */}
                    <div className="neo-card hover:scale-105 transition-transform">
                        <div className="text-5xl mb-6">🎯</div>
                        <h3 className="text-2xl font-bold mb-3 text-foreground">Obra Precision Engine</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            Historical weather damage analysis with Damage Probability Scores
                        </p>
                    </div>

                    {/* Performance-First UI */}
                    <div className="neo-card hover:scale-105 transition-transform">
                        <div className="text-5xl mb-6">⚡</div>
                        <h3 className="text-2xl font-bold mb-3 text-foreground">Performance-First UI</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            Instant load times with Server/Client component architecture
                        </p>
                    </div>

                    {/* Agentic Proposals */}
                    <div className="neo-card hover:scale-105 transition-transform">
                        <div className="text-5xl mb-6">📝</div>
                        <h3 className="text-2xl font-bold mb-3 text-foreground">Agentic Proposals</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            AI-powered persuasive proposals with local Florida statistics
                        </p>
                    </div>
                </div>

                {/* Status Badge */}
                <div className="text-center">
                    <div className="inline-block glass-card">
                        <p className="text-sm text-muted-foreground font-medium">
                            🚀 Clerk Auth Active • Google Solar API Ready • Supabase Connected
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
