# IApperrona

Proyecto de paseo y cuidado de mascotas.

## Sitio web

La página estática se publica desde `iapperrona/` con GitHub Pages. Cuando el despliegue termine, estará disponible en:

https://yaz-cyber.github.io/paseosdeperros/

## Aplicación Python

La API FastAPI y la interfaz CRUD original están en la raíz y en `vista/`. Para ejecutar la API localmente:

```powershell
uvicorn main:app --reload
```

La página GitHub Pages muestra el frontend estático. Para que los formularios CRUD funcionen en línea, la API FastAPI también debe desplegarse en un servidor accesible desde Internet y configurarse como URL del frontend.
