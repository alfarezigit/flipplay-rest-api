<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class CreatorMediaController extends Controller
{
    public function index(Request $request)
    {
        return MediaResource::collection(
            Media::where('user_id', $request->user()->id)->orderBy('id')->get()
        );
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->validated();
        unset($data['file']);

        if ($request->hasFile('file')) {
            $data['file_path'] = $this->storeFile($request);
        }

        $data['user_id'] = $request->user()->id;
        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function show(Request $request, Media $media): MediaResource
    {
        $this->ensureOwner($request, $media);

        return new MediaResource($media);
    }

    public function update(StoreMediaRequest $request, Media $media): JsonResponse
    {
        $this->ensureOwner($request, $media);

        $data = $request->validated();
        unset($data['file']);
        $oldPath = $media->file_path;

        if ($request->hasFile('file')) {
            $data['file_path'] = $this->storeFile($request);
        }

        $media->update($data);

        if (isset($data['file_path']) && $oldPath && ! Storage::disk('public')->delete($oldPath)) {
            throw new RuntimeException('File media lama gagal dihapus.');
        }

        return (new MediaResource($media->refresh()))->response();
    }

    public function destroy(Request $request, Media $media): JsonResponse
    {
        $this->ensureOwner($request, $media);

        $path = $media->file_path;
        $media->delete();

        if ($path && ! Storage::disk('public')->delete($path)) {
            throw new RuntimeException('File media gagal dihapus.');
        }

        return response()->json(['message' => 'Media berhasil dihapus.']);
    }

    private function ensureOwner(Request $request, Media $media): void
    {
        abort_unless($media->user_id === $request->user()->id, 404);
    }

    private function storeFile(StoreMediaRequest $request): string
    {
        $file = $request->file('file');
        $realPath = $file?->getRealPath();

        if (! $file || ! $file->isValid()) {
            throw ValidationException::withMessages([
                'file' => 'Cover gagal diunggah. Pilih ulang gambar JPG, PNG, atau WEBP maksimal 2 MB.',
            ]);
        }

        if (is_string($realPath) && $realPath !== '' && is_readable($realPath)) {
            $path = $file->store('media', 'public');
        } else {
            $temporaryPath = $file->getPathname();

            if ($temporaryPath === '' || ! is_readable($temporaryPath)) {
                throw ValidationException::withMessages([
                    'file' => 'File sementara cover tidak tersedia. Simpan gambarnya di komputer lalu pilih ulang.',
                ]);
            }

            $path = 'media/'.$file->hashName();
            $stream = fopen($temporaryPath, 'r');

            if ($stream === false) {
                throw ValidationException::withMessages([
                    'file' => 'File sementara cover tidak dapat dibaca. Pilih ulang gambar dari komputer.',
                ]);
            }

            try {
                $stored = Storage::disk('public')->put($path, $stream);
            } finally {
                fclose($stream);
            }

            if (! $stored) {
                throw new RuntimeException('File media gagal disimpan.');
            }
        }

        if (! $path) {
            throw new RuntimeException('File media gagal disimpan.');
        }

        return $path;
    }
}
