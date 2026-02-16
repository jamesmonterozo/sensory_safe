'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Sun,
  Users,
  Film,
  Layers,
  Palette,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAnalysis, getFeatureWeights, updateFeatureWeights } from '@/lib/storage';
import { submitFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { OfflinePredictionFallbackOutput } from '@/ai/flows/offline-prediction-fallback';
import type { PersonalizePredictionAdaptationInput } from '@/ai/flows/personalize-prediction';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';

const ScoreGauge = ({ score }: { score: number }) => {
  const percentage = Math.min(Math.max(score, 0), 10) * 10;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (percentage / 100) * circumference;

  const getColorStyle = (s: number): React.CSSProperties => {
    if (s <= 2) return { color: 'hsl(var(--chart-2))' };
    if (s <= 5) return { color: 'hsl(var(--chart-4))' };
    if (s <= 8) return { color: 'hsl(var(--chart-1))' };
    return { color: 'hsl(var(--destructive))' };
  };

  const colorStyle = getColorStyle(score);

  return (
    <div className="relative flex items-center justify-center">
      <svg className="h-48 w-48 -rotate-90 transform" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          strokeWidth="10"
          className="stroke-current text-muted"
          fill="transparent"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="stroke-current transition-all duration-1000 ease-out"
          style={colorStyle}
          fill="transparent"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold" style={colorStyle}>{score.toFixed(1)}</span>
        <span className="text-sm text-muted-foreground">/ 10</span>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, value }: { icon: React.ReactNode, title: string, value: string | number }) => (
  <Card className="flex-1 min-w-[120px]">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

const featureIcons = {
  brightness: <Sun className="h-4 w-4 text-muted-foreground" />,
  crowd_count: <Users className="h-4 w-4 text-muted-foreground" />,
  motion: <Film className="h-4 w-4 text-muted-foreground" />,
  clutter: <Layers className="h-4 w-4 text-muted-foreground" />,
  saturation: <Palette className="h-4 w-4 text-muted-foreground" />,
};

type AnalysisData = {
  id: string;
  result: OfflinePredictionFallbackOutput;
  timestamp: number;
}

export function ResultsDisplay() {
  const params = useParams();
  const { toast } = useToast();
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'submitting' | 'submitted'>('idle');

  useEffect(() => {
    if (params.id) {
      const data = getAnalysis(params.id as string);
      setAnalysis(data);
    }
    setIsLoading(false);
  }, [params.id]);

  const handleFeedback = async (isAccurate: boolean) => {
    if (!analysis) return;
    setFeedbackState('submitting');
    
    const feedbackInput: PersonalizePredictionAdaptationInput = {
      analysis_id: analysis.id,
      previous_features: analysis.result.features,
      predicted_label: analysis.result.label,
      user_feedback_accurate: isAccurate,
      current_feature_weights: getFeatureWeights(),
    };

    try {
      const { updated_feature_weights } = await submitFeedback(feedbackInput);
      updateFeatureWeights(updated_feature_weights);
      setFeedbackState('submitted');
      toast({
        title: "Feedback Submitted",
        description: "Thank you! Your feedback helps improve future predictions.",
      });
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Feedback Failed",
        description: "Could not submit your feedback. Please try again later.",
      });
      setFeedbackState('idle');
    }
  };
  
  const getLabelStyles = (label: string): React.CSSProperties => {
    switch (label) {
      case 'low':
        return { backgroundColor: 'hsla(var(--chart-2), 0.1)', color: 'hsl(var(--chart-2))', borderColor: 'hsla(var(--chart-2), 0.2)' };
      case 'moderate':
        return { backgroundColor: 'hsla(var(--chart-4), 0.1)', color: 'hsl(var(--chart-4))', borderColor: 'hsla(var(--chart-4), 0.2)' };
      case 'high':
        return { backgroundColor: 'hsla(var(--chart-1), 0.1)', color: 'hsl(var(--chart-1))', borderColor: 'hsla(var(--chart-1), 0.2)' };
      case 'risk':
        return { backgroundColor: 'hsla(var(--destructive), 0.1)', color: 'hsl(var(--destructive))', borderColor: 'hsla(var(--destructive), 0.2)' };
      default:
        return {};
    }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-2xl space-y-6">
        <Skeleton className="h-48 w-48 rounded-full mx-auto" />
        <Skeleton className="h-10 w-48 mx-auto" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-center">Analysis not found</h2>
          <p className="text-center text-muted-foreground">The requested analysis could not be found or has expired.</p>
        </CardContent>
      </Card>
    );
  }

  const { score, label, features } = analysis.result;
  const labelStyle = getLabelStyles(label);

  return (
    <div className="w-full max-w-2xl space-y-6 animate-in fade-in duration-500">
      <Card>
        <CardContent className="p-6 flex flex-col items-center gap-4">
          <h2 className="text-xl font-medium text-muted-foreground">Sensory Overload Forecast</h2>
          <ScoreGauge score={score} />
          <div className="px-4 py-1.5 rounded-full font-medium border capitalize" style={labelStyle}>
            {label} Risk
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sensory Features</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(features).map(([key, value]) => (
            <FeatureCard
              key={key}
              icon={featureIcons[key as keyof typeof featureIcons]}
              title={key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ')}
              value={typeof value === 'number' ? value.toFixed(1) : value}
            />
          ))}
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <h3 className="text-center font-medium mb-4">Was this prediction accurate?</h3>
          {feedbackState === 'submitted' ? (
            <div className="flex items-center justify-center gap-2 text-lg" style={{color: 'hsl(var(--chart-2))'}}>
              <CheckCircle />
              <p>Thank you for your feedback!</p>
            </div>
          ) : (
            <div className="flex justify-center gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleFeedback(true)}
                disabled={feedbackState === 'submitting'}
                className="flex-1"
              >
                {feedbackState === 'submitting' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ThumbsUp className="mr-2 h-4 w-4" />
                )}
                Accurate
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleFeedback(false)}
                disabled={feedbackState === 'submitting'}
                className="flex-1"
              >
                {feedbackState === 'submitting' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ThumbsDown className="mr-2 h-4 w-4" />
                )}
                Inaccurate
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
