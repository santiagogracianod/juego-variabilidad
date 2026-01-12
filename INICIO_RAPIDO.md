# 🚀 Inicio Rápido - Juego DDMRP Multijugador

Guía rápida para poner en marcha el juego en 5 minutos.

## ⚡ Instalación Express

### 1. Instalar Dependencias (2 minutos)

```bash
# En la carpeta version2/
npm run install-all
```

Este comando instalará:
- Dependencias del servidor (Express, Socket.IO, etc.)
- Dependencias del cliente (React, Socket.IO Client, etc.)

### 2. Configurar Variables de Entorno (30 segundos)

```bash
# Crear archivo .env en la raíz
cp .env.example .env

# Crear archivo .env en client/
cp client/.env.example client/.env
```

**No necesitas modificar nada** para desarrollo local.

### 3. Iniciar la Aplicación (1 minuto)

```bash
npm run dev
```

Esto iniciará:
- ✅ Servidor backend en `http://localhost:5000`
- ✅ Cliente React en `http://localhost:3000`

**¡Listo!** Abre tu navegador en `http://localhost:3000`

## 🎮 Prueba Rápida

### Para probar localmente con múltiples jugadores:

1. **Primer Jugador (Anfitrión)**:
   - Abre `http://localhost:3000`
   - Selecciona una versión (A o B)
   - Ingresa tu nombre: "Jugador 1"
   - Clic en "🎲 Generar" para crear código de sala
   - Copia el código generado (ej: "ABC123")
   - Clic en "Unirse a la Sala 🚀"

2. **Segundo Jugador en adelante**:
   - Abre una **nueva pestaña** o **ventana privada**
   - Ve a `http://localhost:3000`
   - Selecciona la misma versión
   - Ingresa un nombre diferente: "Jugador 2", "Jugador 3", etc.
   - Ingresa el **mismo código de sala** ("ABC123")
   - Clic en "Unirse a la Sala 🚀"

3. **Iniciar Juego**:
   - El anfitrión verá a todos los jugadores en la sala
   - Los demás jugadores hacen clic en "Marcar como Listo"
   - El anfitrión selecciona qué rondas jugar
   - Clic en "🚀 Iniciar Juego"

## 📱 Probar en Dispositivos Móviles

### En tu red local:

1. **Obtener tu IP local**:
   ```bash
   # En Linux/Mac
   ifconfig | grep "inet "

   # En Windows
   ipconfig
   ```
   Busca algo como `192.168.1.X`

2. **Modificar configuración del cliente**:

   Edita `client/.env`:
   ```
   REACT_APP_SERVER_URL=http://192.168.1.X:5000
   ```
   (Reemplaza X con tu IP)

3. **Reiniciar el cliente**:
   ```bash
   # Detén npm run dev (Ctrl+C)
   npm run dev
   ```

4. **Acceder desde móvil**:
   - Conecta tu móvil a la misma red WiFi
   - Abre el navegador del móvil
   - Ve a `http://192.168.1.X:3000`

## 🔧 Comandos Útiles

```bash
# Desarrollo (servidor + cliente)
npm run dev

# Solo servidor
npm run server

# Solo cliente
cd client && npm start

# Construir para producción
npm run build

# Iniciar en producción
npm start
```

## ❓ Solución de Problemas Comunes

### Error: "Puerto 3000 ya está en uso"
```bash
# Linux/Mac
killall -9 node

# Windows
taskkill /F /IM node.exe
```

### Error: "Cannot find module"
```bash
# Reinstalar dependencias
rm -rf node_modules client/node_modules
npm run install-all
```

### Los jugadores no se conectan
- Verifica que el servidor esté corriendo (puerto 5000)
- Asegúrate de usar el mismo código de sala
- Revisa la consola del navegador (F12) para errores

### El juego se ve mal en móvil
- Asegúrate de tener la última versión
- Limpia la caché del navegador
- Prueba en modo privado/incógnito

## 🎯 Primeros Pasos en el Juego

1. **Seleccionar Versión**:
   - **Versión A**: 10 rondas fijas, maximizar throughput
   - **Versión B**: Completar 35 fichas, minimizar rondas

2. **Crear/Unirse a Sala**:
   - Máximo 6 jugadores
   - Comparte el código de sala

3. **Configurar**:
   - Elegir si jugar ambas rondas o solo una
   - Todos marcan "Listo"

4. **Jugar**:
   - Cada jugador tira el dado en su turno
   - Decide cuántas fichas mover (máximo = dado o disponible)
   - El sistema valida automáticamente

5. **Comparar**:
   - Al final, compara resultados
   - Observa la diferencia entre sistemas acoplados y desacoplados

## 📚 Recursos Adicionales

- `README.md` - Documentación completa
- `ARQUITECTURA.md` - Detalles técnicos del sistema
- Versión original en `v1/` - Referencia de la versión single-player

## 🆘 Ayuda

Si encuentras problemas:
1. Revisa esta guía
2. Consulta el README.md completo
3. Revisa la consola del navegador (F12)
4. Verifica los logs del servidor

---

**¡Disfruta del juego!** 🎲🎮
