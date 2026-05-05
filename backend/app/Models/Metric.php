<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Metric extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'category',
        'value',
        'unit',
        'recorded_at',
        'source',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'decimal:4',
            'recorded_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    public function scopeByDateRange($query, string $from, string $to)
    {
        return $query->whereBetween('recorded_at', [$from, $to . ' 23:59:59']);
    }

    public function scopeBySource($query, string $source)
    {
        return $query->where('source', $source);
    }
}
