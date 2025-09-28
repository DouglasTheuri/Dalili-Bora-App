'use server';

import {
  diagnosePlantDisease,
  type DiagnosePlantDiseaseOutput,
} from '@/ai/flows/diagnose-plant-disease';
import {z} from 'zod';

const fileToDataUri = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
};

const diagnosisSchema = z.object({
  plantPhoto: z
    .instanceof(File)
    .refine(file => file.size > 0, 'An image of the plant is required.')
    .refine(
      file => file.size < 4 * 1024 * 1024,
      'Image size must be less than 4MB.'
    ),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters.')
    .optional(),
});

export type FormState = {
  success: boolean;
  data: DiagnosePlantDiseaseOutput | null;
  error: string | null;
  fieldErrors?: {
    plantPhoto?: string[];
    description?: string[];
  };
};

export async function getDiagnosis(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // This is a dummy action to reset the form state, do not process.
  if (formData.get('__action__') === 'reset') {
    return {success: false, data: null, error: null};
  }

  const validatedFields = diagnosisSchema.safeParse({
    plantPhoto: formData.get('plantPhoto'),
    description: formData.get('description'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      data: null,
      error: 'Invalid input. Please check the fields.',
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const {plantPhoto, description} = validatedFields.data;

  try {
    const photoDataUri = await fileToDataUri(plantPhoto);
    const result = await diagnosePlantDisease({photoDataUri, description: description || 'No description provided.'});

    if (!result) {
      return {
        success: false,
        data: null,
        error: 'The AI model did not return a valid response. Please try again.',
      };
    }

    return {success: true, data: result, error: null};
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      success: false,
      data: null,
      error: `An error occurred during diagnosis: ${errorMessage}`,
    };
  }
}
