@extends('_layouts.base')
@section('content')
<section id="hero" class="hero stage" aria-label="Interactive panorama">
    <div id="pano-home" class="pano" aria-label="Drag to explore Poznań, Poland"></div>
    <div class="hero-shade pointer-events-none absolute inset-0"></div>
    <div class="wrap hero-info pointer-events-none relative flex h-full flex-col justify-center pb-16 text-white">
        <a href="https://github.com/avansel/viewer/releases/tag/v0.13.1" class="release-label pointer-events-auto mb-5 inline-flex w-fit items-center gap-2.5 text-white hover:underline">
            <span class="h-2 w-2 rounded-full bg-[#99f6de]"></span> Open source <span class="text-white/60">/</span> v0.13.1
        </a>
        <h1 class="hero-title">Avansel Viewer</h1>
        <p class="mt-5 max-w-[515px] text-pretty text-lg font-medium leading-relaxed text-white/95 md:text-[21px]">Build guided tours with narration, captions and camera moves across panoramas, photos and 360° video.</p>
        <div class="pointer-events-auto mt-8 flex w-fit gap-3">
            <a href="/documentation/" class="button primary">Get started <svg class="icon size-[18px]"><use href="#arrow"/></svg></a>
            <a href="/examples/" class="button border border-white/40 bg-white/10 text-white backdrop-blur-md hover:bg-white/25">View examples</a>
        </div>
    </div>
    <div class="wrap hero-bar">
        <div id="views" class="flex items-center gap-2" role="group" aria-label="Choose a panorama">
            @foreach (['square'=>'Plac Wolności','fountain'=>'Fontanna Wolności','avenue'=>'Aleje Marcinkowskiego','market'=>'Stary Rynek'] as $name=>$label)
                <button type="button" aria-label="{{ $label }}" title="{{ $label }}" data-view="{{ $name }}" class="thumb" aria-pressed="{{ $name==='square' ? 'true' : 'false' }}"><img src="/assets/previews/{{ $name }}.jpg" width="112" height="78" alt=""></button>
            @endforeach
        </div>
        <div class="drag-hint pointer-events-none flex items-center gap-2 text-sm font-semibold text-white">
            <svg class="icon"><use href="#drag"/></svg> Drag to explore
        </div>
        @include('_partials.controls')
    </div>
</section>
<section class="wrap py-12 md:py-[64px]">
    <div class="mb-7 flex items-center justify-between gap-3">
        <h2 class="section-title">Interactive examples</h2>
        <a class="text-link shrink-0" href="/examples/">View all <svg class="icon size-[18px]"><use href="#arrow"/></svg></a>
    </div>
    @include('_partials.cards', ['limit'=>3])
</section>
<section class="border-t border-slate-200/75 bg-slate-50 py-14 dark:border-white/10 dark:bg-white/[.025] md:py-20">
    <div class="wrap grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <div>
            <h2 class="section-title">Your first panorama</h2>
            <p class="muted mt-4 max-w-[430px] text-base leading-7">Give the viewer a container with a height and a 2:1 panoramic photo. The standalone browser module includes Three.js.</p>
            <a class="text-link mt-5" href="/documentation/#install">Installation guide <svg class="icon size-[18px]"><use href="#arrow"/></svg></a>
        </div>
        <div class="code-sample min-w-0">
            <div class="code-caption">index.html</div>
            <pre><code class="language-html">&lt;div id="pano" style="height: 420px"&gt;&lt;/div&gt;
&lt;script type="module"&gt;
  import { Avansel } from
    'https://avansel.github.io/assets/build/avansel-0.13.1/avansel.js'

  new Avansel(document.querySelector('#pano'))
    .sphere('https://avansel.github.io/assets/images/poznan/avenue.jpg')
    .start()
&lt;/script&gt;</code></pre>
        </div>
    </div>
</section>
@endsection
