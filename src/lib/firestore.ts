import { Firestore } from "@google-cloud/firestore";

let dbInstance: Firestore | null = null;

/**
 * Inicializa Firestore solo cuando se necesita en tiempo de ejecución.
 */
export function getFirestore(): Firestore {
  if (!dbInstance) {
    dbInstance = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined,
    });
  }
  return dbInstance;
}
