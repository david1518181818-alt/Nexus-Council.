# NEXUS COUNCIL 🌌

Aplicación Android de KAGEX STUDIO. Proyecto separado del videojuego NEXUS.

## Descargar la aplicación
1. Abre la pestaña **Actions** del repositorio.
2. Entra en la ejecución más reciente llamada **Build NEXUS COUNCIL APK** y espera a que aparezca el visto verde.
3. Baja hasta **Artifacts**.
4. Toca **NEXUS-COUNCIL-APK**. GitHub descargará un ZIP que contiene `app-debug.apk`.
5. Extrae el ZIP en Android y abre el APK para instalarlo. Autoriza la instalación para GitHub/tu navegador si Android lo solicita.

El primer APK es una compilación de desarrollo para probar la instalación y la interfaz. No es todavía una versión final firmada para distribución.

## Estado honesto
Esta primera base prepara una aplicación Android empaquetada con Capacitor y un flujo de compilación en GitHub Actions. La interfaz es un punto de partida visual; falta incorporar la imagen de diseño aprobada y sus recursos exactos. Gemini, Firebase, voces personalizadas, agentes autónomos y control del teléfono todavía no están conectados. No introduzcas claves privadas en archivos del repositorio ni dentro del APK: la conexión con Gemini debe pasar por un servidor seguro.

## Compilación
GitHub Actions ejecuta `npm install`, prepara los archivos web, genera el proyecto Android de Capacitor y construye el APK de depuración. Cada ejecución exitosa publica el APK como Artifact durante 14 días.
