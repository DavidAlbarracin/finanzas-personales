# Política de Seguridad

Este repositorio aloja una aplicación de finanzas personales diseñada bajo el paradigma **local-first**. La seguridad y la privacidad de los datos financieros son los principios fundamentales de su arquitectura.

---

## 🔒 Modelo de Seguridad y Privacidad

1. **Soberanía Absoluta de Datos:**
   - La base de datos es local (`prisma/dev.db` en formato SQLite).
   - La aplicación no transmite información financiera, credenciales ni registros a ningún servidor externo, servicio en la nube ni terceros.
   - La telemetría de Next.js se mantiene deshabilitada por defecto (`NEXT_TELEMETRY_DISABLED=1`).

2. **Límites de Seguridad en Entornos Locales:**
   - La base de datos SQLite no está cifrada en reposo de forma predeterminada. Se recomienda utilizar cifrado a nivel de disco o sistema de archivos (ej. LUKS, BitLocker, FileVault) en el equipo host.
   - En despliegues con Docker, el volumen de datos (`./prisma:/app/prisma`) persiste en el host y debe ser resguardado según las políticas de acceso del sistema operativo.

3. **Copias de Seguridad (Backups):**
   - Al realizar copias de seguridad de `prisma/dev.db` o al exportar datos en formato JSON/CSV, asegúrate de almacenar los archivos en ubicaciones protegidas y seguras.

---

## 🛡️ Versiones Soportadas

| Versión | Soportada | Notas |
| :--- | :---: | :--- |
| `main` (v0.1.x) | :white_check_mark: | Rama principal activa de desarrollo |

---

## 🚨 Reporte Responsable de Vulnerabilidades

Si identificas una vulnerabilidad de seguridad, fallo en la validación de datos o riesgo potencial en el proyecto:

1. **Vía GitHub Security Advisories (Recomendado):**
   - Ve a la pestaña **Security** del repositorio en GitHub.
   - Haz clic en **Report a vulnerability** para abrir un reporte privado y confidencial.

2. **Vía GitHub Issues:**
   - Si la incidencia no expone datos sensibles ni compromete sistemas en ejecución, puedes abrir un [Issue](https://github.com/DavidAlbarracin/finanzas-personales/issues) con la etiqueta `security`.

Agradecemos la colaboración responsable de la comunidad para mantener el software seguro y confiable.
