<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Create admin user
        User::create([
            'name' => 'SuperAdmin',
            'email' => 'admin@gestionnotes.com',
            'password' => 'admin123',
            'role' => 'admin',
        ]);

        // Create a professor user for testing
        User::create([
            'name' => 'Prof. Martin',
            'email' => 'professor@gestionnotes.com',
            'password' => 'professor123',
            'role' => 'professor',
        ]);

        // Create a student user for testing
        User::create([
            'name' => 'Étudiant Test',
            'email' => 'student@gestionnotes.com',
            'password' => 'student123',
            'role' => 'student',
        ]);

        $this->command->info('Admin, Professor, and Student users created successfully!');
        $this->command->info('Admin: admin@gestionnotes.com / admin123');
        $this->command->info('Professor: professor@gestionnotes.com / professor123');
        $this->command->info('Student: student@gestionnotes.com / student123');
    }
}
