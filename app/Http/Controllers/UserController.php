<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        return UserResource::collection(User::with('media')->orderBy('id')->get())
            ->response()
            ->setStatusCode(200);
    }

    public function show(User $user)
    {
        return (new UserResource($user->load('media')))->response()->setStatusCode(200);
    }

    public function myCollection(Request $request)
    {
        return MediaResource::collection(
            $request->user()->media()->orderBy('media.id')->get()
        )->response()->setStatusCode(200);
    }

    public function addToMyCollection(Request $request)
    {
        $validated = $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ], [
            'media_id.required' => 'ID media wajib diisi.',
            'media_id.exists' => 'Media tidak ditemukan.',
        ]);
        $user = $request->user();

        if ($user->media()->whereKey($validated['media_id'])->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($validated['media_id']);

        return (new MediaResource(Media::findOrFail($validated['media_id'])))
            ->response()
            ->setStatusCode(201);
    }

    public function removeFromMyCollection(Request $request, Media $media): JsonResponse
    {
        return $this->detachFromCollection($request->user(), $media);
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $this->ensureOwnUser($user);
        $user->update($request->validated());

        return (new UserResource($user->fresh('media')))->response()->setStatusCode(200);
    }

    public function addToCollection(Request $request, User $user)
    {
        $this->ensureOwnUser($user);

        $validated = $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ], [
            'media_id.required' => 'ID media wajib diisi.',
            'media_id.exists' => 'Media tidak ditemukan.',
        ]);

        if ($user->media()->where('media_id', $validated['media_id'])->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($validated['media_id']);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi',
            'data' => new UserResource($user->load('media')),
        ], 200);
    }

    public function removeFromCollection(User $user, Media $media): JsonResponse
    {
        $this->ensureOwnUser($user);

        return $this->detachFromCollection($user, $media);
    }

    private function detachFromCollection(User $user, Media $media): JsonResponse
    {
        if (! $user->media()->whereKey($media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ditemukan di koleksi'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi'], 200);
    }

    private function ensureOwnUser(User $user): void
    {
        abort_unless(auth('api')->id() === $user->id, 404);
    }
}
