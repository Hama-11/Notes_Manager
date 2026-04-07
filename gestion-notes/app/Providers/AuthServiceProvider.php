<?php

namespace App\Providers;

use App\Models\Module;
use App\Models\Note;
use App\Models\User;
use App\Policies\ModulePolicy;
use App\Policies\NotePolicy;
use App\Policies\UserPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        User::class => UserPolicy::class,
        Module::class => ModulePolicy::class,
        Note::class => NotePolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     *
     * @return void
     */
    public function boot()
    {
        $this->registerPolicies();
        $isDirector = function (User $user): bool {
            $role = strtolower(trim((string) $user->role));
            return in_array($role, ['director', 'study_director', 'directeur', 'directeur_des_etudes'], true);
        };

        Gate::define('manage-actors', fn (User $user) => $user->role === 'admin');
        Gate::define('manage-users', fn (User $user) => $user->role === 'admin');
        Gate::define('manage-system', fn (User $user) => $user->role === 'admin');
        Gate::define('director-access', $isDirector);
        Gate::define('supervise-grades', $isDirector);
        Gate::define('manage-notes', fn (User $user) => in_array($user->role, ['professor', 'teacher'], true));
        Gate::define('view-averages', fn (User $user) => in_array($user->role, ['professor', 'teacher'], true) || $isDirector($user));
    }
}
