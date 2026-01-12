# 🏗️ Arquitectura del Sistema - Juego DDMRP Multijugador

## 📊 Stack Tecnológico Completo

### Backend (Servidor)
| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Node.js | 14+ | Runtime de JavaScript del lado del servidor |
| Express | ^4.18.2 | Framework web minimalista para Node.js |
| Socket.IO | ^4.6.1 | Comunicación bidireccional en tiempo real |
| CORS | ^2.8.5 | Middleware para habilitar CORS |
| dotenv | ^16.0.3 | Gestión de variables de entorno |
| nodemon | ^3.0.1 | Auto-reinicio del servidor en desarrollo |
| concurrently | ^8.2.0 | Ejecución simultánea de servidor y cliente |

### Frontend (Cliente)
| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| React | ^18.2.0 | Biblioteca para construir interfaces de usuario |
| React DOM | ^18.2.0 | Renderizado de componentes React en el DOM |
| Socket.IO Client | ^4.6.1 | Cliente para comunicación con Socket.IO |
| React Scripts | 5.0.1 | Scripts de configuración de Create React App |
| CSS3 | - | Estilos responsivos y animaciones |

## 🔄 Flujo de Comunicación

```
┌─────────────────┐         WebSocket          ┌─────────────────┐
│                 │◄──────────────────────────►│                 │
│  Cliente React  │                             │ Servidor Node.js│
│  (Socket.IO     │                             │ (Socket.IO      │
│   Client)       │                             │   Server)       │
│                 │                             │                 │
└────────┬────────┘                             └────────┬────────┘
         │                                               │
         │  Eventos:                                     │  Gestión:
         │  - joinRoom                                   │  - Salas (Map)
         │  - playerReady                                │  - Estado del juego
         │  - startGame                                  │  - Validaciones
         │  - rollDice                                   │  - Broadcast a sala
         │  - movePieces                                 │
         │  - replenishBuffer                            │
         └───────────────────────────────────────────────┘
```

## 🎯 Arquitectura de Componentes React

```
App (Gestor principal de estado)
├── WelcomeScreen (Pantalla de bienvenida)
│   └── Selección de versión y unión a sala
├── LobbyScreen (Sala de espera)
│   ├── Lista de jugadores
│   └── Configuración del juego
├── GameBoard (Tablero de juego)
│   ├── PlayerNode × 6
│   ├── InventoryBox × 4 o 2 (según modo)
│   ├── BufferNode × 0 o 2 (según modo)
│   ├── ThroughputBox × 1
│   └── Panel de información lateral
└── ResultsScreen (Pantalla de resultados)
    └── Estadísticas y comparación
```

## 🗃️ Estructura de Datos

### GameRoom (Servidor)
```javascript
{
  roomId: String,           // ID único de la sala
  players: Array[Player],   // Lista de jugadores (máx 6)
  maxPlayers: 6,           // Límite de jugadores
  gameStarted: Boolean,    // Estado del juego
  gameState: GameState,    // Estado completo del juego
  host: String             // Socket ID del anfitrión
}
```

### Player (Servidor - Lobby)
```javascript
{
  socketId: String,        // ID único del socket
  name: String,           // Nombre del jugador
  avatar: String,         // Emoji del jugador
  playerNumber: Number,   // Posición (1-6)
  isReady: Boolean,       // Estado de preparación
  isHost: Boolean         // Es anfitrión
}
```

### GameState (Estado del Juego)
```javascript
{
  version: 'A' | 'B',              // Versión del juego
  mode: 'coupled' | 'decoupled',   // Modo de juego
  currentRound: Number,            // Ronda actual
  currentPlayer: Number,           // Jugador actual (1-6)
  selectedRounds: String,          // 'both', 'round1', 'round2'
  players: Array[GamePlayer],      // Jugadores con inventarios
  buffers: Array[Buffer] | null,   // Buffers (solo modo decoupled)
  throughput: Number,              // Throughput acumulado
  totalInventoryHistory: Array,    // Historial de inventario total
  message: String,                 // Mensaje del último movimiento
  isComplete: Boolean,             // Juego terminado
  needsReplenishment: Object | null, // Reposición pendiente
  waitingForMove: Object | null    // Esperando decisión de jugador
}
```

### GamePlayer (Jugador en Partida)
```javascript
{
  id: Number,             // ID del jugador (1-6)
  name: String,          // Nombre
  avatar: String,        // Emoji
  socketId: String,      // Socket ID
  inventory: Number,     // Fichas en inventario
  lastRoll: Number | null,   // Último dado lanzado
  lastMoved: Number | null   // Últimas fichas movidas
}
```

### Buffer (Solo modo desacoplado)
```javascript
{
  id: Number,            // ID del buffer (1 o 2)
  level: Number,         // Nivel actual
  capacity: Number,      // Capacidad máxima (5)
  target: Number,        // Nivel objetivo (5)
  replenishments: Number // Cantidad de reposiciones
}
```

## 🔌 Eventos Socket.IO

### Eventos del Cliente → Servidor

| Evento | Parámetros | Descripción |
|--------|-----------|-------------|
| `joinRoom` | `{ roomId, playerName }` | Unirse a una sala |
| `playerReady` | `{ roomId }` | Marcar jugador como listo |
| `startGame` | `{ roomId, version, selectedRounds }` | Iniciar juego (solo host) |
| `rollDice` | `{ roomId }` | Lanzar dado |
| `movePieces` | `{ roomId, moveValue }` | Mover fichas |
| `replenishBuffer` | `{ roomId }` | Reponer buffer |
| `endGame` | `{ roomId }` | Terminar juego |
| `startNextRound` | `{ roomId }` | Iniciar siguiente ronda |
| `disconnect` | - | Desconexión del jugador |

### Eventos del Servidor → Cliente

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `playerJoined` | `{ player, players, isHost }` | Confirmación de unión |
| `playerListUpdate` | `{ players }` | Actualización de lista de jugadores |
| `gameStarted` | `{ gameState }` | Juego iniciado |
| `diceRolled` | `{ gameState, waitingForMove }` | Dado lanzado |
| `gameStateUpdate` | `{ gameState }` | Estado del juego actualizado |
| `error` | `{ message }` | Error en operación |

## 📱 Diseño Responsive

### Breakpoints

| Dispositivo | Ancho | Cambios |
|-------------|-------|---------|
| Móvil | < 480px | Grid 1 columna, fuente reducida, panel fijo abajo |
| Tablet | 481px - 768px | Grid 2 columnas, fuente media |
| Laptop | 769px - 1024px | Grid 3-4 columnas, panel lateral |
| Desktop | > 1024px | Grid completo 4 columnas, todas las características |

### Técnicas Utilizadas

- **CSS Grid**: Layout flexible de jugadores
- **Flexbox**: Centrado y alineación
- **clamp()**: Fuentes fluidas y responsivas
- **Media Queries**: Adaptación por dispositivo
- **Viewport Units**: Sizing relativo a pantalla
- **CSS Variables**: Temas y colores consistentes

## 🔐 Seguridad y Validaciones

### Servidor
- Validación de límite de jugadores (máx 6)
- Verificación de sala existente antes de unirse
- Solo el host puede iniciar el juego
- Validación de movimientos según reglas del juego
- Limpieza automática de salas vacías

### Cliente
- Validación de entrada de nombre (1-15 caracteres)
- Validación de código de sala
- Validación de número de fichas a mover
- Feedback visual de errores

## ⚡ Optimizaciones

### Performance
- Componentes React funcionales con Hooks
- Actualización selectiva de estado
- Renderizado condicional
- CSS optimizado con selectores específicos
- Socket.IO con transporte optimizado (WebSocket + polling fallback)

### UX/UI
- Animaciones suaves (CSS transitions)
- Feedback inmediato de acciones
- Estados de carga visibles
- Mensajes de error claros
- Indicadores de turno destacados

## 🧪 Testing Recomendado

### Backend
```bash
# Pruebas de Socket.IO
- Conexión/desconexión de clientes
- Creación y unión a salas
- Límite de jugadores
- Sincronización de estado
- Manejo de desconexiones inesperadas
```

### Frontend
```bash
# Pruebas de componentes
- Renderizado de pantallas
- Interacción de usuario
- Validaciones de formularios
- Actualización de estado
- Responsive en diferentes dispositivos
```

## 🚀 Escalabilidad

### Consideraciones Futuras

1. **Redis Adapter**: Para Socket.IO multi-servidor
2. **Base de Datos**: MongoDB para persistencia de partidas
3. **Autenticación**: JWT para usuarios registrados
4. **Analytics**: Tracking de métricas y estadísticas
5. **Chat**: Sistema de mensajería entre jugadores
6. **Replay**: Grabación y reproducción de partidas
7. **Rankings**: Tabla de líderes global
8. **Temas**: Personalización de colores

## 📈 Monitoreo

Métricas importantes a monitorear:

- Conexiones activas simultáneas
- Número de salas activas
- Latencia de Socket.IO
- Errores del servidor
- Uso de memoria
- CPU del servidor

---

**Última actualización**: Enero 2026
