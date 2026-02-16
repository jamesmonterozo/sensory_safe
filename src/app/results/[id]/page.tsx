import { Header } from "@/components/header";
import { ResultsDisplay } from "@/components/results-display";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ResultPage() {
    return (
        <div className="flex flex-col items-center min-h-screen p-4">
            <Header showBackButton={true} />
            <main className="flex-grow flex flex-col justify-center items-center w-full py-8">
                <ResultsDisplay />
                <Button asChild variant="accent" className="mt-8">
                  <Link href="/capture">Analyze Another Scene</Link>
                </Button>
            </main>
        </div>
    );
}
