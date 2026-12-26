<section class="rotation-panel" aria-label="Auto-rotation controls">
    <div class="rotation-head">
        <span role="status" data-phase>Loading</span>
        <span class="rotation-data" aria-live="off"><span data-yaw></span> <span data-velocity></span></span>
        <button type="button" data-rotate="scene">Switch scene</button>
    </div>
    <div class="rotation-controls">
        <div class="rotation-direction" role="group" aria-label="Direction">
            <button type="button" data-direction="left" aria-pressed="false">← Left</button>
            <button type="button" data-direction="right" aria-pressed="true">Right →</button>
        </div>
        <label class="rotation-speed">Speed <span data-speed-setting>3°/s</span>
            <input name="speed" type="range" min="0.5" max="30" step="0.5" value="3">
        </label>
        <button type="button" data-rotate="play" disabled>Pause</button>
        <button type="button" data-rotate="stop" disabled>Stop</button>
    </div>
    <p data-rotate-hint>Drag to look around. Rotation resumes after 5 seconds of inactivity.</p>
    <details>
        <summary>Timing and easing</summary>
        <div class="rotation-options">
            <label>Start delay (s)<input name="delay" type="number" min="0" step="any" value="3"></label>
            <label>Acceleration (s)<input name="accelerationDuration" type="number" min="0" step="any" value="2"></label>
            <label>Ease in<select name="accelerationEasing"></select></label>
            <label>Idle delay (s)<input name="resumeDelay" type="number" min="0" step="any" value="5"></label>
            <label>Braking (s)<input name="decelerationDuration" type="number" min="0" step="any" value="1"></label>
            <label>Ease out<select name="decelerationEasing"></select></label>
        </div>
        <div class="rotation-resume">
            <label><input type="checkbox" name="resumeAfterInteraction" checked> Resume after interaction</label>
            <button type="button" data-rotate="replay">Replay start</button>
        </div>
    </details>
</section>
