<?php

use Illuminate\Support\Facades\Route;
use App\Modules\Auth\Http\Controllers\Api\AuthController;
use App\Modules\Auth\Http\Controllers\Api\PasswordResetController;
use App\Modules\Auth\Http\Controllers\Api\UserSettingsController;
use App\Modules\Auth\Http\Controllers\Api\AdminUserController;
use App\Modules\Messages\Http\Controllers\Api\MessagesController;
use App\Modules\Messages\Http\Controllers\Api\ProtectedMessagesController;
use App\Modules\Properties\Http\Controllers\Api\PropertyController;
use App\Modules\Properties\Http\Controllers\Api\PropertyInquiryController;
use App\Modules\Properties\Http\Controllers\Api\PropertyFavoriteController;
use App\Modules\Properties\Http\Controllers\Api\SavedSearchController;
use App\Modules\Blog\Http\Controllers\Api\BlogController;
use App\Modules\Blog\Http\Controllers\Api\AdminBlogController;
use App\Modules\Homepage\Http\Controllers\Api\HomepageController;
use App\Http\Controllers\Api\MediaUploadController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public file serving — sin auth, permite que el browser cargue imágenes directamente
Route::get('/files/{folder}/{filename}', [MediaUploadController::class, 'serve'])
    ->where('filename', '.*');

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
    ]);
});

// Auth routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/google', [AuthController::class, 'googleAuth']);
    Route::post('/password/reset-link', [PasswordResetController::class, 'sendResetLink']);
    Route::post('/password/reset', [PasswordResetController::class, 'reset']);
    Route::get('/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])->middleware(['signed']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/logout-all', [AuthController::class, 'logoutAll']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/refresh', [AuthController::class, 'refresh']);
        Route::post('/email/resend', [AuthController::class, 'resendVerification']);
        Route::post('/onboarding', [AuthController::class, 'completeOnboarding']);
        Route::get('/users/available', [AuthController::class, 'availableForMessaging']);
    });
});

// Properties — rutas públicas que deben registrarse ANTES de /properties/{id} (auth:sanctum,
// más abajo), porque {id} no tiene constraint numérico y matchearía "areas" como si fuera un id.
Route::get('/properties/areas', [PropertyController::class, 'areas']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // User settings and profile
    Route::get('/user/settings', [UserSettingsController::class, 'showProfile']);
    Route::put('/user/settings', [UserSettingsController::class, 'updateProfile']);
    Route::post('/user/verification', [UserSettingsController::class, 'identityVerificationRequest']);
    Route::get('/user/verification-status', [UserSettingsController::class, 'getVerificationStatus']);
    Route::get('/user/activity', [UserSettingsController::class, 'activityHistory']);
    Route::get('/user/notifications/preferences', [UserSettingsController::class, 'notificationPreferences']);
    Route::put('/user/notifications/preferences', [UserSettingsController::class, 'updateNotificationPreferences']);
    Route::get('/user/privacy', [UserSettingsController::class, 'privacySettings']);
    Route::put('/user/privacy', [UserSettingsController::class, 'updatePrivacySettings']);
    Route::get('/user/sessions', [UserSettingsController::class, 'activeSessions']);
    Route::delete('/user/sessions/{sessionId}', [UserSettingsController::class, 'terminateSession']);
    Route::delete('/user/sessions', [UserSettingsController::class, 'terminateAllSessions']);
    Route::get('/user/export', [UserSettingsController::class, 'exportData']);

    // Media
    Route::get('/media/list', [MediaUploadController::class, 'index']);
    Route::post('/media/upload', [MediaUploadController::class, 'upload']);
    Route::delete('/media/delete', [MediaUploadController::class, 'delete']);

    // Messages
    Route::get('/messages/inbox', [MessagesController::class, 'inbox']);
    Route::get('/messages/sent', [MessagesController::class, 'sent']);
    Route::get('/messages/unread-count', [MessagesController::class, 'unreadCount']);
    Route::get('/messages/{id}', [MessagesController::class, 'show']);
    Route::post('/messages/{id}/read', [MessagesController::class, 'markAsRead']);
    Route::post('/messages/read-all', [MessagesController::class, 'markAllAsRead']);
    Route::post('/messages', [MessagesController::class, 'store']);
    Route::delete('/messages/{id}', [MessagesController::class, 'destroy']);

    // Contact Protection (evita que se comparta contacto directo fuera de la plataforma)
    Route::post('/protected-messages', [ProtectedMessagesController::class, 'store']);
    Route::get('/contacts/blocked', [ProtectedMessagesController::class, 'blockedContacts']);
    Route::post('/contacts/block', [ProtectedMessagesController::class, 'blockContact']);
    Route::delete('/contacts/block/{userId}', [ProtectedMessagesController::class, 'unblockContact']);

    // Properties
    Route::get('/properties/mine', [PropertyController::class, 'myProperties']);
    Route::get('/properties/{id}', [PropertyController::class, 'show'])->where('id', '[0-9]+');
    Route::post('/properties', [PropertyController::class, 'store']);
    Route::put('/properties/{id}', [PropertyController::class, 'update'])->where('id', '[0-9]+');
    Route::delete('/properties/{id}', [PropertyController::class, 'destroy'])->where('id', '[0-9]+');

    // Property inquiries ("quiero alquilar esta propiedad")
    Route::post('/property-inquiries', [PropertyInquiryController::class, 'store']);

    // Favoritos
    Route::get('/favorites', [PropertyFavoriteController::class, 'index']);
    Route::post('/favorites/{propertyId}', [PropertyFavoriteController::class, 'store']);
    Route::delete('/favorites/{propertyId}', [PropertyFavoriteController::class, 'destroy']);

    // Búsquedas guardadas
    Route::get('/saved-searches', [SavedSearchController::class, 'index']);
    Route::post('/saved-searches', [SavedSearchController::class, 'store']);
    Route::delete('/saved-searches/{id}', [SavedSearchController::class, 'destroy']);
});

// Properties — listado público (teaser)
Route::get('/properties', [PropertyController::class, 'index']);

// Blog — generado automáticamente cuando se activa la primera propiedad de un barrio
Route::get('/blog', [BlogController::class, 'index']);
Route::get('/blog/{slug}', [BlogController::class, 'show']);

// Homepage — layout, banners y secciones activos (público)
Route::get('/homepage/active', [HomepageController::class, 'activeLayout']);
Route::get('/homepage/banners/active', [HomepageController::class, 'activeBanners']);
Route::get('/homepage/sections/active', [HomepageController::class, 'activeSections']);

// Admin
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::get('/users/messaging-stats', [AdminUserController::class, 'messagingStats']);
    Route::get('/users/{id}', [AdminUserController::class, 'show']);
    Route::put('/users/{id}', [AdminUserController::class, 'update']);
    Route::post('/users/{id}/enable-messaging', [AdminUserController::class, 'enableMessaging']);
    Route::post('/users/{id}/disable-messaging', [AdminUserController::class, 'disableMessaging']);

    Route::get('/messages', [MessagesController::class, 'adminIndex']);
});

Route::middleware(['auth:sanctum', 'role:admin|super_admin|moderator'])->prefix('admin')->group(function () {
    Route::get('/properties', [PropertyController::class, 'adminIndex']);
    Route::post('/properties', [PropertyController::class, 'adminStore']);
    Route::put('/properties/{id}/approve', [PropertyController::class, 'approve']);
    Route::put('/properties/{id}/reject', [PropertyController::class, 'reject']);
    Route::put('/properties/{id}/suspend', [PropertyController::class, 'suspend']);

    Route::get('/property-inquiries', [PropertyInquiryController::class, 'adminIndex']);

    // Blog (moderación de los artículos generados automáticamente)
    Route::get('/blog', [AdminBlogController::class, 'index']);
    Route::get('/blog/{id}', [AdminBlogController::class, 'show'])->where('id', '[0-9]+');
    Route::put('/blog/{id}', [AdminBlogController::class, 'update'])->where('id', '[0-9]+');
    Route::post('/blog/{id}/regenerate', [AdminBlogController::class, 'regenerate'])->where('id', '[0-9]+');
    Route::delete('/blog/{id}', [AdminBlogController::class, 'destroy'])->where('id', '[0-9]+');

    // Homepage editor
    Route::get('/homepage/banners', [HomepageController::class, 'banners']);
    Route::post('/homepage/banners', [HomepageController::class, 'createBanner']);
    Route::put('/homepage/banners/{id}', [HomepageController::class, 'updateBanner'])->where('id', '[0-9]+');
    Route::delete('/homepage/banners/{id}', [HomepageController::class, 'deleteBanner'])->where('id', '[0-9]+');

    Route::get('/homepage/sections', [HomepageController::class, 'sections']);
    Route::post('/homepage/sections', [HomepageController::class, 'createSection']);
    Route::put('/homepage/sections/{id}', [HomepageController::class, 'updateSection'])->where('id', '[0-9]+');
    Route::post('/homepage/sections/reorder', [HomepageController::class, 'reorderSections']);
    Route::delete('/homepage/sections/{id}', [HomepageController::class, 'deleteSection'])->where('id', '[0-9]+');

    Route::get('/homepage/layout', [HomepageController::class, 'layout']);
    Route::put('/homepage/layout', [HomepageController::class, 'updateLayout']);
    Route::get('/homepage/available-types', [HomepageController::class, 'availableTypes']);
});
