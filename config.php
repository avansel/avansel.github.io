<?php

use Illuminate\Support\Str;

return [
    'production' => false,
    'baseUrl' => '/',
    'title' => 'Avansel Viewer',
    'description' => 'Open-source JavaScript viewer for 360° panoramas and virtual tours.',
    'collections' => [
        
    ],
    'selected' => function ($page, $section) {
        return Str::contains($page->getPath(), $section) ? 'active' : '';
    }
];
