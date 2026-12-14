# Core – Guía general de arquitectura

## 1. Objetivo del proyecto

Desarrollar una suite de herramientas administrativas y comerciales utilizando Electron, pensada inicialmente para trabajar de forma local, pero con una arquitectura modular que permita ampliar sus funcionalidades en el futuro.

La aplicación incluirá módulos independientes, como:

- POS (Punto de Venta).
- Stock.
- Caja.
- Estadísticas.
- Otros módulos que puedan incorporarse posteriormente.

El Core será el núcleo de la aplicación y proporcionará los servicios e infraestructura compartidos que necesitan estos módulos.

## 2. Arquitectura general

Se utilizará una arquitectura modular, donde el Core proporciona funcionalidades comunes y cada módulo mantiene sus propias responsabilidades y lógica de negocio.

La distribución general será:

```text
src/
├── core/
│   ├── persistence/
│   ├── identity/
│   ├── authorization/
│   ├── events/
│   ├── audit/
│   ├── modules/
│   ├── configuration/
│   └── ...
│
├── modules/
│   ├── pos/
│   ├── stock/
│   ├── cashbox/
│   └── statistics/
│
├── preload/
│
└── renderer/
```

**Core:** administra la infraestructura, los servicios compartidos y la comunicación interna.

**Modules:** contienen las funcionalidades comerciales y administrativas. Cada módulo mantiene sus propios modelos, repositorios, servicios y componentes específicos.

**Preload:** expone de forma controlada las funcionalidades del proceso principal mediante IPC.

**Renderer:** contiene la interfaz gráfica y consume las funcionalidades expuestas por Preload.

El acceso a SQLite, Sequelize y otras operaciones sensibles debe permanecer en Electron Main. El Renderer no debe acceder directamente a Node.js ni a la base de datos.

## 3. Componentes del Core

El Core contempla los siguientes componentes:

| Componente | Responsabilidad |
|---|---|
| Foundation / Runtime | Inicialización, ciclo de vida y funcionamiento general de la aplicación. |
| Persistence | Conexión, almacenamiento, transacciones y migraciones. |
| Identity | Usuarios, autenticación y sesiones locales. |
| Authorization | Administración de roles y permisos mediante RBAC. |
| Events Bus | Comunicación entre componentes y módulos mediante eventos. |
| Audit | Registro de operaciones y acciones relevantes. |
| Module Registry | Registro y administración de los módulos disponibles. |
| Configuration | Configuración global y preferencias locales. |
| Logging | Registro técnico de actividad y errores. |
| Error Handling | Tratamiento centralizado y uniforme de errores. |
| Dependency Injection | Administración de dependencias entre servicios y componentes. |
| Execution Pipeline | Flujo común de ejecución de operaciones, incluyendo validaciones y autorización cuando corresponda. |

### Decisiones arquitectónicas establecidas

- **Eventos:** sistema híbrido, con eventos en memoria y persistencia cuando corresponda.
- **Permisos:** RBAC (Role-Based Access Control).
- **Módulos:** registro estático; los módulos se declaran previamente.
- **Auditoría:** sistema híbrido, con registros automáticos y eventos explícitos según la operación.

Estas decisiones sirven como orientación general. Cada componente deberá tener su funcionamiento detallado definido antes de implementarlo.

## 4. Criterios arquitectónicos

- El Core debe ser independiente de las reglas de negocio de los módulos.
- Los módulos deben mantener sus propias entidades, modelos, repositorios y servicios.
- Los módulos deben utilizar los servicios compartidos del Core en lugar de implementar soluciones duplicadas.
- Las dependencias entre componentes deben estar controladas mediante contratos e interfaces cuando corresponda.
- Se debe evitar el acoplamiento innecesario entre módulos.
- Las operaciones que involucren varios módulos deben poder coordinarse sin comprometer la integridad de los datos.
- La arquitectura debe priorizar la simplicidad y evitar abstracciones o funcionalidades que no sean necesarias.

## 5. Alcance inicial

La primera versión estará orientada exclusivamente al funcionamiento local.

Se contempla:

- SQLite como base de datos.
- Sequelize como ORM.
- Electron Main como entorno de ejecución de las operaciones del Core.
- Persistencia local compartida entre módulos.
- Autenticación y autorización locales.
- Comunicación interna entre módulos.
- Registro de operaciones y errores.

No forma parte del alcance inicial desarrollar:

- Backend remoto.
- Conexiones con bases de datos externas.
- Sincronización entre dispositivos.
- Sincronización offline/online.
- Servicios SaaS o infraestructura en la nube.

El proyecto será open source y deberá evitar decisiones que impidan futuras extensiones, pero no se deben implementar anticipadamente funcionalidades que no pertenecen a esta primera versión.

## 6. Documentación y desarrollo

La documentación específica de cada componente define su funcionamiento y sirve como referencia principal para su implementación.

El agente debe:

1. Leer esta guía para comprender la arquitectura general.
2. Consultar la documentación específica del componente que va a desarrollar.
3. Respetar las responsabilidades y decisiones ya establecidas.
4. Evitar implementar funcionalidades pertenecientes a otros componentes sin necesidad.
5. Mantener una implementación simple, modular y coherente con el diseño general.

Si encuentra contradicciones, decisiones sin definir o problemas arquitectónicos, debe comunicarlos antes de introducir cambios importantes.

## 7. Primera etapa de desarrollo: Persistence

El primer componente que debe implementarse es Persistence, ya que proporciona la infraestructura de almacenamiento utilizada por los demás componentes del Core y los módulos.

**Documentación de referencia:** `docs/core/persistence.md`

El agente deberá leer este documento completo antes de comenzar.

La implementación deberá contemplar:

- Inicialización y administración de SQLite mediante Sequelize.
- Registro de modelos pertenecientes a los módulos.
- Administración centralizada de transacciones.
- Coordinación de migraciones.
- Separación entre infraestructura del Core y repositorios específicos de los módulos.

No debe adelantarse la implementación de otros componentes del Core. El objetivo de esta primera etapa es completar y verificar Persistence antes de continuar con el resto de la arquitectura.