@extends('_layouts.base')
@section('content')
<section class="stage fullscreen-example" aria-label="{{ $page->heading }}">
    @yield('body')
    <div class="example-top">
        <a class="glass-btn" href="/examples/" aria-label="Back to examples" title="All examples"><svg class="icon rotate-180"><use href="#arrow"/></svg></a>
        <h1 class="demo-title">{{ $page->heading }}</h1>
        <div class="mouse-modes" role="group" aria-label="Mouse mode">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>
            </svg>
            <button type="button" data-mouse-mode="classic" aria-pressed="false" title="Smoothly follow the mouse as in 0.3.2">Classic</button>
            <button type="button" data-mouse-mode="inertia" aria-pressed="true" title="Follow the pointer directly and coast on release">Inertia</button>
        </div>
        @if (in_array($page->demo, ['tweens','auto-rotate','gyroscope','navigation']))
            <div class="motion-tools">@include('_partials.controls')</div>
        @endif
        <a class="glass-btn" href="/documentation/#{{ $page->sectionId }}" title="View documentation" aria-label="View documentation"><svg class="icon"><use href="#code"/></svg></a>
    </div>
    @if ($page->demo === 'tweens')
        @include('_partials.tweens')
    @elseif ($page->demo === 'auto-rotate')
        @include('_partials.auto-rotate')
    @elseif (in_array($page->demo, ['navigation','gyroscope']))
        @include('_partials.explore')
    @elseif ($page->demo !== 'grid')
        <div class="example-bottom">
            @if ($page->demo === 'tour')
                <div class="scene-control" role="group" aria-label="Tour scenes">
                    <button class="glass-btn" type="button" data-step="-1" aria-label="Previous scene"><svg class="icon rotate-180"><use href="#chevron"/></svg></button>
                    <span id="scene-title" aria-live="polite">Loading…</span>
                    <button class="glass-btn" type="button" data-step="1" aria-label="Next scene"><svg class="icon"><use href="#chevron"/></svg></button>
                </div>
            @else
                <span class="example-hint">{{ $page->hint }}</span>
            @endif
            @include('_partials.controls')
        </div>
    @endif
    @if (in_array($page->demo, ['hotspots','polygons']))
        <aside class="detail-panel" hidden aria-live="polite">
            <button type="button" aria-label="Close details" class="icon-button float-right ml-2"><svg class="icon"><use href="#close"/></svg></button>
            <div class="detail-index"></div><h2></h2><p></p>
        </aside>
    @endif
</section>
@endsection
