# Mediciones de software verde

Resultados medidos en el repositorio. Cada archivo se genera con un script; no se editan a mano.

| Archivo | Qué mide | Script |
|---|---|---|
| `linea_base_sintetica-200-secciones.json` | Evaluación ISO antes de la optimización: tiempos y energía | `scripts/medir_evaluacion.py --sintetica 200` |
| `linea_base_sintetica-200-secciones-optimizado.json` | Misma medición después de la optimización | `scripts/medir_evaluacion.py --sintetica 200 --etiqueta optimizado` |
| `perfil_sintetica-200-secciones.txt` | Perfil cProfile antes de la optimización | ídem |
| `perfil_sintetica-200-secciones-optimizado.txt` | Perfil cProfile después de la optimización | ídem |
| `carga_evaluate_iso.json` | 60 peticiones secuenciales a `POST /evaluate/iso` y control de 429 | `scripts/medir_carga.py` |

## Resultados

Página sintética de 200 secciones (33 622 bytes), 50 evaluaciones por medición, entorno Windows 10, Python 3.11.9, AMD Ryzen 3 3250U (4 CPU).

| Medición | Mediana por evaluación | p95 | Total de 50 | Energía por evaluación (CodeCarbon) |
|---|---|---|---|---|
| Antes | 0,408 s | 0,491 s | 21,04 s | 2,57 × 10⁻⁶ kWh |
| Después | 0,166 s | 0,185 s | 8,34 s | 9,03 × 10⁻⁷ kWh |

**Mejora medida:** la mediana bajó **59 %** (2,5 veces más rápida) y la energía por evaluación bajó **65 %**. La causa es un cuello de botella cuadrático: por cada `<input>` se recorría todo el DOM para buscar su `<label>`. Ahora se hace una sola pasada.

**Verificación de equivalencia:** antes y después se compararon las salidas completas de `evaluate_iso_25010` en tres páginas (la real del frontend, y sintéticas de 40 y 200 secciones). **No hay diferencias** en ningún campo. Las pruebas de regresión están en `frontmind-agents/tests/services/test_iso_label_lookup.py`.

**Endpoint:** 60 de 60 peticiones respondieron 200. Mediana 0,186 s, p95 0,270 s. La petición 61 devolvió 429, lo que confirma el límite de 60 por minuto.

## Limitaciones

- **Emisiones no comparables entre mediciones.** CodeCarbon ubica el país por la red. La primera medición quedó en Canadá (`CAN`) y la segunda en Perú (`PER`), y la intensidad de carbono cambia unas 100 veces entre ambos. Por eso se compara la **energía en kWh**, que depende del modelo de CPU y RAM, y no las emisiones en kgCO₂eq. Para comparar emisiones hay que fijar el país con el parámetro `country_iso_code` de CodeCarbon.
- **Energía estimada, no medida.** CodeCarbon calcula la energía con un modelo de potencia del procesador y la memoria. No mide el hardware.
- **Página sintética.** Las mediciones de escalado usan una página generada, no una captura real de una aplicación. La única página real del repositorio, `Front/index.html`, tiene 360 bytes y se evalúa en 0,003 s por evaluación.
- **Carga secuencial.** `medir_carga.py` no mide concurrencia.
