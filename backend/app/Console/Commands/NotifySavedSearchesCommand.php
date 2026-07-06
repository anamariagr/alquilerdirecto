<?php

namespace App\Console\Commands;

use App\Modules\Properties\Models\Property;
use App\Modules\Properties\Models\SavedSearch;
use App\Services\WhatsAppNotifier;
use Illuminate\Console\Command;

class NotifySavedSearchesCommand extends Command
{
    protected $signature = 'searches:notify';

    protected $description = 'Notifica por WhatsApp a los usuarios con búsquedas guardadas cuando se publica una propiedad nueva que matchea';

    public function handle(): void
    {
        $searches = SavedSearch::with('user')->get();

        foreach ($searches as $search) {
            $since = $search->last_notified_at ?? $search->created_at;

            $matches = Property::active()
                ->matchingFilters($search->filters)
                ->where('created_at', '>', $since)
                ->get();

            if ($matches->isEmpty()) {
                continue;
            }

            $this->notify($search, $matches);
            $search->update(['last_notified_at' => now()]);
        }

        $this->info('Listo.');
    }

    private function notify(SavedSearch $search, $matches): void
    {
        $user = $search->user;

        if (!$user?->phone) {
            return;
        }

        $text = "🔔 *{$matches->count()} propiedad(es) nueva(s)* que coinciden con tu búsqueda \"{$search->name}\" en AlquilerDirecto:\n\n"
            . $matches->map(fn (Property $p) => "- {$p->property_type} en {$p->neighborhood}, {$p->city}: $ " . number_format((float) $p->price, 0, ',', '.') . " {$p->currency}")->implode("\n");

        WhatsAppNotifier::send($user->phone, $text);
    }
}
