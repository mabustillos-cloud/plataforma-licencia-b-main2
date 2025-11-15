<template>
  <footer class="app-footer">
    <div class="footer-content">
      <!-- Sección de información de actualización normativa -->
      <div class="update-indicator-section">
        <div class="update-indicator">
          <div class="indicator-header">
            <span class="verification-badge">✅</span>
            <h3>Contenido Actualizado y Verificado</h3>
          </div>
          <p class="indicator-text">
            Todo nuestro material de estudio está actualizado según la <strong>normativa vigente de Julio 2024</strong> 
            y basado en fuentes oficiales de CONASET. Garantizamos la exactitud y confiabilidad de la información.
          </p>
        </div>
      </div>

      <!-- Sección de referencias oficiales -->
      <div class="references-section">
        <div class="references-header">
          <h4>Fuentes Oficiales y Referencias</h4>
          <p class="references-subtitle">Nuestro contenido se basa en material oficial y plataformas validadas</p>
        </div>
        
        <div class="references-grid">
          <!-- Fuente Oficial Principal -->
          <div class="reference-card official">
            <div class="reference-badge">OFICIAL</div>
            <h5>Libro del Nuevo Conductor - CONASET</h5>
            <p class="reference-role">Fuente Primaria y Oficial</p>
            <p class="reference-description">
              Toda la información técnica, normativas, definiciones y conceptos de seguridad vial 
              se extraen directamente del manual oficial actualizado a Julio 2024.
            </p>
            <a 
              href="https://www.conaset.cl/libro-del-nuevo-conductor-clase-b/" 
              target="_blank" 
              rel="noopener noreferrer"
              class="reference-link"
            >
              📚 Ver fuente oficial
            </a>
          </div>

          <!-- Practicatest -->
          <div class="reference-card validated">
            <div class="reference-badge">VALIDADO</div>
            <h5>Practicatest.cl</h5>
            <p class="reference-role">Referencia de Preguntas y Formato</p>
            <p class="reference-description">
              Utilizado para entender el formato y estilo de preguntas del examen teórico real, 
              identificando temas recurrentes y forma de evaluación.
            </p>
            <div class="reference-links">
              <a 
                href="https://www.practicatest.cl/clase-b/examenes-teoricos/" 
                target="_blank" 
                rel="noopener noreferrer"
                class="reference-link"
              >
                📝 Banco de exámenes
              </a>
              <a 
                href="https://www.practicatest.cl/clase-b/test-dificil/" 
                target="_blank" 
                rel="noopener noreferrer"
                class="reference-link"
              >
                🎯 Test difícil
              </a>
            </div>
          </div>

          <!-- El Buen Conductor -->
          <div class="reference-card validated">
            <div class="reference-badge">VALIDADO</div>
            <h5>El Buen Conductor</h5>
            <p class="reference-role">Referencia de Temas Clave</p>
            <p class="reference-description">
              Fuente complementaria para validar temas importantes y asegurar que el contenido 
              esté enfocado en lo que realmente se evalúa.
            </p>
            <a 
              href="https://elbuenconductor.cl/donde-encontrar-todas-las-preguntas-oficiales/" 
              target="_blank" 
              rel="noopener noreferrer"
              class="reference-link"
            >
              🔍 Ver preguntas oficiales
            </a>
          </div>
        </div>
      </div>

      <!-- Información de copyright y desarrollo -->
      <div class="footer-bottom">
        <div class="footer-info">
          <p>&copy; 2024 Sistema de Aprendizaje para Licencia Clase B. Todos los derechos reservados.</p>
          <p class="disclaimer">
            Este material es educativo y se basa en fuentes oficiales. Para información legal completa, 
            consulte siempre los documentos oficiales de CONASET.
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: linear-gradient(135deg, #2c3e50, #34495e);
  color: white;
  margin-top: auto;
  border-top: 4px solid #3498db;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Sección de indicador de actualización */
.update-indicator-section {
  background: rgba(52, 152, 219, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(52, 152, 219, 0.3);
  backdrop-filter: blur(10px);
}

.update-indicator {
  text-align: center;
}

.indicator-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.verification-badge {
  font-size: 2rem;
  animation: pulse 2s infinite;
}

.indicator-header h3 {
  color: #2ecc71;
  font-size: 1.5rem;
  margin: 0;
}

.indicator-text {
  font-size: 1.1rem;
  line-height: 1.6;
  color: #ecf0f1;
  max-width: 800px;
  margin: 0 auto;
}

.indicator-text strong {
  color: #2ecc71;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

/* Sección de referencias */
.references-section {
  margin-bottom: 2rem;
}

.references-header {
  text-align: center;
  margin-bottom: 2rem;
}

.references-header h4 {
  font-size: 1.8rem;
  color: #3498db;
  margin-bottom: 0.5rem;
}

.references-subtitle {
  color: #bdc3c7;
  font-size: 1.1rem;
}

.references-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.reference-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  position: relative;
  backdrop-filter: blur(5px);
}

.reference-card:hover {
  transform: translateY(-5px);
  border-color: rgba(52, 152, 219, 0.5);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.reference-card.official {
  border-left: 4px solid #2ecc71;
}

.reference-card.validated {
  border-left: 4px solid #f39c12;
}

.reference-badge {
  position: absolute;
  top: -10px;
  right: 1rem;
  background: #3498db;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  text-transform: uppercase;
}

.reference-card.official .reference-badge {
  background: #2ecc71;
}

.reference-card.validated .reference-badge {
  background: #f39c12;
}

.reference-card h5 {
  color: #3498db;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  margin-top: 0.5rem;
}

.reference-role {
  color: #95a5a6;
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.reference-description {
  color: #ecf0f1;
  line-height: 1.5;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}

.reference-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(52, 152, 219, 0.2);
  color: #3498db;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  border: 1px solid rgba(52, 152, 219, 0.3);
}

.reference-link:hover {
  background: rgba(52, 152, 219, 0.3);
  color: #2980b9;
  transform: translateY(-2px);
}

.reference-links {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* Footer inferior */
.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1.5rem;
  text-align: center;
}

.footer-info p {
  margin-bottom: 0.5rem;
  color: #bdc3c7;
}

.disclaimer {
  font-size: 0.9rem;
  font-style: italic;
  color: #95a5a6 !important;
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.4;
}

/* Responsive */
@media (max-width: 768px) {
  .footer-content {
    padding: 1.5rem 1rem;
  }

  .indicator-header {
    flex-direction: column;
    text-align: center;
    gap: 0.5rem;
  }

  .indicator-header h3 {
    font-size: 1.3rem;
  }

  .indicator-text {
    font-size: 1rem;
  }

  .references-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .reference-card {
    padding: 1.25rem;
  }

  .references-header h4 {
    font-size: 1.5rem;
  }

  .reference-links {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .update-indicator-section {
    padding: 1rem;
  }

  .reference-card {
    padding: 1rem;
  }

  .reference-badge {
    position: static;
    display: inline-block;
    margin-bottom: 0.5rem;
  }
}
</style>