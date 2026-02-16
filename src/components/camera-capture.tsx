'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, RotateCcw, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { analyzeImage } from '@/app/actions';
import { saveAnalysis } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function CameraCapture() {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraReady(true);
          setError(null);
        }
      } catch (err) {
        console.error("Error accessing camera: ", err);
        setError("Could not access the camera. Please check permissions and try again.");
        setIsCameraReady(false);
      }
    } else {
      setError("Camera not supported on this device.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleAnalyze = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    try {
      const result = await analyzeImage(capturedImage);
      const analysisId = saveAnalysis(result);
      if (analysisId) {
        router.push(`/results/${analysisId}`);
      } else {
        throw new Error("Failed to save analysis.");
      }
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: err instanceof Error ? err.message : "An unknown error occurred.",
      });
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg">
      <CardContent className="p-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-muted">
          {error && (
             <div className="flex h-full items-center justify-center p-4">
                <Alert variant="destructive">
                    <AlertTitle>Camera Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
             </div>
          )}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full object-cover transition-opacity ${capturedImage || !isCameraReady || error ? 'opacity-0' : 'opacity-100'}`}
          />
          <canvas ref={canvasRef} className="hidden" />
          {capturedImage && (
            <img src={capturedImage} alt="Captured scene" className="absolute inset-0 h-full w-full object-cover" />
          )}
          {!isCameraReady && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="sr-only">Starting camera...</p>
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-center gap-4">
          {capturedImage ? (
            <>
              <Button variant="outline" onClick={handleRetake} disabled={isProcessing}>
                <RotateCcw className="mr-2" />
                Retake
              </Button>
              <Button variant="accent" onClick={handleAnalyze} disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="mr-2" />
                    Analyze
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button size="lg" onClick={handleCapture} disabled={!isCameraReady || isProcessing}>
              <Camera className="mr-2" />
              Capture
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
