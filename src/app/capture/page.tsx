import { CameraCapture } from "@/components/camera-capture";
import { Header } from "@/components/header";

export default function CapturePage() {
  return (
    <div className="flex flex-col items-center min-h-screen p-4">
      <Header showBackButton={true} />
      <main className="flex-grow flex flex-col justify-center items-center w-full">
        <h1 className="text-2xl font-headline text-center mb-2">Analyze Your Environment</h1>
        <p className="text-muted-foreground text-center mb-6 max-w-md">
          Point your camera at the scene you want to analyze and capture a photo.
        </p>
        <CameraCapture />
      </main>
    </div>
  );
}
