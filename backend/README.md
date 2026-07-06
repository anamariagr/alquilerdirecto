# AlquilerDirecto — Backend

API en Laravel para AlquilerDirecto, una plataforma de alquiler de propiedades en Buenos Aires y alrededores donde el propietario publica directamente su inmueble, sin inmobiliaria intermediaria.

## Stack

- PHP 8.3 + Laravel
- MySQL + Redis
- Sanctum (auth por token) + Spatie Permission (roles)
- Docker (php-fpm + nginx + mysql + redis)

## Estructura

El código está organizado por módulos de dominio en `app/Modules/` (Auth, Messages, Properties, Blog, Homepage), cada uno con su propio `ServiceProvider`, modelos, controladores y migraciones. Las rutas de la API viven todas en `routes/api.php`.

## Setup local

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
```

O con Docker, desde la raíz del repo:

```bash
docker compose up -d
docker compose exec app php artisan migrate --seed
```

## Tests

```bash
php artisan test
```

## Licencia

Proyecto privado.
