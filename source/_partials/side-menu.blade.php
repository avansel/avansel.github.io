<nav class="toc" aria-label="Documentation">
  @foreach (['Getting started'=>['start-here'=>'Quick start', 'install'=>'Installation', 'npm'=>'npm package', 'cdn'=>'Browser module'], 'Panoramas'=>['sphere'=>'Sphere','multires'=>'Multiresolution','convert'=>'Convert a JPEG'], 'Guided tours'=>['guided-tours'=>'Narrated walk','scene-timeline'=>'Camera and captions','continuous'=>'Continuous playback','custom-controls'=>'Custom controls'], 'Multimedia'=>['media'=>'Overview','photo'=>'Flat photographs','large-photo'=>'Tiled photographs','video'=>'Flat video','video360'=>'360° video','media-inserts'=>'Media inserts','audio'=>'Audio mixer'], 'Interaction'=>['camera'=>'Camera and clicks','mouse'=>'Mouse modes','mouse-hover'=>'Mouse hover','auto-rotate'=>'Auto-rotate','tweens'=>'Tween animations','gyroscope'=>'Gyroscope','navigation'=>'Navigation','transitions'=>'Scene transitions','tour'=>'Virtual tours','hotspots'=>'Hotspots','polygons'=>'Polygons','events'=>'Loading and errors']] as $title=>$links)
    <h2>{{ $title }}</h2>
    @foreach ($links as $id=>$label)
        <a href="#{{ $id }}">{{ $label }}</a>
    @endforeach
  @endforeach
  <h2>Reference</h2>
  <a href="/api/">API and events</a>
  <a href="/api/#compatibility">Browser testing</a>
</nav>
