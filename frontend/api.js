// Where the backend is. The CI build sets VITE_API_URL (from the EC2_HOST variable on GitHub);
// on your laptop it falls back to the backend running locally.
export const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
