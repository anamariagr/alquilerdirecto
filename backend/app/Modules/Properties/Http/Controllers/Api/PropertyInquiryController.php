<?php

namespace App\Modules\Properties\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Messages\Models\Message;
use App\Modules\Properties\Models\Property;
use App\Modules\Properties\Models\PropertyInquiry;
use App\Services\WhatsAppNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PropertyInquiryController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'property_id' => ['required', 'integer', 'exists:properties,id'],
            'message' => ['required', 'string', 'max:2000'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $property = Property::findOrFail($request->property_id);
        $renter = $request->user();

        if ($property->owner_id === $renter->id) {
            return $this->errorResponse('No podés consultar por tu propia propiedad', 422);
        }

        $inquiry = PropertyInquiry::create([
            'renter_id' => $renter->id,
            'property_id' => $property->id,
            'owner_id' => $property->owner_id,
            'message' => $request->message,
            'contact_phone' => $request->contact_phone,
        ]);

        $chatMessage = Message::create([
            'sender_id' => $renter->id,
            'receiver_id' => $property->owner_id,
            'subject' => 'Interés en: ' . $property->address,
            'body' => $this->buildMessageBody($property, $request->message, $request->contact_phone),
        ]);

        $this->notifyOwner($property, $renter, $request->message, $request->contact_phone);

        return $this->successResponse([
            ...$inquiry->toArray(),
            'message_id' => $chatMessage->id,
        ], 'Consulta enviada. El propietario te va a responder por mensajes.', 201);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = PropertyInquiry::with(['renter:id,name,email', 'owner:id,name,email', 'property:id,address,city'])
            ->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->paginatedResponse($query->paginate(20));
    }

    private function buildMessageBody(Property $property, string $message, ?string $contactPhone): string
    {
        $body = "Estoy interesado en alquilar \"{$property->address}, {$property->city}\".\n\n" . $message;

        if ($contactPhone) {
            $body .= "\n\nTeléfono de contacto: {$contactPhone}";
        }

        return $body;
    }

    private function notifyOwner(Property $property, $renter, string $message, ?string $contactPhone): void
    {
        $owner = $property->owner;

        if (!$owner?->phone) {
            return;
        }

        $text = "🏠 *Nueva consulta en AlquilerDirecto*\n\n"
            . "Propiedad: {$property->address}, {$property->city}\n"
            . "Interesado: {$renter->name} ({$renter->email})\n"
            . "Teléfono: " . ($contactPhone ?: 'No indicado') . "\n"
            . "Mensaje: {$message}";

        WhatsAppNotifier::send($owner->phone, $text);
    }
}
