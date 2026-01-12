# 🎲 Juego de Variabilidad DDMRP - Versión Multijugador

Aplicación web multijugador en tiempo real para capacitaciones de cadena de suministro bajo la metodología DDMRP (Demand Driven Material Requirements Planning).

## 📋 Descripción

Este juego educativo demuestra cómo la variabilidad se propaga en sistemas de producción acoplados y cómo los buffers DDMRP pueden proteger el flujo. Los jugadores experimentan de primera mano la diferencia entre:

- **Ronda 1**: Sistema acoplado sin buffers
- **Ronda 2**: Sistema desacoplado con buffers DDMRP

## 🚀 Stack Tecnológico

### Backend
- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **Socket.IO** - Comunicación en tiempo real bidireccional
- **CORS** - Habilitación de recursos compartidos entre orígenes

### Frontend
- **React 18** - Biblioteca UI
- **Socket.IO Client** - Cliente para comunicación en tiempo real
- **CSS3** - Estilos responsivos modernos

## 🎯 Características

✅ **Multijugador en tiempo real** (hasta 6 jugadores)
✅ **Completamente responsive** (PC, tablet, móvil)
✅ **Salas privadas** con códigos únicos
✅ **Sincronización automática** de estado del juego
✅ **Indicadores visuales** de turnos y movimientos
✅ **Dos versiones de juego** (Rondas fijas / Throughput fijo)
✅ **Sistema de buffers DDMRP** con reposición automática
✅ **Estadísticas detalladas** al finalizar

## 📦 Instalación

### Prerrequisitos
- Node.js 14+ instalado
- npm o yarn

### Paso 1: Clonar o descargar el proyecto
```bash
cd version2
```

### Paso 2: Instalar dependencias
```bash
# Instalar dependencias del servidor y cliente
npm run install-all
```

### Paso 3: Configurar variables de entorno

Crear archivo `.env` en la raíz del proyecto:
```bash
cp .env.example .env
```

Crear archivo `.env` en la carpeta client:
```bash
cp client/.env.example client/.env
```

## 🎮 Ejecución

### Modo Desarrollo (Servidor + Cliente simultáneos)
```bash
npm run dev
```

El servidor se ejecutará en `http://localhost:5000`
El cliente se ejecutará en `http://localhost:3000`

### Modo Producción

1. Construir el cliente:
```bash
npm run build
```

2. Iniciar el servidor:
```bash
npm start
```

La aplicación estará disponible en `http://localhost:5000`

## 🎯 Cómo Jugar

### 1. Crear una Sala
- Selecciona la versión del juego (A o B)
- Ingresa tu nombre
- Genera un código de sala o ingresa uno personalizado
- Comparte el código con los demás jugadores

### 2. Unirse a una Sala
- Los jugadores ingresan el mismo código de sala
- Esperan a que todos estén listos
- El anfitrión inicia el juego cuando todos están preparados

### 3. Mecánica del Juego
- 6 jugadores trabajan en línea secuencial
- Cada jugador lanza un dado en su turno
- Decide cuántas fichas mover basado en:
  - El resultado del dado
  - Las fichas disponibles del jugador anterior (o buffer)
- El objetivo varía según la versión:
  - **Versión A**: Maximizar throughput en 10 rondas
  - **Versión B**: Completar 35 fichas en el menor número de rondas

### 4. Comparación
- Al finalizar, compara los resultados entre:
  - Ronda 1 (sistema acoplado)
  - Ronda 2 (sistema desacoplado con buffers DDMRP)

## 📱 Compatibilidad

- ✅ Chrome, Firefox, Safari, Edge (últimas versiones)
- ✅ Dispositivos móviles iOS y Android
- ✅ Tablets
- ✅ Computadoras de escritorio

## 🏗️ Estructura del Proyecto

```
version2/
├── server/
│   └── server.js          # Servidor Node.js + Socket.IO
├── client/
│   ├── public/
│   │   └── index.html     # HTML base
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   │   ├── WelcomeScreen.js
│   │   │   ├── LobbyScreen.js
│   │   │   ├── GameBoard.js
│   │   │   ├── ResultsScreen.js
│   │   │   ├── PlayerNode.js
│   │   │   ├── InventoryBox.js
│   │   │   ├── BufferNode.js
│   │   │   └── ThroughputBox.js
│   │   ├── styles/        # Estilos CSS
│   │   ├── utils/         # Utilidades (Socket)
│   │   ├── App.js         # Componente principal
│   │   └── index.js       # Punto de entrada
│   └── package.json       # Dependencias del cliente
├── package.json           # Dependencias del servidor
├── .env.example           # Ejemplo de variables de entorno
└── README.md             # Este archivo
```

## 🔧 Configuración Avanzada

### Cambiar el Puerto del Servidor
Edita el archivo `.env`:
```
PORT=5000
```

### Cambiar la URL del Servidor (Producción)
Edita `client/.env`:
```
REACT_APP_SERVER_URL=https://tu-servidor.com
```

### Despliegue en Producción

#### Opción 1: Heroku
```bash
# Instalar Heroku CLI
heroku create nombre-app
git push heroku main
```

#### Opción 2: VPS (Ubuntu/Debian)
```bash
# Instalar Node.js
sudo apt update
sudo apt install nodejs npm

# Instalar dependencias
npm run install-all

# Construir cliente
npm run build

# Usar PM2 para mantener el servidor activo
npm install -g pm2
pm2 start server/server.js --name juego-ddmrp
pm2 save
pm2 startup
```

## 🐛 Solución de Problemas

### El cliente no se conecta al servidor
- Verifica que las URLs en `.env` sean correctas
- Asegúrate de que el servidor esté corriendo
- Revisa la consola del navegador para errores

### Los jugadores no se ven en la sala
- Verifica la conexión a Internet
- Asegúrate de usar el mismo código de sala
- Recarga la página

### El juego se desincroniza
- Todos los jugadores deben tener buena conexión
- Evita cerrar el navegador durante el juego
- Si ocurre, el anfitrión puede terminar y reiniciar

## 📚 Conceptos DDMRP

Este juego ilustra conceptos clave de DDMRP:

- **Variabilidad**: Fluctuaciones aleatorias (simuladas con dados)
- **Propagación de variabilidad**: Cómo se amplifica en sistemas acoplados
- **Buffers estratégicos**: Puntos de desacople que protegen el flujo
- **Throughput**: Tasa de salida del sistema
- **Inventario en proceso**: Acumulación entre estaciones

## 👥 Contribuir

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de uso educativo.

## 📞 Soporte

Para preguntas o problemas:
- Abre un issue en GitHub
- Contacta al equipo de desarrollo

---

**Desarrollado para capacitaciones DDMRP** 🎓
