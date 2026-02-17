import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "AeroScopeHQ - Florida Roofing Intelligence",
    description: "Instant, insurance-grade roof measurements with Florida code compliance built-in. Powered by Google Solar API and 3D visualization.",
    keywords: ["roofing", "Florida", "solar", "3D visualization", "building codes", "hurricane", "compliance"],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <ClerkProvider>
            <html lang="en">
                <head>
                    <link rel="preconnect" href="https://fonts.googleapis.com" />
                    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                    <link
                        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
                        rel="stylesheet"
                    />
                </head>
                <body className="antialiased" suppressHydrationWarning>
                    {children}
                </body>
            </html>
        </ClerkProvider>
    );
}
