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

## 3. Resumen

| Resultado | Ítems (v1.0) | Ítems (v1.1) |
|---|---|---|
| Sí | 1 | 3 |
| Parcial | 12 | 16 |
| No | 29 | 23 |
| No aplica | 4 | 4 |
| **Total** | **46** | **46** |

**Apego v1.0: ~17 %. Apego v1.1 verificado: ~26 %** (11 / 42). Meta: 80 %.

## 4. Evaluación por fase

### Fase 1: Planificación y diseño (10 ítems)

| # | Ítem | Estado | Evidencia |
|---|---|---|---|
| 1 | Objetivos de sostenibilidad alineados con el proyecto | Parcial | Objetivo declarado en la sección 2 de este archivo (eficiencia de recursos), sin vínculo formal con los objetivos del proyecto. |
| 2 | Impactos ambientales en desarrollo, operación y desecho | No | Sin análisis documentado. |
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
| 3 | Código optimizado para rendimiento | Parcial | Carga diferida, chunks de Vite ([vite.config.js](../Front/vite.config.js)), bloqueo de trackers. |
| 4 | Minimizar cálculos, bucles y consultas innecesarios | Parcial | Caché de evaluación ([Evaluation.jsx:50](../Front/src/pages/Evaluation.jsx)). Sin revisión sistemática. |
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
| 1 | Consumo energético medido durante el desarrollo | Parcial | Medición con CodeCarbon implementada ([energy_service.py](../frontmind-agents/services/energy_service.py)) y probada, pero sin línea base registrada. |
| 2 | Herramientas de perfilado usadas | No | Sin evidencia. |
| 3 | Código refactorizado para eficiencia | No | Sin commits o notas con ese fin. |
| 4 | Cargas de trabajo simuladas a escala | Parcial | Prueba de estabilidad y tiempo con 20 evaluaciones repetidas ([test_iso_evaluation_smoke.py](../frontmind-agents/tests/services/test_iso_evaluation_smoke.py)). No es carga a escala. |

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
| 1 | Supervisión periódica del consumo y la huella de carbono | Parcial | Herramienta lista, pero sin ciclo periódico ni historial de mediciones. |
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
| 4 | Seguimiento de mejoras de eficiencia en el tiempo | No | No hay registro. |
| 5 | Informe de impacto ambiental según normas | No | No existe. |
| 6 | Estrategia global de software verde | No | No existe. |

## 5. Cambios verificados en la v1.1

| Cambio | Archivos | Verificación |
|---|---|---|
| Medición de energía con CodeCarbon 3.3.3, desactivada por defecto y activable con `FRONTMIND_MEASURE_ENERGY=1`. Envuelve `POST /evaluate/iso`. | [energy_service.py](../frontmind-agents/services/energy_service.py), [main.py](../frontmind-agents/main.py) | 4 pruebas de comportamiento y medición real de prueba. |
| Dependencia fijada en producción. | [requirements.txt](../frontmind-agents/requirements.txt) | `check_deploy_files.py` aprobado. |
| Prueba de estabilidad con 20 evaluaciones repetidas. | [test_iso_evaluation_smoke.py](../frontmind-agents/tests/services/test_iso_evaluation_smoke.py) | Aprobada. |
| `data/emissions.csv` excluido de Git. | [.gitignore](../.gitignore) | Ignorado. |

**Decisión tomada con evidencia:** la primera versión de la medición estaba activa por defecto. Medida en esta sesión, añadía **~7,5 s por evaluación** y aumentaba de 14 s a 392 s la suite de pruebas. Por eso queda desactivada en producción. Medir la energía no debe costar más energía que la operación medida.

**Corrección a la v1.0:** la v1.0 decía que el historial traía todos los registros. Eso era incorrecto: la consulta tiene un tope de 500 registros y el resto de la paginación ya se hace en el cliente. El cambio a paginación en el servidor **no se implementó**: los filtros actuales se aplican en el cliente, y cambiarlos afecta el comportamiento de la pantalla. Requiere una decisión.

## 6. Plan de mejora (4 semanas)

Responsable: tesista (único).

| Semana | Prioridad | Acción | Ítems que atiende | Estado |
|---|---|---|---|---|
| 1 | Alta | Documentar objetivos y prácticas de sostenibilidad. | F1-1, F1-4, F5-9 | Hecho (v1.1) |
| 1 | Alta | Integrar CodeCarbon en la evaluación del backend. | F3-1, F5-1 | Hecho (desactivado por defecto) |
| 1 | Alta | Paginar el historial en el servidor. | F2-6 | **Pendiente**: requiere decidir si los filtros pasan al servidor |
| 2 | Media | Medir una línea base de energía y tiempo de una evaluación y de una captura. | F3-1, F3-2 | Pendiente (requiere `FRONTMIND_MEASURE_ENERGY=1` en un entorno de medición) |
| 2 | Media | Documentar la elección de Render y Hugging Face y su región, y evaluar opciones con energía renovable. | F1-8, F4-1, F5-3 | Pendiente (decisión del equipo) |
| 2 | Media | Confirmar que Render comprime los archivos estáticos. | F4-4 | Pendiente (requiere despliegue o revisar encabezados en producción) |
| 3 | Media | Crear una prueba de carga a escala para captura y evaluación. | F3-4 | Pendiente |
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

Con la verificación de la v1.1, el apego es de **~26 %**, frente a una meta de **80 %**. Los avances de esta versión son documentales y de herramientas, no de uso medido.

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
| 1.1 | 13 de diciembre de 2026 | Medición CodeCarbon (desactivada por defecto), prueba de estabilidad, documentación de objetivos y prácticas, corrección sobre el historial, verificación de pruebas y build. Apego verificado: ~26 %. |
