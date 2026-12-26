<section class="rotation-panel explore" aria-label="{{ $page->heading }} controls">
    <div class="explore-head">
        <strong data-scene>Loading…</strong>
        <output data-bearing aria-live="off"></output>
    </div>
    @if ($page->demo === 'gyroscope')
        <div class="explore-buttons">
            <button type="button" data-sensor>Enable gyroscope</button>
            <button type="button" data-center disabled>Recenter</button>
            <button type="button" data-switch>Switch scene</button>
        </div>
        <p role="status" data-status></p>
    @else
        <div class="explore-options">
            <label>Arrival
                <select name="arrival">
                    <option value="walkthrough">Walk forward</option>
                    <option value="keep-direction">Keep direction</option>
                    <option value="default-view">Scene default</option>
                    <option value="custom">Custom view</option>
                </select>
            </label>
            <label>Transition
                <select name="effect">
                    <option value="crossfade">Crossfade</option>
                    <option value="walk-in">Walk in</option>
                    <option value="fly-in">Fly in</option>
                    <option value="none">Instant</option>
                </select>
            </label>
            <button type="button" data-switch disabled>Next scene</button>
        </div>
        <p role="status" data-status>Choose an arrival and follow the marker.</p>
        <details>
            <summary>Timing and zoom</summary>
            <div class="explore-options">
                <label>Time <output data-time>0.8 s</output>
                    <input type="range" name="duration" min="0" max="3" step="0.1" value="0.8">
                </label>
                <label>Curve<select name="easing"></select></label>
                <label>Zoom <output data-zoom>1.25×</output>
                    <input type="range" name="zoom" min="1" max="2" step="0.05" value="1.25">
                </label>
            </div>
        </details>
    @endif
</section>
