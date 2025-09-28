import { config } from 'dotenv';
config();

import '@/ai/flows/diagnose-plant-disease.ts';
import '@/ai/flows/recommend-treatment.ts';