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
        <label class="gyro-filter">Smoothing
            <select name="smoothing">
                <option value="0">Off · Direct</option>
                <option value="20">Light · 20 ms</option>
                <option value="85">Smooth · 85 ms</option>
            </select>
        </label>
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
                    <option value="walk-in" selected>Walk in</option>
                    <option value="fly-in">Fly in</option>
                    <option value="none">Instant</option>
                </select>
            </label>
            <button type="button" data-switch disabled>Next scene</button>
        </div>
        <div class="walk-timing">
            <label>Duration <output data-time>1.2 s</output>
                <input type="range" aria-label="Duration" name="duration" min="0" max="3" step="0.1" value="1.2">
            </label>
            <label data-walk>Speed <output data-rate>1.00×</output>
                <input type="range" aria-label="Speed" name="speed" min="0" max="2" step="0.05" value="1">
            </label>
            <button type="button" data-walk data-static>Try static</button>
        </div>
        <p role="status" data-status>Choose an arrival and follow the marker.</p>
        <details>
            <summary>Curve and zoom</summary>
            <label class="walk-lock" data-walk>
                <input type="checkbox" name="matched" checked> Match speeds
            </label>
            <div class="explore-options">
                <label>Curve<select name="easing"><option value="">Steady walk</option></select></label>
                <label>Outgoing <output data-zoom>1.15×</output>
                    <input type="range" aria-label="Outgoing zoom" name="zoom" min="1" max="2" step="0.01" value="1.25">
                </label>
                <label data-walk>Incoming <output data-incoming>0.87×</output>
                    <input type="range" aria-label="Incoming zoom" name="incomingZoom" min="0.5" max="1" step="0.01" value="0.9">
                </label>
            </div>
        </details>
    @endif
</section>
