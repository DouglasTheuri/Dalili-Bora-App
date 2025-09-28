'use client';

import {useState, useEffect} from 'react';
import type {DiagnosePlantDiseaseOutput} from '@/ai/flows/diagnose-plant-disease';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Progress} from '@/components/ui/progress';
import {Button} from '@/components/ui/button';
import {
  Leaf,
  Microscope,
  Sparkles,
  CheckCircle2,
  ListChecks,
  RefreshCw,
} from 'lucide-react';

type DiagnosisResultProps = {
  result: DiagnosePlantDiseaseOutput;
  onReset: () => void;
};

export function DiagnosisResult({result, onReset}: DiagnosisResultProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  const diagnosis = result.diseaseDiagnosis;

  if (!diagnosis) {
    return (
      <Card className="text-center shadow-lg animate-in fade-in-50">
        <CardHeader>
          <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
            <CheckCircle2 className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl mt-4">
            Plant Appears Healthy!
          </CardTitle>
          <CardDescription>
            Our AI analysis did not detect any signs of disease. Keep up the
            great work!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Continue to monitor your plant for any changes and ensure it has
            proper water, light, and nutrients.
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={onReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Diagnose Another Plant
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const confidencePercentage = Math.round(diagnosis.confidenceLevel * 100);

  return (
    <div className="space-y-8 animate-in fade-in-50">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-3xl flex items-center gap-2">
                <Microscope className="h-7 w-7 text-accent" />
                Diagnosis Result
              </CardTitle>
              <CardDescription>
                Based on the provided image and description.
              </CardDescription>
            </div>
            <Badge variant="destructive" className="text-lg">
              {diagnosis.diseaseName}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center font-medium">
              <span>Confidence Level</span>
              <span className="text-primary font-bold">
                {confidencePercentage}%
              </span>
            </div>
            <Progress value={confidencePercentage} aria-label={`${confidencePercentage}% confidence`} />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Reasoning
            </h3>
            <p className="text-muted-foreground text-sm bg-muted/50 p-3 rounded-md border">
              {diagnosis.reasoning}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl flex items-center gap-2">
            <ListChecks className="h-7 w-7 text-primary" />
            Treatment Plan
          </CardTitle>
          <CardDescription>
            Recommended steps to help your plant recover.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {diagnosis.treatmentRecommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3">
                <Leaf className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                <span className="text-sm">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button onClick={onReset} variant="outline" size="lg">
          <RefreshCw className="mr-2 h-4 w-4" />
          Start New Diagnosis
        </Button>
      </div>
    </div>
  );
}
