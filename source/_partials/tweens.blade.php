<div class="motion-label" aria-hidden="true" hidden>Screen label</div>
<div class="motion-panel">
    <div class="motion-readout" aria-live="off">
        <span data-angles></span>
        <span><span class="sr-only">Velocity </span><span data-speed></span></span>
        <span data-blend></span>
    </div>
    <div class="motion-track" aria-hidden="true"><div></div></div>
    <fieldset disabled aria-label="Animation controls">
        <div class="motion-selects">
            <label>Target
                <select name="target">
                    <option value="all">All channels</option>
                    <option value="camera">Camera</option>
                    <option value="point">Hotspot</option>
                    <option value="label">Screen label</option>
                    <option value="speed">Velocity</option>
                    <option value="blend">Blend</option>
                </select>
            </label>
            <label>Easing<select name="easing"></select></label>
            <label>Duration
                <select name="duration">
                    <option value="0">Instant</option>
                    <option value="1">1 s</option>
                    <option value="3" selected>3 s</option>
                    <option value="6">6 s</option>
                </select>
            </label>
        </div>
        <div class="motion-actions">
            <button type="button" data-motion="play">Play</button>
            <button type="button" data-motion="pause" disabled>Pause</button>
            <button type="button" data-motion="cancel" disabled>Cancel</button>
            <button type="button" data-motion="reset">Reset</button>
            <button type="button" data-motion="scene">Switch scene</button>
        </div>
    </fieldset>
    <p role="status">Loading panorama…</p>
</div>
