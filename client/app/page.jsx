"use client";
import Controller from "./components/Controller";
import Display from "./components/Display";

export default function Home() {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[320px_1fr]">
            <aside className="border-r border-border bg-surface">
                <Controller />
            </aside>
            <main className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
                <Display label="Display 1" />
                <Display label="Display 2" />
            </main>
        </div>
    );
}