<div class="view-tools" role="group" aria-label="Panorama controls">
    @foreach (['minus'=>'Zoom out','plus'=>'Zoom in','reset'=>'Reset view','expand'=>'Full screen'] as $action=>$text)
        <button type="button" data-action="{{ $action }}" class="glass-btn" title="{{ $text }}" aria-label="{{ $text }}"><svg class="icon"><use href="#{{ $action }}"/></svg></button>
    @endforeach
</div>
