# Guía de Contribución

¡Gracias por tu interés en contribuir a **Finanzas Personales**! Este documento describe las pautas para colaborar de manera ordenada y mantener la calidad del proyecto.

---

## 🛠️ Flujo de Trabajo (Git Workflow)

1. **Haz un Fork** del repositorio y clónalo en tu máquina local.
2. Crea una rama descriptiva para tu cambio a partir de `main`:
   ```bash
   git checkout -b feature/nombre-de-la-funcionalidad
   # o para corrección de errores:
   git checkout -b fix/nombre-del-bug
   ```

---

## 📝 Convención de Commits

Seguimos el estándar de [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nuevas funcionalidades o vistas.
- `fix:` Corrección de errores o cálculos financieros.
- `docs:` Cambios en documentación o comentarios.
- `refactor:` Reestructuración de código sin alterar la funcionalidad.
- `style:` Formato, estilos CSS o ajustes de diseño.
- `chore:` Tareas de mantenimiento, dependencias o configuración.

*Ejemplo:* `feat(cdt): agregar validacion para plazos menores a 30 dias`

---

## 💻 Entorno Local y Verificación

Antes de enviar un Pull Request, asegúrate de verificar que el proyecto compila y pasa las validaciones estáticas:

```bash
# 1. Instalar dependencias
npm ci

# 2. Generar el cliente de Prisma
npx prisma generate

# 3. Validar sintaxis y buenas prácticas con ESLint
npm run lint

# 4. Verificar compilación exitosa de Next.js
npm run build
```

Si modificas el esquema de base de datos en `prisma/schema.prisma`:
- Ejecuta `npx prisma db push` en un entorno de desarrollo para validar los cambios.
- No incluyas bases de datos con información sensible o personal en tus commits.

---

## 🚀 Envío de Pull Requests

1. Haz push de tu rama a tu fork en GitHub:
   ```bash
   git push origin feature/nombre-de-la-funcionalidad
   ```
2. Abre un **Pull Request** hacia la rama `main` del repositorio original.
3. Describe con claridad:
   - **Qué problema resuelve o qué añade.**
   - **Pruebas manuales realizadas** (capturas de pantalla si hay cambios visuales).
   - Cualquier impacto en el esquema de la base de datos.
