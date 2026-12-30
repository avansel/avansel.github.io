@php
    $cards = [
        'guided-tour'=>['Guided walk','Listen to a guide at Freedom Fountain. Drag to look around, then rejoin the camera without losing your place.'],
        'continuous'=>['Continuous playback','Follow the northern lights from a lakeside video into a 360° sky. Switch to manual stops at any time.'],
        'custom-controls'=>['Custom controls','Explore Poznań with Back, Play and Next buttons built into the page. Watch the progress bar follow both stops.'],
        'video360'=>['360° video','Look around the northern lights while the video plays. Pause it to explore a single frame.'],
        'large-photo'=>['Tiled photograph','Zoom into a 4,096-pixel city panorama displayed as a flat photograph. Watch the detail tiles load.'],
        'audio'=>['Audio mixer','Play the fountain and add a voice. Hear the water fade under the narration and return when it ends.'],
        'photo'=>['Flat photograph','Zoom in on Poznań and frame a detail. Try a smooth pan and take over with a drag.'],
        'video'=>['Flat video','Move across a moving image of the northern lights. Pan, zoom and scrub independently.'],
        'media-inserts'=>['Media inserts','Open a video in a dialog or place a screen inside the panorama and turn away.'],
        'navigation'=>['Scene transitions','Walk from Plac Wolności to the fountain. Change the speed or the arrival view.'],
        'mouse-hover'=>['Mouse hover','Move the pointer across Poznań. Adjust the angle and how smoothly the view follows.'],
        'gyroscope'=>['Gyroscope','Turn your phone to look around. Compare direct tracking with two smoothing levels.'],
        'auto-rotate'=>['Auto-rotate','Try panorama autoplay. Set speed and direction, then drag to take over.'],
        'tour'=>['Virtual tour','Follow six arrows through four scenes in Poznań, from the tree-lined avenue to Stary Rynek.'],
        'hotspots'=>['Hotspots','Find the glass wing, pool and wooden walkway at Fontanna Wolności.'],
        'polygons'=>['Polygons','Select either glass wing of the fountain to inspect its outline.'],
        'tweens'=>['Tween animations','Move the camera, a hotspot and a screen label together.'],
        'api'=>['API playground','Try viewer methods, edit overlays and inspect live events.'],
        'sphere'=>['Single panorama','Look down Aleje Marcinkowskiego in one equirectangular photograph.'],
        'partial'=>['Partial panorama','Explore a 180° view of Plac Wolności. Drag to the edge and zoom in to see how the frame fits.'],
        'multires-1'=>['Multiresolution','Zoom in on the rooftops of Stary Rynek across five levels of detail.'],
        'multires-2'=>['16-level zoom','Inspect the coordinates of tiles generated on demand.'],
    ];
@endphp
<div class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
    @foreach (array_slice($cards,0,$limit ?? count($cards)) as $slug=>$details)
    <a href="/examples/{{ $slug }}/" class="demo-card group block">
        <div class="relative aspect-[1.82] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
            <img src="/assets/previews/{{ ['guided-tour'=>'square','continuous'=>'video','custom-controls'=>'avenue','large-photo'=>'market','audio'=>'fountain','photo'=>'square','media-inserts'=>'avenue','mouse-hover'=>'avenue','navigation'=>'square','gyroscope'=>'fountain','api'=>'square','tweens'=>'market','auto-rotate'=>'market','partial'=>'square','sphere'=>'avenue'][$slug] ?? $slug }}.jpg" alt="" width="800" height="440" loading="lazy" class="size-full object-cover transition duration-500 motion-safe:group-hover:scale-105">
            <span class="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md transition-colors group-hover:bg-accent"><svg class="icon size-[18px]"><use href="#diagonal"/></svg></span>
        </div>
        <h3 class="mt-4 text-[21px] font-extrabold tracking-tight group-hover:text-accent dark:group-hover:text-blue-400">{{ $details[0] }}</h3>
        <p class="muted mt-1 text-[15px] leading-6">{{ $details[1] }}</p>
    </a>
    @endforeach
</div>
