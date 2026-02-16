import { config } from 'dotenv';
config();

import '@/ai/flows/personalize-prediction.ts';
import '@/ai/flows/offline-prediction-fallback.ts';