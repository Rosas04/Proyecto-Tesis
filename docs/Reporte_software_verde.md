# Reporte de apego a la lista de verificación de software verde

Lista de referencia: *TI2_S11 Checklist Ingeniería de software verde.docx* (46 ítems, 6 fases).
Alcance: revisión de código, documentación, despliegue y pruebas del repositorio FrontMind (rama `claude/green-engineering-guidelines-analysis-15154c`).

**Método:** lectura del código y la documentación. No se ejecutaron pruebas ni mediciones de consumo energético.

## Resumen

| Resultado | Ítems |
|---|---|
| Sí | 1 |
| Parcial | 12 |
| No | 29 |
| No aplica | 4 |
| **Total** | **46** |

**Apego estimado: ~17 %** (Sí = 1; Parcial = 0,5; sobre 42 ítems aplicables).

## Fase 1: Planificación y diseño (10 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Objetivos de sostenibilidad alineados con el proyecto | No | README y `docs/` no los mencionan. |
| 2 | Impactos ambientales en desarrollo, operación y desecho | No | Sin análisis documentado. |
| 3 | Impacto ambiental evaluado en la planificación | No | Sin evidencia. |
| 4 | Objetivos y prácticas de sostenibilidad documentados | No | Solo existe `docs/Operacionalizacion_ISO25010.md`, que trata la norma de calidad, no software verde. |
| 5 | Diseño energéticamente eficiente desde el inicio | Parcial | Bloqueo de trackers en capturas ([screenshot_worker_impl.py:44](../frontmind-agents/services/screenshot_worker_impl.py)); límites de tamaño y de páginas. Sin justificación documentada. |
| 6 | Estándares de codificación sostenible | No | ESLint presente, sin reglas de eficiencia. |
| 7 | Impacto energético del lenguaje o framework considerado | No | Sin análisis documentado. |
| 8 | Hardware e infraestructura con eficiencia y energía renovable | No | Render (plan free) y Hugging Face Spaces, sin criterio ambiental. |
| 9 | Decisiones arquitectónicas para reducir emisiones | Parcial | Un solo worker y captura en proceso aislado, sin justificación de emisiones. |
| 10 | Escalabilidad para evitar sobreaprovisionamiento | Parcial | Un worker, rate limiting, semáforo de capturas y `max_pages` ≤ 50 ([main.py:98](../frontmind-agents/main.py)). |

## Fase 2: Desarrollo (11 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Algoritmos y estructuras eficientes | Parcial | Paginación y filtros en el cliente; sin análisis de complejidad. |
| 2 | Algoritmos de alto rendimiento y bajo consumo elegidos | No | No se documentó la elección. |
| 3 | Código optimizado para rendimiento | Parcial | Carga diferida, chunks de Vite ([vite.config.js](../Front/vite.config.js)), bloqueo de trackers. |
| 4 | Minimizar cálculos, bucles y consultas innecesarios | Parcial | Caché de evaluación ([Evaluation.jsx:50](../Front/src/pages/Evaluation.jsx)). Sin revisión sistemática. |
| 5 | Evitar procesamiento y almacenamiento redundantes | Parcial | Caché en `localStorage` de evaluaciones y réplicas. |
| 6 | Reducir datos procesados, transferidos y almacenados | Parcial | Límite de HTML de 5 MB y ZIP de 20 MB. El historial consulta hasta 500 registros ([historyService.js:134](../Front/src/services/historyService.js)) y pagina en el cliente. (Corregido en v1.1 de Software_verde.md.) |
| 7 | Carga diferida y recuperación bajo demanda | **Sí** | `React.lazy` por ruta ([App.jsx:9](../Front/src/App.jsx)). |
| 8 | Detener tareas innecesarias | Parcial | Timeouts en Playwright y limpieza de ZIP y capturas temporales ([main.py:494](../frontmind-agents/main.py)). |
| 9 | Deshabilitar notificaciones | No aplica | La aplicación no envía notificaciones. |
| 10 | Deshabilitar hardware no utilizado | No aplica | Ítem de hardware local. |
| 11 | Aprovechar aceleración por hardware | No aplica | No hay cargas que usen GPU o TPU. |

## Fase 3: Pruebas y optimización (4 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Consumo energético medido durante el desarrollo | No | No hay mediciones. |
| 2 | Herramientas de perfilado usadas | No | No hay evidencia. |
| 3 | Código refactorizado para eficiencia | No | No hay commits o notas de refactorización con ese fin. |
| 4 | Cargas de trabajo simuladas a escala | No | Hay 55 pruebas funcionales, sin pruebas de carga ni de rendimiento. |

## Fase 4: Implementación (6 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Proveedores de nube con energía renovable | No | No se documentó la elección. |
| 2 | Arquitectura sin servidor o con autoescalado | Parcial | Despliegue en Render (plan free) y Hugging Face, sin autoescalado configurado. |
| 3 | Configuraciones de despliegue con asignación mínima | Parcial | Imagen Docker con un solo worker ([Dockerfile](../frontmind-agents/Dockerfile)). |
| 4 | Transferencia de datos de red minimizada | Parcial | Chunks y caché; sin compresión configurada explícitamente. |
| 5 | Consolidación de aplicaciones o centros de datos | No aplica | El proyecto usa la nube. |
| 6 | Programación consciente del consumo energético | No | No hay evidencia. |

## Fase 5: Mantenimiento y supervisión (9 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Supervisión periódica del consumo y la huella de carbono | No | No hay mediciones. |
| 2 | La aplicación adapta su comportamiento al modo de energía | No | No implementado. |
| 3 | Electricidad de baja intensidad de carbono | No | No documentado. |
| 4 | Energía renovable para servidores y dispositivos | No | No documentado. |
| 5 | Herramientas del proveedor para medir impacto | No | No se usan. |
| 6 | Comentarios de usuarios sobre rendimiento y eficiencia | No | No hay mecanismo. |
| 7 | Algoritmos e infraestructura optimizados con datos de supervisión | No | No hay datos de supervisión. |
| 8 | Vida útil de los dispositivos considerada | No | No documentado. |
| 9 | Documentación de prácticas ecológicas actualizada | No | No existe. |

## Fase 6: Participación y educación de los usuarios (6 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Usuarios educados sobre uso sostenible | No | No hay contenido. |
| 2 | Interfaces que promueven eficiencia energética | No | No hay evidencia. |
| 3 | Comentarios sobre rendimiento y sostenibilidad | No | No hay mecanismo. |
| 4 | Seguimiento de mejoras de eficiencia en el tiempo | No | No hay registro. |
| 5 | Informe de impacto ambiental según normas | No | No existe. |
| 6 | Estrategia global de software verde | No | No existe. |

## Recomendaciones (sin implementar)

1. Crear `docs/Software_verde.md` con objetivos, prácticas y decisiones de eficiencia. Cubre ítems de las fases 1, 3 y 5.
2. Revisar si el historial debe paginarse en el servidor (hoy tiene tope de 500 registros y filtros en el cliente; ver nota de corrección en docs/Software_verde.md).
3. Medir energía y tiempos de captura con una herramienta como CodeCarbon, y registrar el resultado.
4. Documentar la región del proveedor y su fuente de energía.
5. Agregar una prueba de carga básica para la captura y la evaluación.

## Limitaciones del reporte

- Varios ítems dependen de datos del proveedor o del equipo que no están en el repositorio.
- Las calificaciones son de lectura de código; no se ejecutaron pruebas ni mediciones.
