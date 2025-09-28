'use client';

import {useState, useRef, useEffect} from 'react';
import {useActionState} from 'react';
import Image from 'next/image';
import {Sprout, UploadCloud, AlertCircle, Camera, X} from 'lucide-react';

import {getDiagnosis, type FormState} from '@/lib/actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Label} from '@/components/ui/label';
import {Textarea} from '@/components/ui/textarea';
import {useToast} from '@/hooks/use-toast';
import {SubmitButton} from '@/components/app/submit-button';
import {DiagnosisResult} from '@/components/app/diagnosis-result';
import {Button} from '@/components/ui/button';
import {Alert, AlertTitle, AlertDescription} from '@/components/ui/alert';

const initialState: FormState = {
  success: false,
  data: null,
  error: null,
  fieldErrors: {},
};

export default function Home() {
  const [state, formAction] = useActionState(getDiagnosis, initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const {toast} = useToast();
  const [showResult, setShowResult] = useState(false);

  const [takingPhoto, setTakingPhoto] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<
    boolean | undefined
  >(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (takingPhoto) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {facingMode: 'environment'},
          });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description:
              'Please enable camera permissions in your browser settings to use this app.',
          });
        }
      };

      getCameraPermission();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [takingPhoto, toast]);

  useEffect(() => {
    if (state.success && state.data) {
      setShowResult(true);
    }
    if (state.error && !state.fieldErrors) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: state.error,
      });
    }
  }, [state, toast]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImagePreview(dataUrl);
        setTakingPhoto(false);

        // Convert data URL to File and set it in the form
        fetch(dataUrl)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], 'photo.jpg', {type: 'image/jpeg'});
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            if (fileInputRef.current) {
              fileInputRef.current.files = dataTransfer.files;
            }
          });
      }
    }
  };

  const handleReset = () => {
    setShowResult(false);
    setImagePreview(null);
    setTakingPhoto(false);
    formRef.current?.reset();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    // A slight delay to allow CSS transitions
    setTimeout(() => {
      // Reset useFormState by re-invoking it with a dummy action
      formAction(new FormData());
    }, 100);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Sprout className="h-7 w-7 text-primary" />
            <h1 className="font-headline text-2xl font-bold text-foreground">
              Dalili Bora
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
          {showResult ? (
            state.data && (
              <DiagnosisResult result={state.data} onReset={handleReset} />
            )
          ) : (
            <Card className="shadow-lg">
              <form ref={formRef} action={formAction}>
                <CardHeader>
                  <CardTitle className="font-headline text-3xl">
                    Your Crop Doctor
                  </CardTitle>
                  <CardDescription>
                    Upload a photo of your plant and describe its symptoms to get
                    a diagnosis.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="plantPhoto">Plant Photo</Label>
                    <div className="space-y-2">
                      {takingPhoto ? (
                        <div className="space-y-2">
                          <div className="relative">
                            <video
                              ref={videoRef}
                              className="w-full aspect-video rounded-md bg-muted"
                              autoPlay
                              muted
                            />
                            {imagePreview && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                <Image
                                  src={imagePreview}
                                  alt="Captured preview"
                                  layout="fill"
                                  objectFit="contain"
                                  className="rounded-md"
                                />
                              </div>
                            )}
                          </div>
                          {hasCameraPermission === false && (
                            <Alert variant="destructive">
                              <AlertTitle>Camera Access Required</AlertTitle>
                              <AlertDescription>
                                Please allow camera access to use this feature.
                              </AlertDescription>
                            </Alert>
                          )}
                          <div className="flex justify-center gap-2">
                            <Button
                              type="button"
                              onClick={handleTakePhoto}
                              disabled={!hasCameraPermission}
                            >
                              <Camera className="mr-2 h-4 w-4" />
                              Capture
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setTakingPhoto(false)}
                            >
                              <X className="mr-2 h-4 w-4" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div
                            className="relative flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-input bg-muted/50 p-4 hover:border-primary transition-colors aspect-video"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            {imagePreview ? (
                              <Image
                                src={imagePreview}
                                alt="Plant preview"
                                fill
                                className="object-contain rounded-md"
                              />
                            ) : (
                              <div className="text-center text-muted-foreground">
                                <UploadCloud className="mx-auto h-12 w-12" />
                                <p className="mt-2 font-semibold">
                                  Click to upload or drag & drop
                                </p>
                                <p className="text-xs">PNG, JPG, or WEBP</p>
                              </div>
                            )}
                          </div>
                          <div className="flex justify-center">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setTakingPhoto(true)}
                            >
                              <Camera className="mr-2 h-4 w-4" />
                              Take Photo
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                    <canvas ref={canvasRef} className="hidden" />
                    <input
                      ref={fileInputRef}
                      id="plantPhoto"
                      name="plantPhoto"
                      type="file"
                      className="sr-only"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleImageChange}
                    />
                    {state.fieldErrors?.plantPhoto && (
                      <p className="flex items-center gap-1 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4" />{' '}
                        {state.fieldErrors.plantPhoto[0]}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">
                      Description of Symptoms & Conditions (Optional)
                    </Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="e.g., 'The leaves are turning yellow and have brown spots. The plant is indoors and gets indirect sunlight.'"
                      rows={4}
                    />
                    {state.fieldErrors?.description && (
                      <p className="flex items-center gap-1 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4" />{' '}
                        {state.fieldErrors.description[0]}
                      </p>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <SubmitButton />
                </CardFooter>
              </form>
            </Card>
          )}
        </div>
      </main>

      <footer className="py-6 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>Powered by Neo Fanisi</p>
        </div>
      </footer>
    </div>
  );
}
