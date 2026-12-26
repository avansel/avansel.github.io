@php
    $cards = [
        'navigation'=>['Scene transitions','Adjust walk-in speed and duration, keep your heading or choose an arrival view.'],
        'gyroscope'=>['Gyroscope','Turn your phone to look around. Compare direct tracking with two smoothing levels.'],
        'auto-rotate'=>['Auto-rotate','Try panorama autoplay. Set speed and direction, then drag to take over.'],
        'tour'=>['Virtual tour','Travel between the canyon, the park and the marina.'],
        'hotspots'=>['Hotspots','Tap the markers by the pond, flowers and bench.'],
        'polygons'=>['Polygons','Explore the contours of the river and the canyon.'],
        'tweens'=>['Tween animations','Move the camera, a hotspot and a screen label together.'],
        'api'=>['API playground','Try viewer methods, edit overlays and inspect live events.'],
        'sphere'=>['Single panorama','Look around a pond in one equirectangular photo.'],
        'multires-1'=>['Multiresolution','Zoom into the waterfront across five levels of detail.'],
        'multires-2'=>['16-level zoom','Inspect the coordinates of tiles generated on demand.'],
    ];
@endphp
<div class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
    @foreach (array_slice($cards,0,$limit ?? count($cards)) as $slug=>$details)
    <a href="/examples/{{ $slug }}/" class="demo-card group block">
        <div class="relative aspect-[1.82] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
            <img src="/assets/previews/{{ ['navigation'=>'marina','gyroscope'=>'park','api'=>'bay','tweens'=>'park','auto-rotate'=>'canyon'][$slug] ?? $slug }}.jpg" alt="" width="800" height="440" loading="lazy" class="size-full object-cover transition duration-500 motion-safe:group-hover:scale-105">
            <span class="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md transition-colors group-hover:bg-accent"><svg class="icon size-[18px]"><use href="#diagonal"/></svg></span>
        </div>
        <h3 class="mt-4 text-[21px] font-extrabold tracking-tight group-hover:text-accent dark:group-hover:text-blue-400">{{ $details[0] }}</h3>
        <p class="muted mt-1 text-[15px] leading-6">{{ $details[1] }}</p>
    </a>
    @endforeach
</div>
