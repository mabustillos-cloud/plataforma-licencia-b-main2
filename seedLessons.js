// Archivo: seedLessons.js

// --- INICIO DE CAMBIOS ---
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs'; // Importamos el módulo 'fs' para leer archivos
import path from 'path'; // Importamos 'path' para construir rutas
import { fileURLToPath } from 'url'; // Para obtener la ruta del directorio actual

// 1. Importa tus datos (la "bodega") - ESTA LÍNEA QUEDA IGUAL
import { lessonData } from './lessonContent.js'; 

// 2. Lee tu clave secreta usando fs
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
// --- FIN DE CAMBIOS ---


// 3. Inicializa la app de Firebase Admin - ESTO QUEDA IGUAL
initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();
const collectionRef = db.collection('lessonContent');

// 4. Función asíncrona para subir los datos - ESTO QUEDA IGUAL
async function uploadLessons() {
  console.log('Iniciando subida de lecciones a la colección "lessonContent"...');
  
  const batch = db.batch();

  for (const lesson of lessonData) {
    try {
      const docId = lesson.id.toString();
      const docRef = collectionRef.doc(docId);
      
      const dataToUpload = {
        htmlContent: lesson.htmlContent
      };
      batch.set(docRef, dataToUpload);
      console.log(`  > Preparando Lección ${docId}...`);

    } catch (error) {
      console.error(`❌ Error al PREPARAR la lección ${lesson.id}:`, error);
    }
  }

  try {
    await batch.commit();
    console.log('----------------------------------------------------');
    console.log('✅ ¡ÉXITO! Se subieron todas las 27 lecciones a Firebase.');
    console.log('----------------------------------------------------');
  } catch (error) {
    console.error('❌ ERROR FATAL al enviar el paquete a Firebase:', error);
  }
}

// 5. Ejecuta la función - ESTO QUEDA IGUAL
uploadLessons();