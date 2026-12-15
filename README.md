# IApperrona

Proyecto de paseo y cuidado de mascotas con una página web y una API FastAPI para paseadores, mascotas y citas.

## Publicar la aplicación completa

El archivo `render.yaml` configura el despliegue de la página y la API como un solo servicio. En Render, crea un **Blueprint** y conecta este repositorio (`yaz-cyber/paseosdeperros`). Render detectará la configuración y publicará la aplicación en una dirección `onrender.com`. La web y los formularios funcionarán desde esa dirección.

El servicio gratuito de Render permite probar el registro y la gestión de los datos, pero su sistema de archivos es temporal: al reiniciar, suspender o volver a desplegar el servicio, se pierden los registros de SQLite. Para conservarlos se requiere una base de datos persistente. El servicio gratuito también puede tardar alrededor de un minuto en responder después de un periodo sin visitas.

## GitHub Pages

El flujo de `.github/workflows/pages.yml` publica la página estática desde `iapperrona/`. Para activarlo, en los ajustes del repositorio selecciona **Pages → Build and deployment → Source → GitHub Actions**. GitHub Pages solo sirve archivos estáticos; los formularios conectados a la API funcionan desde la dirección de Render.

## Ejecución local

Instala las dependencias y ejecuta FastAPI desde la carpeta raíz:

```powershell
pip install -r requirements.txt
uvicorn main:app --reload
```

Abre `http://127.0.0.1:8000` para usar la web con sus formularios.
