<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class AdminActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $perPage = min((int) $request->query('per_page', 50), 200);

        return ActivityLog::query()
            ->with('user:id,name,email,role')
            ->orderByDesc('id')
            ->paginate($perPage);
    }
}
