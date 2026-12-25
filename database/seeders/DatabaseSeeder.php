<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate([
            'email' => 'admin@flipplay.com',
        ], [
            'name' => 'Admin FlipPlay',
            'password' => Hash::make('password123'),
            'role' => 'creator',
        ]);

        $this->call(DemoAccountsSeeder::class);
        $this->call(MediaSeeder::class);
    }
}
