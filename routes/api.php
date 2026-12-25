<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CreatorMediaController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

Route::get('/me', [AuthController::class, 'me'])->middleware('auth:api');

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

Route::middleware(['auth:api', 'role:user'])->prefix('me')->group(function () {
    Route::get('/collection', [UserController::class, 'myCollection']);
    Route::post('/collection', [UserController::class, 'addToMyCollection']);
    Route::delete('/collection/{media}', [UserController::class, 'removeFromMyCollection']);
});

Route::get('/users', [UserController::class, 'index']);
Route::get('/users/{user}', [UserController::class, 'show']);

Route::middleware('auth:api')->group(function () {
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);
});

Route::prefix('creator')
    ->middleware(['auth:api', 'role:creator'])
    ->group(function () {
        Route::apiResource('media', CreatorMediaController::class)
            ->parameters(['media' => 'media']);
    });
