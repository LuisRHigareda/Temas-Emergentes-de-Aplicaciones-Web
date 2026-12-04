# Práctica 26 — Mi credencial del gimnasio

## Objetivo

Desarrollar una credencial digital de socio con Angular, Ionic y Capacitor. La aplicación permite escribir el nombre, seleccionar una membresía, tomar una fotografía y guardar la credencial para que siga disponible después de cerrar y volver a abrir la aplicación. Al final, se genera un APK de Android.

## Tecnologías y funciones

- **Angular:** controla el formulario reactivo, la validación y el estado de la pantalla.
- **Ionic:** ofrece la interfaz móvil con componentes como `ion-header`, `ion-input`, `ion-select`, `ion-button` e `ion-card`.
- **Capacitor:** permite ejecutar la web como aplicación Android y acceder a la cámara y al almacenamiento local.
- **`@capacitor/camera`:** toma la foto con `Camera.takePhoto()`.
- **`@capacitor/preferences`:** guarda, carga y borra la credencial con la clave `credencial`.

Esta aplicación **no necesita el backend del gimnasio**, porque la información de la credencial se guarda en el dispositivo.

## Requisitos

- Node.js y npm compatibles con la versión de Angular del proyecto.
- Android Studio y Android SDK para generar la aplicación Android.
- Un teléfono Android para probar la cámara y el APK; en el navegador puede utilizarse una webcam.

## Ejecutar en el navegador

Abre una terminal **dentro de la carpeta `credencial/`** y ejecuta:

```powershell
npm ci
npx ng serve
```

Abre `http://localhost:4200` y, si quieres ver la interfaz con el tamaño de un celular, activa el modo dispositivo de DevTools (F12).

1. Presiona **Tomar foto** y utiliza la webcam o el selector de archivo si el navegador no puede abrirla.
2. Escribe tu nombre completo (al menos 3 caracteres) y selecciona **Básica**, **Plus** o **Premium**.
3. Presiona **Guardar credencial**. Debe aparecer la credencial con los datos y la foto.
4. Recarga la página: la credencial seguirá visible.
5. Presiona **Borrar credencial** para eliminarla y regresar al formulario.

Para revisar el almacenamiento en Chrome o Edge, abre **DevTools → Application → Local Storage → `http://localhost:4200`**. Al guardar debe aparecer la clave `CapacitorStorage.credencial`, cuyo valor es un JSON con el nombre, la membresía y la fotografía. Al borrar la credencial, la clave se elimina.

## Generar el proyecto Android y el APK

Para evitar problemas con rutas largas de Windows, es recomendable trabajar desde una ubicación corta, como `C:\g26\credencial`.

Desde la carpeta `credencial/`, ejecuta:

```powershell
npm ci
npx ng build
npx cap add android
```

**Importante:** `npx cap add android` se ejecuta una sola vez. Si ya existe la carpeta `android/`, no repitas ese comando. En su lugar utiliza `npx cap sync android`.

Al generar Android, Capacitor crea `android/app/src/main/assets/public/`, donde copia los archivos que Angular produjo en `dist/credencial/browser/`. Dentro se encuentra `index.html` junto con los archivos JavaScript, CSS y recursos que necesita la aplicación.

También genera `capacitor.config.json`, que contiene la configuración de Capacitor, y `AndroidManifest.xml`, con la configuración y los permisos de Android. En este proyecto no es necesario solicitar el permiso de ubicación de la Práctica 25.

Para abrir la plataforma Android:

```powershell
npx cap open android
```

Desde Android Studio, permite que termine la sincronización de Gradle y utiliza **Build → Generate App Bundles or APKs → Generate APKs** para crear el APK de depuración, adecuado para probar esta práctica. Alternativamente, desde PowerShell en la carpeta `android/` se puede ejecutar `./gradlew.bat assembleDebug`.

El APK generado se encuentra normalmente en:

```text
credencial/android/app/build/outputs/apk/debug/app-debug.apk
```

```powershell
npx ng build
npx cap sync android
```

### 1. ¿Qué hace Ionic y qué hace Capacitor? ¿Por qué se necesitan los dos?

Ionic proporciona los componentes visuales para que la aplicación desarrollada con Angular tenga una interfaz adaptada a teléfonos. Capacitor permite empaquetar esa aplicación web dentro de un proyecto nativo de Android y comunicarse con funciones del dispositivo, como la cámara y el almacenamiento. Los dos se complementan: Ionic se encarga de la presentación y Capacitor de la integración con el sistema operativo y la generación de la aplicación instalable.

### 2. ¿Qué hace Preferences.set en el navegador y qué hace en Android?

En el navegador, `Preferences.set()` guarda un valor de texto en `localStorage`. Por eso se puede observar la clave `CapacitorStorage.credencial` desde DevTools. En Android, el plugin guarda la información en `SharedPreferences`, dentro del almacenamiento de la aplicación. En ambos casos se utiliza la misma llamada desde TypeScript, aunque el almacenamiento que hay por debajo es diferente.

### 3. ¿En qué se diferencia de la app de React Native (Práctica 25)?

La Práctica 25 utiliza React Native y Expo, y construye su interfaz mediante vistas nativas de Android. En cambio, esta práctica utiliza Angular con componentes de Ionic, que se muestran como una aplicación web dentro de un WebView de Android mediante Capacitor. Las dos pueden instalarse como APK y utilizar funciones del teléfono, pero emplean formas distintas de construir y mostrar la interfaz.

### 4. ¿Qué hay en android/app/src/main/assets/public/ y de dónde salió?

Ahí están los archivos estáticos de la aplicación web: `index.html`, los archivos JavaScript y CSS compilados, y los recursos necesarios para mostrar la interfaz. Estos archivos se generaron con `npx ng build` en `dist/credencial/browser/` y Capacitor los copió al proyecto nativo de Android.

### 5. ¿Por qué hay que correr npx cap sync después de cambiar el código?

Porque modificar el código Angular no actualiza por sí solo los archivos incluidos en la aplicación Android. Primero, `npx ng build` genera la nueva versión web; después, `npx cap sync android` copia esos cambios al proyecto nativo y sincroniza los plugins necesarios. Si no se hace, el APK puede conservar una versión anterior de la aplicación.

