# Identity

## 1. Objetivo

Identity es el componente de Core responsable de administrar los usuarios, la autenticación y las sesiones de la aplicación.

Su propósito es proporcionar una identidad verificable para cada operación realizada dentro del sistema, permitiendo conocer qué usuario está utilizando la aplicación y quién ejecuta cada acción.

## 2. Responsabilidades

Identity se encarga de:

- Crear, consultar, modificar y administrar usuarios locales.
- Autenticar usuarios mediante sus credenciales.
- Administrar el inicio y cierre de sesión.
- Mantener la información del usuario actualmente autenticado.
- Proporcionar el contexto de identidad al resto de Core y a los módulos.
- Gestionar el cambio obligatorio de credenciales iniciales.

La administración de roles y permisos corresponde exclusivamente a Authorization.

## 3. Usuario inicial

> **Estado actual:** pendiente de implementación. Por ahora no se crea automáticamente ningún usuario inicial ni se asigna el rol `superadmin`.

Cuando se implemente, la aplicación deberá contar con un usuario inicial de superadministrador desde su primera instalación.

Durante la inicialización de la base de datos:

1. Se comprueba si existe el usuario inicial.
2. Si no existe, se crea con las credenciales iniciales definidas para la instalación.
3. Se le asigna el rol `superadmin`, gestionado por Authorization.
4. Se establece que debe cambiar su contraseña en el primer inicio de sesión.

El usuario no podrá acceder a las funcionalidades normales del sistema hasta completar el cambio de contraseña.

**Consideraciones:**
- La contraseña debe almacenarse utilizando un algoritmo seguro de hash, nunca en texto plano.
- La contraseña inicial será una contraseña genérica definida para la instalación, por ejemplo `12345678`.
- El cambio obligatorio debe quedar registrado para que no vuelva a solicitarse en los siguientes inicios de sesión.

## 4. Estructura sugerida

```text
src/
└── core/
    └── identity/
        ├── models/
        │   └── user.model.ts
        ├── repositories/
        │   └── user.repository.ts
        ├── services/
        │   ├── authentication.service.ts
        │   ├── user.service.ts
        │   └── session.service.ts
        └── types.ts
```

## 5. Funcionamiento básico

El flujo de autenticación será:

1. El usuario introduce sus credenciales.
2. Identity verifica las credenciales.
3. Si son correctas, crea una sesión local.
4. Proporciona la identidad del usuario autenticado al resto de la aplicación.
5. Si el usuario tiene pendiente el cambio obligatorio de contraseña, debe completarlo antes de acceder al sistema.

Ejemplo conceptual:

```typescript
const result = await identity.login({
  username: "admin",
  password: "initial-password"
});

if (result.requiresPasswordChange) {
  // Mostrar pantalla de cambio obligatorio.
}
```

Una vez autenticado, otros componentes podrán consultar la identidad actual:

```typescript
const currentUser = identity.getCurrentUser();

console.log(currentUser.id);
console.log(currentUser.username);
```

## 6. Sesiones

Identity administra las sesiones locales de la aplicación.

Debe permitir:

- Iniciar sesión.
- Consultar la sesión actual.
- Cerrar sesión.
- Identificar al usuario asociado a cada sesión.

El cierre de sesión debe invalidar la sesión activa y eliminar el contexto de identidad correspondiente.

## 7. Consideraciones generales

- Identity pertenece a Core y es independiente de los módulos comerciales.
- Los módulos no deben implementar sus propios mecanismos de autenticación.
- Los módulos deben poder consultar la identidad del usuario que ejecuta una operación.
- Las contraseñas deben almacenarse mediante hashes seguros.
- La asignación y verificación de roles y permisos corresponde a Authorization.
- La implementación inicial contempla exclusivamente usuarios y sesiones locales.