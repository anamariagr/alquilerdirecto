<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// Cleanup inactive users - every day at 2am
Schedule::job(new \App\Jobs\CleanupInactiveUsersJob())->dailyAt('02:00');

// Notificar por WhatsApp búsquedas guardadas con propiedades nuevas que matchean
Schedule::command('searches:notify')->hourly();

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');