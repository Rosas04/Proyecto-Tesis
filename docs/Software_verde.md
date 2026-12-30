# Software verde en FrontMind

Evaluación del cumplimiento de la lista de verificación *TI2_S11 Checklist Ingeniería de software verde* (46 ítems, 6 fases) para el **software en producción** de FrontMind.

**Audiencia:** comité de tesis y equipo de desarrollo.
**Meta:** apego mínimo del **80 %**.
**Versión:** 1.1 (13 de diciembre de 2026).

---

## 1. Alcance

Se evalúa solo el software que corre en producción:

| Componente | Ubicación | Despliegue |
|---|---|---|
| Frontend (React + Vite) | [Front/](../Front/) | Render, sitio estático ([render.yaml](../render.yaml)) |
| Backend (FastAPI + Playwright) | [frontmind-agents/](../frontmind-agents/) | Hugging Face Spaces, región Estados Unidos (imagen Docker en [Dockerfile](../frontmind-agents/Dockerfile)) |
| Base de datos y autenticación | [supabase/](../supabase/) | Supabase |

Quedan fuera del alcance el experimento del artículo ([experimento-articulo/](../experimento-articulo/)) y los scripts de desarrollo, porque no corren en producción.

## 2. Método, escala y verificación

- Se revisaron el código, la documentación, la configuración de despliegue y las pruebas del repositorio.
- **Sí:** cumple con evidencia. **Parcial:** cumple de forma incompleta o sin evidencia de uso (cuenta como 0,5). **No:** no hay evidencia. **No aplica:** el ítem no corresponde al software.
- **Apego** = (Sí + 0,5 × Parcial) / ítems aplicables.
- **Verificación ejecutada el 13/12/2026:**
  - Pruebas del backend: `pytest` → **89 aprobadas, 0 fallidas** (antes de los cambios de la v1.1: 83).
  - Build del frontend: `npm run build` → **correcto**.
  - Medición CodeCarbon de prueba: con `FRONTMIND_MEASURE_ENERGY=1` se generó `data/emissions.csv` con registros de energía y emisiones estimadas.
- **Lo que no se verificó:** consumo real en producción, carga a escala y compresión de los archivos estáticos en Render.

### 2.1 Alineación de objetivos

| Objetivo ambiental | Objetivo del proyecto al que se vincula | Cómo se mide |
|---|---|---|
| Reducir el consumo de CPU, memoria y transferencia de cada auditoría (eficiencia de recursos) | La auditoría ISO/IEC 25010 debe responder con rapidez y costo razonable. La eficiencia de desempeño es una característica de la propia norma que el sistema evalúa. | Tiempo y energía por evaluación ([docs/mediciones](mediciones/README.md)). |
| Documentar prácticas de sostenibilidad | El proyecto ya documenta su evaluación ISO en `docs/`. | Este archivo y su historial de cambios. |

### 2.2 Impactos por fase

| Fase | Impacto identificado | Dato disponible |
|---|---|---|
| Desarrollo | Ejecutar pruebas y construir el frontend consume energía. La medición con CodeCarbon activada por defecto habría llevado la suite de 14 s a 392 s. | Suite de 89 pruebas en 5 s con la medición desactivada. |
| Operación | Cada evaluación ISO de una página de 200 secciones consume ~9,0 × 10⁻⁷ kWh (estimación). Las capturas con Playwright son más pesadas, pero no se han medido. | [linea_base_sintetica-200-secciones-optimizado.json](mediciones/linea_base_sintetica-200-secciones-optimizado.json). |
| Desecho y reuso | Las capturas y los ZIP temporales se eliminan ([main.py:237](../frontmind-agents/main.py)). El historial se conserva en Supabase y no hay política de retiro. | Código de limpieza; sin política documentada. |

## 3. Resumen

| Resultado | Ítems (v1.0) | Ítems (v1.1) | Ítems (v1.2) |
|---|---|---|---|
| Sí | 1 | 3 | 11 |
| Parcial | 12 | 16 | 12 |
| No | 29 | 23 | 19 |
| No aplica | 4 | 4 | 4 |
| **Total** | **46** | **46** | **46** |

**Apego v1.0: ~17 %. Apego v1.1: ~26 %** (11 / 42). **Apego v1.2: ~40 %** (17 / 42: 11 Sí + 12 Parciales × 0,5). Meta: 80 %.

## 4. Evaluación por fase

### Fase 1: Planificación y diseño (10 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Objetivos de sostenibilidad alineados con el proyecto | **Sí** | Alineación explícita en la sección 2.1: cada objetivo ambiental se vincula con un objetivo del proyecto. |
| 2 | Impactos ambientales en desarrollo, operación y desecho | **Sí** | Análisis por fase en la sección 2.2, con datos de [docs/mediciones](mediciones/README.md). |
| 3 | Impacto ambiental evaluado durante la planificación | No | Sin evidencia. |
| 4 | Objetivos y prácticas de sostenibilidad documentados | **Sí** | Este archivo ([Software_verde.md](Software_verde.md)). |
| 5 | Diseño energéticamente eficiente desde el inicio | Parcial | Bloqueo de trackers en capturas ([screenshot_worker_impl.py:44](../frontmind-agents/services/screenshot_worker_impl.py)). Sin justificación documentada. |
| 6 | Estándares de codificación sostenible | No | ESLint presente, sin reglas de eficiencia. |
| 7 | Impacto energético del lenguaje o framework considerado | No | Sin análisis documentado. |
| 8 | Hardware e infraestructura con eficiencia y energía renovable | No | Render (plan free) y Hugging Face sin criterio ambiental. |
| 9 | Decisiones arquitectónicas para reducir emisiones | Parcial | Un solo worker y captura en proceso aislado, sin justificación de emisiones. |
| 10 | Escalabilidad para evitar sobreaprovisionamiento | Parcial | Un worker, rate limiting, semáforo de capturas y `max_pages` ≤ 50 ([main.py:98](../frontmind-agents/main.py)). |

### Fase 2: Desarrollo (11 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Algoritmos y estructuras eficientes | Parcial | Filtros y paginación en el cliente; sin análisis de complejidad. |
| 2 | Algoritmos de alto rendimiento y bajo consumo elegidos | No | No se documentó la elección. |
| 3 | Código optimizado para rendimiento | **Sí** | Optimización medida: la mediana bajó 59 % y la energía por evaluación 65 % ([docs/mediciones](mediciones/README.md)). Además: carga diferida, chunks de Vite ([vite.config.js](../Front/vite.config.js)). |
| 4 | Minimizar cálculos, bucles y consultas innecesarios | **Sí** | Se eliminó una búsqueda repetida del DOM por cada campo de formulario ([iso_service.py](../frontmind-agents/services/iso_service.py)), con prueba de regresión ([test_iso_label_lookup.py](../frontmind-agents/tests/services/test_iso_label_lookup.py)). Sin revisión sistemática del resto. |
| 5 | Evitar procesamiento y almacenamiento redundantes | Parcial | Caché en `localStorage` de evaluaciones y réplicas. |
| 6 | Reducir datos procesados, transferidos y almacenados | Parcial | Límite de HTML de 5 MB y ZIP de 20 MB. El historial se consulta a Supabase con tope de 500 registros ([historyService.js:134](../Front/src/services/historyService.js)); filtros y paginación se hacen en el cliente ([History.jsx:108](../Front/src/pages/History.jsx)). |
| 7 | Carga diferida y recuperación bajo demanda | **Sí** | `React.lazy` por ruta ([App.jsx:9](../Front/src/App.jsx)). |
| 8 | Detener tareas innecesarias | Parcial | Timeouts en Playwright; limpieza de ZIP y capturas temporales ([main.py:494](../frontmind-agents/main.py), [main.py:237](../frontmind-agents/main.py)). |
| 9 | Deshabilitar notificaciones | No aplica | La aplicación no envía notificaciones. |
| 10 | Deshabilitar hardware no utilizado | No aplica | Ítem de hardware local. |
| 11 | Aprovechar aceleración por hardware | No aplica | No hay cargas que usen GPU o TPU. |

### Fase 3: Pruebas y optimización (4 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Consumo energético medido durante el desarrollo | **Sí** | Línea base y medición posterior con CodeCarbon ([docs/mediciones](mediciones/README.md)), con código en [energy_service.py](../frontmind-agents/services/energy_service.py). |
| 2 | Herramientas de perfilado usadas | **Sí** | cProfile sobre la evaluación ISO: [perfil antes](mediciones/perfil_sintetica-200-secciones.txt) y [después](mediciones/perfil_sintetica-200-secciones-optimizado.txt). |
| 3 | Código refactorizado para eficiencia | **Sí** | Cambio medido con antes y después, y salidas idénticas en tres páginas ([docs/mediciones](mediciones/README.md)). |
| 4 | Cargas de trabajo simuladas a escala | Parcial | 60 peticiones a `POST /evaluate/iso` con límite de 429 verificado ([carga_evaluate_iso.json](mediciones/carga_evaluate_iso.json)). Secuencial, no concurrente y no a escala. |

### Fase 4: Implementación (6 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Proveedores de nube con energía renovable | No | No se eligieron por ese criterio. |
| 2 | Arquitectura sin servidor o con autoescalado | Parcial | Render (plan free) y Hugging Face, sin autoescalado configurado. |
| 3 | Configuraciones de despliegue con asignación mínima | Parcial | Imagen Docker con un solo worker ([Dockerfile](../frontmind-agents/Dockerfile)). |
| 4 | Transferencia de datos de red minimizada | Parcial | Compresión gzip en las respuestas del backend ([main.py:31](../frontmind-agents/main.py)) y chunks en el frontend. La compresión de los archivos estáticos en Render no se verificó. |
| 5 | Consolidación de aplicaciones o centros de datos | No aplica | El proyecto usa la nube. |
| 6 | Programación consciente del consumo energético | No | Sin evidencia. |

### Fase 5: Mantenimiento y supervisión (9 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Supervisión periódica del consumo y la huella de carbono | Parcial | Scripts de medición ([medir_evaluacion.py](../frontmind-agents/scripts/medir_evaluacion.py)) y registros en [docs/mediciones](mediciones/README.md). Falta ejecutarlos con periodicidad. |
| 2 | La aplicación adapta su comportamiento al modo de energía | No | No implementado. |
| 3 | Electricidad de baja intensidad de carbono | No | No documentado. |
| 4 | Energía renovable para servidores y dispositivos | No | No documentado. |
| 5 | Herramientas del proveedor para medir impacto | No | No se usan. |
| 6 | Comentarios de usuarios sobre rendimiento y eficiencia | No | No hay mecanismo. |
| 7 | Algoritmos e infraestructura optimizados con datos de supervisión | No | No hay datos de supervisión. |
| 8 | Vida útil de los dispositivos considerada | No | No documentado. |
| 9 | Documentación de prácticas ecológicas actualizada | **Sí** | Este archivo, con versión e historial de cambios. |

### Fase 6: Participación y educación de los usuarios (6 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Usuarios educados sobre uso sostenible | No | No hay contenido. |
| 2 | Interfaces que promueven eficiencia energética | No | Sin evidencia. |
| 3 | Comentarios sobre rendimiento y sostenibilidad | No | No hay mecanismo. |
| 4 | Seguimiento de mejoras de eficiencia en el tiempo | **Sí** | Registro de la medición antes y después de la optimización en [docs/mediciones](mediciones/README.md). Son dos puntos; falta una serie temporal. |
| 5 | Informe de impacto ambiental según normas | No | No existe. |
| 6 | Estrategia global de software verde | No | No existe. |

## 5. Cambios verificados (v1.1 y v1.2)

| Cambio | Archivos | Verificación |
|---|---|---|
| Medición de energía con CodeCarbon 3.3.3, desactivada por defecto y activable con `FRONTMIND_MEASURE_ENERGY=1`. Envuelve `POST /evaluate/iso`. | [energy_service.py](../frontmind-agents/services/energy_service.py), [main.py](../frontmind-agents/main.py) | 4 pruebas de comportamiento y medición real de prueba. |
| Dependencia fijada en producción. | [requirements.txt](../frontmind-agents/requirements.txt) | `check_deploy_files.py` aprobado. |
| Prueba de estabilidad con 20 evaluaciones repetidas. | [test_iso_evaluation_smoke.py](../frontmind-agents/tests/services/test_iso_evaluation_smoke.py) | Aprobada. |
| `data/emissions.csv` excluido de Git. | [.gitignore](../.gitignore) | Ignorado. |
| **v1.2:** optimización del bucle que buscaba la etiqueta de cada campo en todo el DOM. Pasa de O(n²) a una sola pasada. | [iso_service.py](../frontmind-agents/services/iso_service.py) | Mediana −59 %, energía por evaluación −65 %. Salidas idénticas en tres páginas. Pruebas de regresión en [test_iso_label_lookup.py](../frontmind-agents/tests/services/test_iso_label_lookup.py). |
| **v1.2:** scripts de medición y de carga. | [medir_evaluacion.py](../frontmind-agents/scripts/medir_evaluacion.py), [medir_carga.py](../frontmind-agents/scripts/medir_carga.py) | Ejecutados; resultados en [docs/mediciones](mediciones/README.md). |

**Decisión tomada con evidencia:** la primera versión de la medición estaba activa por defecto. Medida en esta sesión, añadía **~7,5 s por evaluación** y aumentaba de 14 s a 392 s la suite de pruebas. Por eso queda desactivada en producción. Medir la energía no debe costar más energía que la operación medida.

**Corrección a la v1.0:** la v1.0 decía que el historial traía todos los registros. Eso era incorrecto: la consulta tiene un tope de 500 registros y el resto de la paginación ya se hace en el cliente. El cambio a paginación en el servidor **no se implementó**: los filtros actuales se aplican en el cliente, y cambiarlos afecta el comportamiento de la pantalla. Requiere una decisión.

## 6. Plan de mejora (4 semanas)

Responsable: tesista (único).

| Semana | Prioridad | Acción | Ítems que atiende | Estado |
|---|---|---|---|---|
| 1 | Alta | Documentar objetivos y prácticas de sostenibilidad. | F1-1, F1-4, F5-9 | Hecho (v1.1) |
| 1 | Alta | Integrar CodeCarbon en la evaluación del backend. | F3-1, F5-1 | Hecho (desactivado por defecto) |
| 1 | Alta | Paginar el historial en el servidor. | F2-6 | **Pendiente**: requiere decidir si los filtros pasan al servidor |
| 2 | Media | Medir una línea base de energía y tiempo de una evaluación y de una captura. | F3-1, F3-2 | Hecho para la evaluación (v1.2). Pendiente para la captura. |
| 2 | Media | Documentar la elección de Render y Hugging Face y su región, y evaluar opciones con energía renovable. | F1-8, F4-1, F5-3 | Pendiente (decisión del equipo) |
| 2 | Media | Confirmar que Render comprime los archivos estáticos. | F4-4 | Pendiente (requiere despliegue o revisar encabezados en producción) |
| 3 | Media | Crear una prueba de carga a escala para captura y evaluación. | F3-4 | Hecho a nivel endpoint, secuencial (v1.2). Pendiente: concurrente y a escala, y la captura. |
| 3 | Media | Revisar timeouts de Playwright y limpieza de archivos temporales. | F2-8 | Pendiente |
| 4 | Baja | Agregar un mecanismo sencillo para recibir comentarios sobre rendimiento. | F5-6, F6-3 | Pendiente |
| 4 | Baja | Registrar la evolución del apego en cada medición. | F6-4 | Pendiente |

## 7. Medición con CodeCarbon

- Biblioteca: [CodeCarbon](https://codecarbon.io/), para estimar energía y emisiones en Python.
- Activación: `FRONTMIND_MEASURE_ENERGY=1`. Desactivada por defecto.
- Punto de medición: `POST /evaluate/iso`. La captura de Playwright corre en procesos hijos y no queda cubierta por esta medición.
- Registro: `data/emissions.csv`, con duración, energía estimada (kWh) y emisiones (kgCO₂eq) por ejecución.
- Limitación: CodeCarbon estima; no mide el hardware del proveedor.

## 8. Conclusiones

FrontMind cumple con la carga diferida en el frontend y con algunos límites de recursos y compresión en el backend. No tiene una práctica documentada de software verde más allá de este archivo.

Con la verificación de la v1.2, el apego es de **~40 %**, frente a una meta de **80 %**. La v1.2 suma mediciones reales de tiempo y energía, un perfil de rendimiento y una optimización comprobada. Las mejoras de la v1.1 son documentales y de herramientas.

Las brechas más grandes son decisiones de infraestructura (energía renovable, región), mediciones de línea base y carga, y prácticas hacia los usuarios. Varias no dependen del código, sino de decisiones del equipo.

## 9. Limitaciones

- La evaluación es de lectura del código y de pruebas automatizadas. No hay mediciones energéticas en producción.
- No se verificó la compresión de los archivos estáticos en Render.
- Varios ítems dependen de datos del proveedor (energía renovable, huella de carbono de la región) que no están en el repositorio.
- El apego se calcula con la escala de la sección 2, que da medio punto a los ítems parciales.
- **Llegar al 80 % no es alcanzable solo con cambios de código.** Requiere decisiones de infraestructura, mediciones continuas y participación de los usuarios. Con el estado actual (11 de 42 puntos), el 80 % (34 puntos) exige al menos 23 ítems de No a Sí, o 31 cambios si además pasan a Sí los 16 Parciales. Esos cambios dependen de las decisiones de la sección 6.

## 10. Referencias

1. TI2_S11 Checklist Ingeniería de software verde (documento de la asignatura; lista de verificación base).
2. ISO/IEC 25010:2023, *Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*. Relación con el proyecto: [Operacionalizacion_ISO25010.md](Operacionalizacion_ISO25010.md).
3. Green Software Foundation. Principios de software verde: https://greensoftware.foundation/
4. CodeCarbon. Documentación de la herramienta: https://codecarbon.io/

## 11. Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 13 de diciembre de 2026 | Primera evaluación del software en producción contra el checklist TI2_S11. |
| 1.2 | 13 de diciembre de 2026 | Línea base y perfilado reales de la evaluación ISO; optimización medida (mediana −59 %, energía −65 %); prueba de carga en el endpoint; análisis de impactos y de alineación. Apego verificado: ~40 %. |
| 1.1 | 13 de diciembre de 2026 | Medición CodeCarbon (desactivada por defecto), prueba de estabilidad, documentación de objetivos y prácticas, corrección sobre el historial, verificación de pruebas y build. Apego verificado: ~26 %. |
