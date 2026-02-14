export default function HomePage() {
    return (
        <main className="min-h-screen p-8">
            <div className="max-w-7xl mx-auto">
                {/* Hero Section */}
                <div className="neo-card mb-8 text-center">
                    <h1 className="text-6xl font-bold mb-4 text-gradient-ocean">
                        AeroScopeHQ
                    </h1>
                    <p className="text-xl text-muted-foreground mb-6">
                        Florida Roofing Intelligence Platform
                    </p>
                    <p className="text-lg max-w-2xl mx-auto">
                        Instant, insurance-grade roof measurements with Florida code compliance built-in.
                        Powered by Google Solar API and 3D visualization.
                    </p>
                </div>

                {/* Feature Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Obra Precision Engine */}
                    <div className="neo-card">
                        <div className="text-4xl mb-4">🎯</div>
                        <h3 className="text-xl font-bold mb-2">Obra Precision Engine</h3>
                        <p className="text-muted-foreground">
                            Historical weather damage analysis with Damage Probability Scores
                        </p>
                    </div>

                    {/* Performance-First UI */}
                    <div className="neo-card">
                        <div className="text-4xl mb-4">⚡</div>
                        <h3 className="text-xl font-bold mb-2">Performance-First UI</h3>
                        <p className="text-muted-foreground">
                            Instant load times with Server/Client component architecture
                        </p>
                    </div>

                    {/* Agentic Proposals */}
                    <div className="neo-card">
                        <div className="text-4xl mb-4">📝</div>
                        <h3 className="text-xl font-bold mb-2">Agentic Proposals</h3>
                        <p className="text-muted-foreground">
                            AI-powered persuasive proposals with local Florida statistics
                        </p>
                    </div>
                </div>

                {/* Status Badge */}
                <div className="mt-8 text-center">
                    <div className="inline-block glass-card">
                        <p className="text-sm text-muted-foreground">
                            🚀 Project Initialized • Agent Orchestration Active
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
