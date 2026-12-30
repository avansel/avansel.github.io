<section class="rotation-panel media-panel" data-media-demo="{{ $page->demo }}" aria-label="{{ $page->heading }} controls">
    <fieldset disabled>
        @if (in_array($page->demo, ['video','video360']))
            <div class="media-row">
                <button type="button" data-play>Play</button>
                <input type="range" aria-label="Video position in seconds" data-time min="0" max="8" step="0.01" value="0">
                <span data-clock>0:00 / 0:08</span>
                <button type="button" data-loop aria-pressed="false">Loop</button>
            </div>
        @endif
        <div class="media-row">
            @if ($page->demo === 'audio')
                <button type="button" data-track="water">Play fountain</button>
                <button type="button" data-track="voice">Play guide</button>
                <button type="button" data-mute>Mute</button>
            @elseif ($page->demo === 'media-inserts')
                <button type="button" data-insert="overlay">Open video</button>
                <button type="button" data-insert="world">Place screen</button>
                <button type="button" data-insert="photo">Photo</button>
            @else
                @if ($page->demo !== 'video360')
                    <button type="button" data-pan>Pan across</button>
                @else
                    <button type="button" data-turn>Turn 90°</button>
                @endif
                <button type="button" data-zoom="-1" aria-label="Zoom out">−</button>
                <span data-scale></span>
                <button type="button" data-zoom="1" aria-label="Zoom in">+</button>
                <button type="button" data-reset>Reset</button>
            @endif
        </div>
        @if ($page->demo === 'audio')
            <div class="media-row">
                <label for="media-volume">Volume</label>
                <input type="range" id="media-volume" value="80" min="0" max="100">
                <span data-gain>80%</span>
            </div>
        @endif
    </fieldset>
    <p role="status" data-note>{{ $page->hint }}</p>
</section>
