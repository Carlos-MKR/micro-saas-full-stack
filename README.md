# ⚡ Plataforma MicroSaaS (React + NestJS + MongoDB + Stripe)

Plataforma MicroSaaS full-stack lista para producción diseñada para gestionar la autenticación de usuarios, membresías y la facturación recurrente de suscripciones con Stripe. El proyecto está dividido en un frontend moderno y reactivo, y un backend robusto, seguro y escalable.

## 🚀 Tecnologías Utilizadas

### Frontend
- ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) **React**: Librería principal para construir la interfaz de usuario.
- ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white) **Vite**: Bundler ultra rápido para desarrollo frontend.
- ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) **TypeScript**: Tipado estático para garantizar mayor calidad de código.
- ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white) **Tailwind CSS v4**: Estilos modernos y diseño responsivo.
- ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white) **React Router**: Navegación y enrutamiento en la SPA.
- ![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white) **Axios**: Cliente HTTP para consumir la API REST del backend.

### Backend
- ![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white) **NestJS**: Framework modular de Node.js estructurado y escalable.
- ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) **TypeScript**: Lenguaje principal de desarrollo en backend.
- ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white) **MongoDB & Mongoose**: Base de datos NoSQL y ODM para persistir usuarios y suscripciones.
- ![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=json-web-tokens&logoColor=white) **Passport & JWT**: Autenticación segura mediante JSON Web Tokens.
- ![Stripe](https://img.shields.io/badge/Stripe-008CDD?style=for-the-badge&logo=stripe&logoColor=white) **Stripe SDK**: Integración de pasarela de pagos y verificación de webhooks.

---

## 🌟 Características Principales

1. **Autenticación Completa**: Registro e inicio de sesión de usuarios utilizando JSON Web Tokens (JWT).
2. **Gestión de Planes de Suscripción**: 
   - Plan Básico ($5 USD/mes)
   - Plan Pro ($15 USD/mes)
3. **Integración con Stripe Checkout**: Redirección segura a la pasarela de pagos de Stripe.
4. **Sincronización en Tiempo Real**: 
   - Recepción de **Webhooks** de Stripe (`checkout.session.completed`) para actualizar el estado del usuario en MongoDB automáticamente.
   - **Polling Inteligente** en el frontend: Una vez que el usuario paga y es redirigido de vuelta al dashboard, el frontend consulta automáticamente al backend hasta confirmar que la suscripción está activa.
5. **Dashboard Protegido**: El contenido y las funciones premium se desbloquean dinámicamente dependiendo de si el usuario tiene una suscripción activa y qué plan ha elegido.

---

## 📋 Requisitos Previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:
- [Node.js](https://nodejs.org/) (versión 18 o superior)
- [MongoDB](https://www.mongodb.com/) (Instalado localmente o una cuenta en MongoDB Atlas)
- Una cuenta en [Stripe](https://stripe.com/)
- [Stripe CLI](https://stripe.com/docs/stripe-cli) (para probar los webhooks en el entorno local)

---

## 🛠️ Configuración y Ejecución

El proyecto consta de dos carpetas principales: `frontend` y `backend`.

### 1. Configuración del Backend

Navega a la carpeta del backend:
```bash
cd backend
```

Instala las dependencias:
```bash
npm install
```

Crea un archivo `.env` en la raíz de la carpeta `backend` con las siguientes variables:
```env
PORT=3000
MONGODB_URI=tu_cadena_de_conexion_mongodb
JWT_SECRET=un_secreto_seguro_para_jwt
STRIPE_SECRET_KEY=sk_test_... (Tu clave secreta de Stripe)
STRIPE_WEBHOOK_SECRET=whsec_... (Tu secreto de webhook, se obtiene con Stripe CLI)
FRONTEND_URL=http://localhost:5173
```

Inicia el servidor de desarrollo:
```bash
npm run start:dev
```

### 2. Configuración del Frontend

En otra terminal, navega a la carpeta del frontend:
```bash
cd frontend
```

Instala las dependencias:
```bash
npm install
```

Inicia el servidor de desarrollo:
```bash
npm run dev
```

### 3. Escuchar Webhooks de Stripe (Desarrollo Local)

Para que el backend reciba las notificaciones de pago cuando estás desarrollando en local, necesitas usar Stripe CLI. Ejecuta este comando en una nueva terminal:

```bash
stripe listen --forward-to localhost:3000/stripe/webhook
```
*Asegúrate de copiar el "webhook signing secret" que te da este comando y pegarlo en tu archivo `.env` del backend bajo `STRIPE_WEBHOOK_SECRET`.*
