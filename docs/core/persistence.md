# Persistence

## 1. Objetivo

Persistence es el componente del Core responsable de proporcionar la infraestructura de almacenamiento de la aplicación.

Centraliza la conexión, administración de transacciones y mecanismos generales de acceso a datos. Los modelos, repositorios y operaciones específicas pertenecen a cada módulo.

## 2. Tecnología inicial

- Base de datos: SQLite.
- ORM: Sequelize.
- Ejecución: Electron Main Process.

## 3. Distribución de responsabilidades

**Core / Persistence**

- Inicialización y administración de la conexión.
- Administración de transacciones.
- Coordinación de migraciones.
- Provisión de la instancia de base de datos.
- Tipos e interfaces generales de persistencia.

**Módulos**

- Definición de modelos y relaciones.
- Implementación de repositorios.
- Consultas y operaciones sobre sus entidades.
- Migraciones correspondientes a sus propias tablas.

El Core no debe contener modelos ni repositorios específicos de los módulos.

## 4. Estructura

```text
src/
├── core/
│   └── persistence/
│       ├── database.ts
│       ├── initialize.ts
│       ├── transaction-manager.ts
│       ├── migration-runner.ts
│       └── types.ts
│
└── modules/
    ├── stock/
    │   ├── models/
    │   ├── repositories/
    │   ├── services/
    │   └── migrations/
    │
    └── pos/
        ├── models/
        ├── repositories/
        ├── services/
        └── migrations/
```

## 5. Inicialización de la base de datos

La inicialización estará a cargo del Core, que será responsable de crear la conexión con SQLite y ponerla a disposición de los módulos.

El proceso tendrá tres pasos:

1. El Core crea la instancia de Sequelize y establece la conexión.
2. Los módulos registran sus modelos y relaciones utilizando esa instancia.
3. El Core ejecuta las migraciones y habilita el acceso a la base de datos.

### Conexión

`core/persistence/database.ts`

```typescript
import { Sequelize } from "sequelize";

export const database = new Sequelize({
  dialect: "sqlite",
  storage: "./data/application.sqlite",
  logging: false,
});
```

### Registro de modelos

Cada módulo registra sus propios modelos y relaciones.

`modules/stock/models/index.ts`

```typescript
import { ProductModel } from "./product.model";
import { CategoryModel } from "./category.model";

export function registerStockModels() {
  ProductModel.belongsTo(CategoryModel);
  CategoryModel.hasMany(ProductModel);
}
```

### Inicialización general

`core/persistence/initialize.ts`

```typescript
import { database } from "./database";
import { registerStockModels } from "../../modules/stock/models";
import { registerPosModels } from "../../modules/pos/models";

export async function initializePersistence() {
  await database.authenticate();

  registerStockModels();
  registerPosModels();

  // Ejecutar migraciones después de registrar los modelos.
}
```

**Consideraciones:**

- Debe existir una única instancia de Sequelize compartida.
- Cada módulo registra sus propios modelos y relaciones.
- El Core controla el orden de inicialización.
- No deben permitirse operaciones antes de completar la inicialización.

## 6. Repositorios

Los repositorios pertenecen a los módulos, no al Core.

Cada módulo implementa sus repositorios para gestionar las operaciones sobre sus propias entidades.

Por ejemplo:

```text
modules/stock/
├── models/
│   └── product.model.ts
├── repositories/
│   └── product.repository.ts
└── services/
    └── product.service.ts
```

Los servicios utilizan repositorios mediante contratos, evitando depender directamente de Sequelize.

### Contrato de repositorio

```typescript
export interface IProductRepository {
  findById(id: number): Promise<Product | null>;
  create(data: CreateProductDTO): Promise<Product>;
}
```

La implementación inicial utiliza Sequelize, pero el contrato permite desarrollar implementaciones alternativas sin modificar las reglas de negocio de los servicios.

## 7. Transacciones

El Core proporciona un mecanismo común para administrar transacciones de base de datos.

Esto permite que diferentes repositorios, incluso pertenecientes a distintos módulos, participen en una misma operación atómica.

Por ejemplo, al registrar una venta:

1. Crear la venta en POS.
2. Registrar sus detalles.
3. Descontar las existencias en Stock.

Si alguna operación falla, todos los cambios deben revertirse.

### Administrador de transacciones

`core/persistence/transaction-manager.ts`

```typescript
import { database } from "./database";
import { Transaction } from "sequelize";

export class TransactionManager {
  async execute<T>(
    callback: (transaction: Transaction) => Promise<T>
  ): Promise<T> {
    return database.transaction(callback);
  }
}
```

### Uso desde los repositorios

Los repositorios reciben la transacción para ejecutar sus operaciones dentro de ella.

```typescript
async create(data: SaleDTO, transaction: Transaction) {
  return SaleModel.create(data, { transaction });
}
```

```typescript
async updateStock(
  id: number,
  quantity: number,
  transaction: Transaction
) {
  return ProductModel.decrement("stock", {
    by: quantity,
    where: { id },
    transaction,
  });
}
```

### Coordinación de operaciones

El servicio que coordina el caso de uso utiliza ambos repositorios:

```typescript
async createSale(data: SaleDTO) {
  return this.transactionManager.execute(async (transaction) => {
    const sale = await this.saleRepository.create(data, transaction);

    for (const item of data.items) {
      await this.stockRepository.updateStock(
        item.productId,
        item.quantity,
        transaction
      );
    }

    return sale;
  });
}
```

**Consideraciones:**

- El Core administra la transacción, pero no conoce las operaciones comerciales.
- Los repositorios deben aceptar una transacción cuando corresponda.
- Todos los repositorios involucrados deben utilizar la misma transacción.
- Si ocurre un error, Sequelize revierte automáticamente los cambios.
- La coordinación de operaciones entre módulos corresponde a los servicios que implementan el caso de uso.

## 8. Migraciones

Las migraciones permiten modificar la estructura de la base de datos a medida que evoluciona la aplicación, sin recrearla ni perder los datos existentes.

La responsabilidad estará dividida:

- **Módulos:** definen sus propias migraciones, indicando qué tablas o estructuras necesitan crear, modificar o eliminar.
- **Core:** coordina y ejecuta las migraciones de todos los módulos y registra cuáles ya fueron aplicadas.

### Organización

```text
modules/
├── stock/
│   └── migrations/
│       ├── 001-create-categories.ts
│       └── 002-create-products.ts
│
└── pos/
    └── migrations/
        ├── 001-create-sales.ts
        └── 002-create-sale-details.ts

core/
└── persistence/
    └── migration-runner.ts
```

### Ejemplo de migración

Cada migración define dos operaciones:

- `up`: aplica el cambio.
- `down`: revierte el cambio.

```typescript
import { DataTypes, QueryInterface } from "sequelize";

export const migration = {
  async up(queryInterface: QueryInterface) {
    await queryInterface.createTable("products", {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      stock: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.dropTable("products");
  },
};
```

### Ejecución

El Core utiliza un `MigrationRunner` que:

1. Descubre las migraciones registradas por los módulos.
2. Consulta cuáles ya fueron ejecutadas.
3. Ejecuta únicamente las pendientes, respetando su orden.
4. Registra cada migración completada en una tabla de control.

La ejecución debe realizarse antes de habilitar las operaciones de la aplicación.

**Consideraciones:**

- Cada módulo administra sus propias migraciones.
- El Core centraliza su ejecución y seguimiento.
- Las migraciones aplicadas no deben ejecutarse nuevamente.
- Los cambios deben realizarse de forma segura para evitar pérdidas accidentales de datos.
- El orden de ejecución debe contemplar las dependencias entre módulos.

## 9. Consideraciones generales

- Persistence pertenece al Core y proporciona infraestructura compartida.
- Los modelos, repositorios y migraciones específicas pertenecen a cada módulo.
- Los servicios deben depender de contratos de repositorios y no de implementaciones concretas.
- Las transacciones deben permitir operaciones que involucren varios módulos.
- La inicialización debe completarse antes de habilitar las operaciones de la aplicación.
- La implementación inicial estará basada exclusivamente en SQLite y Sequelize.
- La arquitectura debe evitar acoplar las reglas de negocio a Sequelize.