---
extends: _layouts.base
title: API reference · Avansel Viewer 0.13.1
description: Search Avansel Viewer methods, types, options, and canvas events. Try them in the interactive API playground.
---
@section('content')
@php
  $data = json_decode(file_get_contents(getcwd().'/source/_reference.json'));
@endphp
<div class="wrap docs-grid py-8 lg:py-14">
    <aside class="self-start lg:sticky lg:top-8">
        <nav class="toc" aria-label="API sections">
            <h2>Viewer {{ $data->version }}</h2>
            @foreach ($data->groups as $group)
                <a href="#{{ $group->id }}">{{ $group->title }}</a>
            @endforeach
            <a href="#compatibility">Browser testing</a>
            <a href="#sample">Complete example</a>
        </nav>
    </aside>
    <article class="docs api min-w-0">
        <h1>API reference</h1>
        <p>Viewer {{ $data->version }} · <a href="/documentation/#install">Install the module</a> or
          <a href="/examples/api/">open the playground</a>. Each entry links to an example and suggests controls to try.
          A return type of <code>this</code> allows chaining. Optional parameters use <code>?</code>. Angles are degrees and times are seconds unless specified.</p>
        <label class="api-search">Find a method, event or type
            <input id="api-search" type="search" placeholder="Try goToScene, gyro or easing" autocomplete="off">
        </label>
        <p id="matches" role="status"></p>
        @foreach ($data->groups as $group)
            <section data-api-group>
                <h2 id="{{ $group->id }}">{{ $group->title }}</h2>
                @if ($group->id === 'events')
                    <p>Subscribe on <code>viewer.canvas</code>. Events do not bubble. Except for <code>viewChanged</code>, the signature below describes <code>event.detail</code>. Only marker and region clicks are cancelable. Clear host listeners at unmount.</p>
                    <pre><code class="language-js">const events = new AbortController()
viewer.canvas.addEventListener('panoLoad', event =&gt; {
  console.log(event.detail.requestId)
}, { signal: events.signal })
// Call events.abort() on unmount</code></pre>
                @elseif ($group->id === 'scenes')
                    <p>See <a href="/documentation/#navigation">arrival rules</a> and <a href="/documentation/#transitions">effect options</a>.</p>
                @elseif ($group->id === 'guided')
                    <p><a href="/documentation/#guided-tours">Build a guided walk</a> or <a href="/documentation/#custom-controls">connect your own buttons</a>.</p>
                @elseif ($group->id === 'multimedia')
                    <p><a href="/documentation/#media">Set up photos, video, inserts and sound</a>. Check browser codec support and enable byte ranges on the media server.</p>
                @elseif ($group->id === 'animation')
                    <p><a href="/documentation/#tweens">Timing, errors, lifecycle and accessible motion</a></p>
                @elseif ($group->id === 'rotation')
                    <p><a href="/documentation/#auto-rotate">Autoplay options and defaults</a></p>
                @elseif ($group->id === 'sensors')
                    <p><a href="/documentation/#gyroscope">Permissions, embeds and manual controls</a></p>
                @endif
                @foreach ($group->entries as $entry)
                    <div class="api-entry" id="{{ $entry->name }}">
                        <h3><a href="#{{ $entry->name }}">{{ $entry->name }}</a></h3>
                        <pre class="signature">{{ $entry->signature }}</pre>
                        <p>{{ $entry->text }}</p>
                        <a class="api-run" href="/examples/{{ $entry->demo }}/">{{ $entry->action }} ↗</a>
                    </div>
                @endforeach
            </section>
        @endforeach
        <h2 id="compatibility">Browser testing</h2>
        <p>Use a modern browser with JavaScript modules, WebGL and Pointer Events. Serve over HTTPS for motion input. Give the container a visible size and allow cross-origin image requests. If WebGL initialization throws, show a regular image or an accessibly labeled link. For a missing sensor, keep the viewer interactive with touch, mouse and keyboard controls.</p>
        <table>
          <thead><tr><th>Environment</th><th>Verification for {{ $data->version }}</th></tr></thead>
          <tbody>
            <tr><td>Linux</td><td>Chromium, Firefox and WebKit browser suites with software WebGL. Includes simulated touch and sensor readings.</td></tr>
            <tr><td>Windows</td><td>Microsoft Edge browser suite, including scene replacement and simulated sensor input.</td></tr>
            <tr><td>macOS</td><td>Google Chrome 159 browser suite. Chrome and Playwright WebKit 26.0 ran the guided and multimedia examples with camera control, seeking, captions and independent soundtracks.</td></tr>
            <tr><td>iOS, iPadOS, Android</td><td>Portrait and landscape layouts and touch tested with emulation. Physical motion, permission prompts, GPU limits, trackpad feel and live mobile browser performance remain unverified.</td></tr>
          </tbody>
        </table>
        <p>These are tested configurations. Minimum supported versions have not been established. Embedded browsers can block sensors. Test the <a href="/examples/gyroscope/">sensor example</a> in the actual embedding context.</p>
        <h2 id="sample">Complete example</h2>
        <p><a href="/examples/api/">Run this playground</a> or copy the entire HTML file. Save as <code>index.html</code> and serve over HTTPS or localhost. It loads the pinned module and panoramas from this website. For npm, install the <a href="/documentation/#npm">same release</a>, move the module script to your bundle entry and change its import path to <code>avansel</code>.</p>
        <p>Choose Add, then Pin, Edit and Remove. Try Test error and Retry to see fatal load failures. Reload tour restores both panoramas. The local log retains at most 20 events. Drag coordinates and sensor readings are never uploaded.</p>
        <pre><code class="language-html">{{ file_get_contents(getcwd().'/source/examples/api.blade.php') }}</code></pre>
    </article>
</div>
@endsection
