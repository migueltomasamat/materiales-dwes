# Introducción práctica a MongoDB (`mongosh`)

**MongoDB** es una base de datos **NoSQL documental** que almacena información en documentos **BSON** (*Binary JSON*) organizados en colecciones flexibles (complemento práctico de las unidades [UD6](../../temario/ud06/index.md) y [UD9](../../temario/ud09/index.md)).

## Tipos principales de bases de datos NoSQL

- **Documentales** (*MongoDB*): documentos JSON/BSON anidados con gran flexibilidad de esquema y fácil escalado horizontal.
- **Clave-valor** (*Redis*): pares clave → valor en memoria con latencias inferiores al milisegundo (caché, sesiones, colas).
- **Columna ancha** (*Cassandra*): tablas con columnas dinámicas orientadas a escrituras masivas e IoT.
- **Grafos** (*Neo4j*): nodos y aristas para redes sociales, recomendaciones y detección de fraude.

## Operaciones CRUD básicas en `mongosh`

```javascript title="CRUD básico sobre la colección inmuebles"
// Seleccionar base de datos e insertar un documento
use inmobiliaria_logs;

db.inmuebles.insertOne({
  num_catastro: "1234567YM1234S0001AB",
  ciudad: "Petrer",
  precio: 185000,
  extras: ["ascensor", "garaje", "terraza"],
  caracteristicas: { metros: 105, habitaciones: 3 }
});

// Consultar con filtros, operadores y proyección
db.inmuebles.find(
  { ciudad: "Petrer", precio: { $lte: 200000 } },
  { num_catastro: 1, precio: 1, _id: 0 }
);

// Consultar campos embebidos y operadores lógicos ($or)
db.inmuebles.find({
  "caracteristicas.metros": { $gte: 90 },
  $or: [{ ciudad: "Petrer" }, { ciudad: "Elda" }]
});

// Actualizar y eliminar
db.inmuebles.updateOne(
  { num_catastro: "1234567YM1234S0001AB" },
  { $set: { precio: 179000 } }
);
db.inmuebles.deleteOne({ num_catastro: "1234567YM1234S0001AB" });
```

## Validación de esquema (`$jsonSchema`)

Aunque MongoDB es flexible, en producción conviene validar el esquema mínimo de cada colección:

```javascript title="Creación de colección con validador $jsonSchema"
db.createCollection("inmuebles_validados", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["num_catastro", "ciudad", "precio"],
      properties: {
        num_catastro: { bsonType: "string" },
        ciudad:       { bsonType: "string" },
        precio:       { bsonType: "int", minimum: 1 }
      }
    }
  }
});
```

## Consultas complejas: *Aggregation Pipeline*

El *Aggregation Pipeline* transforma los documentos mediante etapas encadenadas (`$match`, `$project`, `$group`, `$sort`, `$out`):

```javascript title="Precio medio y total de inmuebles por ciudad"
db.inmuebles.aggregate([
  { $match: { precio: { $gt: 0 } } },
  { $group: { _id: "$ciudad", media: { $avg: "$precio" }, total: { $sum: 1 } } },
  { $sort: { media: -1 } }
]);
```

- Documentación oficial: [Operadores de consulta en MongoDB](https://www.mongodb.com/docs/manual/reference/operator/query/)

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
