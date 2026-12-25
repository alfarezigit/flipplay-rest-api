<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_media_can_be_created_searched_and_partially_updated(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api');
        $media = Media::factory()->create(['title' => 'The Test Film', 'user_id' => $creator->id]);
        $otherMedia = Media::factory()->create(['title' => 'Another Test Film', 'user_id' => $creator->id]);

        $this->getJson('/api/media?title=Test')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'The Test Film');

        $this->patchJson('/api/creator/media/'.$media->id, ['title' => 'The Test Film'])
            ->assertOk()
            ->assertJsonPath('data.title', 'The Test Film');

        $this->patchJson('/api/creator/media/'.$media->id, ['title' => $otherMedia->title])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');

        $this->patchJson('/api/creator/media/'.$media->id, ['description' => 'Deskripsi baru'])
            ->assertOk()
            ->assertJsonPath('data.description', 'Deskripsi baru');
    }

    public function test_media_creation_rejects_an_empty_or_duplicate_title(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api');
        $existing = Media::factory()->create(['title' => 'Existing Title']);

        $this->postJson('/api/creator/media', [
            'title' => '',
            'type' => 'Movie',
            'genre' => 'Drama',
            'release_year' => 2020,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title')
            ->assertJsonPath('errors.title.0', 'Judul media wajib diisi.');

        $this->postJson('/api/creator/media', [
            'title' => $existing->title,
            'type' => 'Movie',
            'genre' => 'Drama',
            'release_year' => 2020,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }

    public function test_media_can_be_fully_updated_with_put(): void
    {
        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api');
        $media = Media::factory()->create(['user_id' => $creator->id]);

        $this->putJson('/api/creator/media/'.$media->id, [
            'title' => 'Updated Full Media',
            'type' => 'Series',
            'genre' => 'Adventure',
            'release_year' => 2026,
            'description' => 'Deskripsi diperbarui melalui PUT.',
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated Full Media')
            ->assertJsonPath('data.type', 'Series')
            ->assertJsonPath('data.genre', 'Adventure')
            ->assertJsonPath('data.release_year', 2026)
            ->assertJsonPath('data.description', 'Deskripsi diperbarui melalui PUT.');
    }

    public function test_collection_addition_rejects_duplicates_and_can_remove_media(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'api');
        $media = Media::factory()->create();
        $url = '/api/users/'.$user->id.'/collection';

        $this->postJson($url, ['media_id' => $media->id])
            ->assertOk()
            ->assertJsonPath('data.collection.0.id', $media->id);

        $this->postJson($url, ['media_id' => $media->id])
            ->assertStatus(409)
            ->assertJsonPath('message', 'Media sudah ada di koleksi');

        $this->deleteJson($url.'/'.$media->id)
            ->assertOk()
            ->assertJsonPath('message', 'Media berhasil dihapus dari koleksi');

        $this->deleteJson($url.'/'.$media->id)->assertNotFound();
    }

    public function test_user_can_add_to_and_view_only_their_own_collection(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $media = Media::factory()->create();

        $this->actingAs($user, 'api')
            ->getJson('/api/me/collection')
            ->assertOk()
            ->assertExactJson(['data' => []]);

        $this->postJson('/api/me/collection', ['media_id' => $media->id])
            ->assertCreated()
            ->assertJsonPath('data.id', $media->id);

        $this->getJson('/api/me/collection')
            ->assertOk()
            ->assertJsonPath('data.0.id', $media->id);

        $this->postJson('/api/me/collection', ['media_id' => $media->id])
            ->assertStatus(409);

        $this->deleteJson('/api/me/collection/'.$media->id)
            ->assertOk()
            ->assertJsonPath('message', 'Media berhasil dihapus dari koleksi');

        $this->getJson('/api/me/collection')
            ->assertOk()
            ->assertExactJson(['data' => []]);

        $this->deleteJson('/api/me/collection/'.$media->id)
            ->assertNotFound()
            ->assertJsonPath('message', 'Media tidak ditemukan di koleksi');

        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api')
            ->getJson('/api/me/collection')
            ->assertForbidden();

        $this->deleteJson('/api/me/collection/'.$media->id)
            ->assertForbidden();
    }

    public function test_user_can_be_updated_with_put(): void
    {
        $user = User::factory()->create([
            'name' => 'Nama Lama',
            'email' => 'lama@example.com',
        ]);
        $this->actingAs($user, 'api');

        $this->putJson('/api/users/'.$user->id, [
            'name' => 'Nama Baru',
            'email' => 'baru@example.com',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Nama Baru')
            ->assertJsonPath('data.email', 'baru@example.com');
    }

    public function test_unknown_media_and_users_return_not_found(): void
    {
        $this->getJson('/api/media/999999')->assertNotFound();
        $this->getJson('/api/users/999999')->assertNotFound();
    }

    public function test_authentication_registers_logs_in_and_returns_active_profile(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Creator Test',
            'email' => 'creator@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'user');

        $token = $response->json('access_token');

        $this->withToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'creator@example.com');

        $login = $this->postJson('/api/auth/login', [
            'email' => 'creator@example.com',
            'password' => 'password123',
        ])->assertOk()
            ->assertJsonPath('user.email', 'creator@example.com')
            ->assertJsonPath('user.role', 'user');

        $loginToken = $login->json('access_token');
        $this->withToken($loginToken)->postJson('/api/auth/logout')->assertOk();
        Auth::forgetGuards();
        $this->withToken($loginToken)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_creator_studio_requires_creator_role_and_media_ownership(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user, 'api')
            ->getJson('/api/creator/media')
            ->assertForbidden();

        $creator = User::factory()->create(['role' => 'creator']);
        $media = Media::factory()->create(['user_id' => $creator->id]);

        $otherCreator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($otherCreator, 'api')
            ->getJson('/api/creator/media/'.$media->id)
            ->assertNotFound();
    }

    public function test_creator_uploads_are_validated_and_publicly_referenced(): void
    {
        Storage::fake('public');
        $creator = User::factory()->create(['role' => 'creator']);
        $this->actingAs($creator, 'api');

        $response = $this->post('/api/creator/media', [
            'title' => 'Uploaded Cover',
            'type' => 'Movie',
            'genre' => 'Drama',
            'release_year' => 2026,
            'file' => UploadedFile::fake()->image('cover.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertCreated();

        $filePath = $response->json('data.file_path');
        Storage::disk('public')->assertExists($filePath);
        $response->assertJsonPath('data.file_url', Storage::disk('public')->url($filePath));

        $updated = $this->post('/api/creator/media/'.$response->json('data.id'), [
            '_method' => 'PATCH',
            'title' => 'Uploaded Cover Updated',
            'file' => UploadedFile::fake()->image('updated-cover.webp'),
        ], ['Accept' => 'application/json'])
            ->assertOk();

        $updatedPath = $updated->json('data.file_path');
        Storage::disk('public')->assertExists($updatedPath);
        Storage::disk('public')->assertMissing($filePath);

        $this->post('/api/creator/media', [
            'title' => 'Invalid Cover',
            'type' => 'Movie',
            'genre' => 'Drama',
            'release_year' => 2026,
            'file' => UploadedFile::fake()->create('cover.txt', 10, 'text/plain'),
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('file');

        $fakeFile = UploadedFile::fake()->image('cover-with-invalid-temp-path.jpg');
        $invalidTempPathFile = new class($fakeFile->getPathname(), 'cover.jpg', 'image/jpeg', null, true) extends UploadedFile
        {
        public function getRealPath(): string|false
        {
            return false;
        }
        };

        $this->post('/api/creator/media/'.$response->json('data.id'), [
        '_method' => 'PATCH',
        'title' => 'Uploaded Cover Updated',
        'file' => $invalidTempPathFile,
        ], ['Accept' => 'application/json'])
        ->assertOk();

        $fallbackPath = $this->getJson('/api/creator/media/'.$response->json('data.id'))
        ->assertOk()
        ->json('data.file_path');
        Storage::disk('public')->assertExists($fallbackPath);
        Storage::disk('public')->assertMissing($updatedPath);
    }
}
