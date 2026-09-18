# Elenco — un módulo por voz

Cada actor es `elenco/{id}.md`. El Python (`hub.py`) solo tiene identidad: id, alias, prefijo. El pensamiento vive acá.

```
---
mandate: una línea — qué pregunta esta voz
skill: legal          # opcional; se prende si la mencionan
---

# Nombre

Notas, reglas, ejemplos de la cuenta.
```

## Cómo alimentarlos

1. Editá el `.md` de esa voz.
2. Redeployá ops-gateway (`deploy.sh`). El proceso cachea el pack al primer uso.
3. Hechos de la cuenta (ERP, ficha, hilo) entran solos en el turno.
4. No pongas secretos ni precios inventados.

Ids actuales: `augusto` `sofia` `andi` `brainiac` `francisco` `hermes` `mateo` `nicolas` `tomas` `clara` `maria` `frederick` `maslow` `norma` `ciro` `vera` `eli` `nidia`.
