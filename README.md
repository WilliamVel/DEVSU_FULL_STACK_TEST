# Devsu Test Full Stack

Aplicación web para gestión de clientes, cuentas bancarias y movimientos. Incluye generación de reportes en PDF.

## Tecnologías

**Backend:**
- Java 21
- Spring Boot 3.4.1
- PostgreSQL 15
- JPA/Hibernate
- MapStruct
- OpenAPI/Swagger

**Frontend:**
- Angular 20
- TypeScript
- RxJS
- Jest para testing

## Requisitos previos

- Docker y Docker Compose
- Java 21
- Node.js 18+
- Maven 3.9+

## Instalación y ejecución

### Con Docker

```bash
docker-compose up --build
```

Servicios disponibles:
- Backend: http://localhost:8080
- Frontend: http://localhost:4200
- PostgreSQL: localhost:5432

### Sin Docker

**Base de datos:**
```bash
docker-compose up -d postgres
```

**Backend:**
```bash
cd ms_banking_services
./mvnw spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

## Estructura del proyecto

```
├── ms_banking_services/    # Backend Spring Boot
│   ├── src/
│   └── pom.xml
├── frontend/                # Frontend Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/       # Servicios, guards, interceptores
│   │   │   ├── shared/     # Componentes reutilizables
│   │   │   └── features/   # Módulos por funcionalidad
│   └── package.json
└── docker-compose.yml
```

## Funcionalidades

### Clientes
- Crear, editar, búsqueda  y eliminar clientes
- Validación de datos (nombre, identificación, teléfono)

### Cuentas
- Gestión de cuentas por cliente
- Tipos: Ahorro, Corriente
- Activación/desactivación de cuentas

### Movimientos
- Registro de créditos y débitos
- Validación de saldo disponible
- Límite diario de retiros
- Historial por cuenta

### Reportes
- Filtros por cliente y rango de fechas
- Generación de PDF
- Vista previa en pantalla

## Testing

**Backend:**
```bash
cd ms_banking_services
./mvnw test
```

**Frontend:**
```bash
cd frontend
npm run test
npm run test:coverage
```

## API Documentation

Swagger UI disponible en: http://localhost:8080/swagger-ui.html

### Endpoints principales

**Clientes:**
- `GET /api/clientes` - Listar todos
- `POST /api/clientes` - Crear
- `PUT /api/clientes/{id}` - Actualizar
- `DELETE /api/clientes/{id}` - Eliminar

**Cuentas:**
- `GET /api/cuentas` - Listar todas
- `GET /api/cuentas?clienteId={id}` - Por cliente
- `POST /api/cuentas` - Crear
- `PUT /api/cuentas/{id}` - Actualizar

**Movimientos:**
- `GET /api/movimientos` - Listar todos
- `POST /api/movimientos` - Registrar movimiento

**Reportes:**
- `GET /api/reportes?clienteId={id}&fechaInicio={fecha}&fechaFin={fecha}` - JSON
- `GET /api/reportes?formato=pdf&...` - PDF en Base64

## Reglas de negocio

- Saldo mínimo para débitos: El saldo debe ser suficiente
- Límite diario de retiros: $1,000 por defecto
- No se pueden eliminar cuentas con saldo pendiente
- Los movimientos actualizan el saldo en tiempo real

## Notas de desarrollo

- Se usa MapStruct para mapeo de DTOs
- Validaciones con Bean Validation
- Manejo de errores centralizado con @ControllerAdvice
- Tests con H2 in-memory
- Frontend con arquitectura por features