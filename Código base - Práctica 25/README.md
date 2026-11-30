# Gimnasio Titanes — Práctica 25

## Objetivo

Desarrollar una aplicación móvil de Android con **React Native y Expo** que consulte el catálogo de clases del gimnasio, calcule la distancia aproximada al gimnasio mediante el GPS del teléfono y pueda compilarse como **APK release**.

## Funcionalidades implementadas

- Catálogo de clases consultado desde `gimnasio-backend` (NestJS).
- Tarjetas hechas con `View`, `Text`, `Image` y `Pressable`; al tocarlas se puede mostrar u ocultar la descripción y se produce una vibración breve.
- Lista mediante `FlatList`, con indicador de carga, mensaje de error, botón para reintentar y actualización al deslizar hacia abajo.
- Solicitud del permiso de ubicación con `expo-location` y cálculo de distancia en línea recta mediante la fórmula de Haversine, usando como referencia el gimnasio de ITSON Náinari (coordenadas aproximadas).
- Mensaje **«Sin permiso de ubicación»** cuando el usuario rechaza el acceso al GPS, sin impedir el uso del catálogo.
- Proyecto nativo generado con `expo prebuild` y **APK release compilado correctamente con Gradle (`BUILD SUCCESSFUL`)**.

## Requisitos

- Node.js y npm.
- Proyecto `gimnasio-backend` funcionando en el puerto `3000`.
- Teléfono Android con **Expo Go** para las pruebas de desarrollo, conectado a la misma red Wi-Fi que la computadora.
- Para compilar el APK en Windows: Android Studio, Android SDK, JDK y herramientas de Android (CMake y NDK).

## Cómo ejecutar la aplicación con Expo Go

**1. Iniciar el backend.** Abre una terminal dentro de la carpeta de `gimnasio-backend` y ejecuta:

```bash
npm install
npm run start:dev
```

**2. Configurar el proyecto móvil.** En otra terminal, desde la carpeta de este repositorio, ejecuta:

```bash
npm ci
```

Crea un archivo `.env` en la raíz del proyecto con este contenido, sustituyendo `TU_IP_LOCAL` por la dirección IPv4 de la computadora que ejecuta el backend:

```env
EXPO_PUBLIC_API_URL=http://IPLOCAL:3000
```

Para conocer la IP local en Windows se puede usar `ipconfig`. El archivo `.env` es local y **no se incluye en GitHub**.

**3. Comprobar la conexión.** Con el celular conectado a la misma red Wi-Fi, abre en su navegador `http://TU_IP_LOCAL:3000/clases`. Si no responde, revisa el backend, la IP y el firewall de Windows.

**4. Abrir la aplicación.** En la terminal del proyecto móvil ejecuta:

```bash
npx expo start --clear
```

Escanea el QR con **Expo Go**. Debe aparecer **Gimnasio Titanes** con el catálogo. Puedes tocar las tarjetas para consultar sus descripciones y deslizar la lista hacia abajo para actualizarla. Cuando autorices la ubicación, la app mostrará la distancia aproximada al gimnasio.

> La distancia calculada es en línea recta, no una ruta de conducción. Para que aparezcan las clases, el backend debe permanecer encendido y accesible desde el teléfono.

## Generación del proyecto Android y del APK

Desde la raíz del proyecto móvil:

```bash
npx expo prebuild --platform android
```

Expo genera, entre otros, `android/app/src/main/AndroidManifest.xml`, `MainActivity.kt` y `android/gradlew.bat`. Para compilar el APK en Windows, entra a la carpeta `android` y ejecuta desde PowerShell:

```powershell
cd android
.\gradlew.bat assembleRelease --console=plain
```

Al finalizar correctamente aparece **`BUILD SUCCESSFUL`** y el archivo se genera en:

```text
android/app/build/outputs/apk/release/app-release.apk
```

En este equipo la compilación release se completó correctamente. Para resolver problemas de rutas largas de Windows durante la compilación nativa se utilizó una carpeta corta (`C:\g`), se habilitaron las rutas largas del sistema y se utilizó **CMake 3.31.6 con Ninja 1.12.1**. Estas configuraciones son específicas del entorno de compilación, no de la lógica de la aplicación.

Para instalar el APK, cópialo al teléfono Android, ábrelo desde el administrador de archivos y autoriza la instalación si el sistema lo solicita. La aplicación instalada se abre de forma independiente, **sin Expo Go**. El backend debe seguir siendo accesible desde la IP configurada al compilar: `EXPO_PUBLIC_API_URL` queda incorporada al APK release.

## Preguntas de la práctica

### 1. ¿En qué se diferencia una app de React Native de una página web dentro de una app?

Una app de **React Native** usa JavaScript y React para construir interfaces mediante componentes nativos de Android, como `View`, `Text`, `Image` y `Pressable`. No utiliza HTML para dibujar su pantalla. En cambio, una página web dentro de una app se ejecuta en un **WebView**, que es un navegador integrado y representa HTML y CSS. En React Native se mantienen conceptos de React, como componentes, props, estado y hooks, pero se cambia la manera de mostrar la interfaz y se pueden utilizar módulos nativos del dispositivo.

### 2. ¿Qué archivos de la app de React reusaste sin cambios y por qué se pudo?

Se reutilizaron `src/tipos.ts`, `src/servicios/gimnasio.ts` y `src/hooks/useClases.ts`, porque contienen tipos de TypeScript, lógica para consultar las clases y un hook de React que no dependen de etiquetas HTML ni del navegador. El archivo `src/servicios/api.ts` sí se adaptó para leer la URL del backend desde `EXPO_PUBLIC_API_URL`; la interfaz visual se construyó con componentes de React Native.

### 3. ¿Por qué en el celular no sirve `http://localhost:3000`?

Porque `localhost` se refiere al **propio dispositivo**. En el teléfono, `http://localhost:3000` intenta conectarse a un servidor dentro del celular, no a `gimnasio-backend` que se ejecuta en la computadora. Por eso se utiliza la dirección **IPv4 local de la computadora**, por ejemplo `http://192.168.1.157:3000`, siempre que el teléfono y la computadora estén en una red que permita la comunicación.

### 4. ¿Qué agregó `expo prebuild` al `AndroidManifest.xml` y de dónde lo sacó?

`expo prebuild` generó el proyecto Android a partir de la configuración de Expo (`app.json`), los plugins y las dependencias instaladas. En `AndroidManifest.xml` se observaron los permisos `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION`, necesarios para la ubicación con `expo-location`; también aparecen `INTERNET` para acceder al backend y `VIBRATE` para la vibración utilizada en las tarjetas. Además, se generó `android:usesCleartextTraffic="true"`, relacionado con la configuración de `expo-build-properties`, para permitir las conexiones HTTP al backend local. También se generaron archivos nativos como `MainActivity.kt` y el ejecutable de Gradle `gradlew.bat`.

### 5. ¿Qué hace la app si niegas el permiso de ubicación y por qué es importante?

Si se niega el permiso, la app muestra **«Sin permiso de ubicación»** y deja de intentar calcular la distancia. Sin embargo, el catálogo sigue disponible porque no depende del GPS. Es importante para **respetar la decisión y privacidad del usuario**, evitar accesos no autorizados a su ubicación y permitir que la aplicación siga funcionando aunque una función opcional no tenga permiso.

