// Public names and signatures come from the release, descriptions and demo steps
// are reviewed separately. A new entry without a guide fails the production build.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const ts = require('typescript')
const dir = 'node_modules/avansel/'
const version = JSON.parse(fs.readFileSync(dir+'package.json')).version
const file = ts.createSourceFile('index.d.ts',fs.readFileSync(dir+'index.d.ts','utf8'),ts.ScriptTarget.Latest,true)
const printer = ts.createPrinter({removeComments:true})
const signatures = new Map()
const types = new Map()
const print = node => printer.printNode(ts.EmitHint.Unspecified,node,file).replace(/^export /,'').replace(/;$/,'')
for (const entry of file.statements) {
  if (ts.isClassDeclaration(entry)) {
    const group = entry.name.text
    for (const member of entry.members) {
      const key = ts.isConstructorDeclaration(member) ? 'Avansel' : member.name.text
      signatures.set(group==='Avansel' ? key : group+'.'+key, print(member))
    }
    if (group==='Tweens') signatures.set(group,'new Tweens()')
  } else if (ts.isTypeAliasDeclaration(entry) || ts.isInterfaceDeclaration(entry)) {
    types.set(entry.name.text,print(entry))
  } else {
    signatures.set(ts.isVariableStatement(entry)?entry.declarationList.declarations[0].name.text:entry.name.text,print(entry))
  }
}

const groups = []
function section(id,title) {groups.push({id,title,entries:[]})}
function add(name,text,action,signature=signatures.get(name),demo='api') {
  assert(signature,'Unknown reference name '+name)
  signatures.delete(name)
  groups.at(-1).entries.push({name,signature,text,action,demo})
}

section('setup','Setup and lifecycle')
add('Avansel','Construct one viewer per sized element. Appends a WebGL canvas and overlay, observes size and draws once. Missing containers or unavailable WebGL throw. Call start to drive motion.','Rebuild')
add('container','The host element passed to the constructor. Give it a nonzero height and width. The overlay can temporarily set static positioning to relative.','Inspect')
add('canvas','The viewer’s HTML canvas. Subscribe here before loading. Keep pointer and wheel input available.','Inspect')
add('start','Begin continuous rendering. Calling again is safe. Resumes a suspended sensor session and resets elapsed time. Throws after destroy.','Start')
add('stop','Pause the loop and sensor input. Cancels gestures, inertia, transitions and tweens. Pending images can still finish loading.','Stop')
add('render','Draw one frame using current state. Does not advance time or start a loop. Ignored after teardown.','Render once')
add('destroy','Terminal and idempotent. Stops rendering, disposes textures and listeners, removes the canvas and overlays. To display another image create a new instance.','Destroy → Rebuild')
add('sphere','Load a nonempty image URL. Use a full 2:1 JPEG or specify coverage for partial spheres and cylinders. With coverage, use its center instead of center alignment or a nonzero yawOffset. Enable CORS on cross-origin images. Alignment defaults to legacy. Center shifts the texture by 90°. Finite yawOffset adds degrees of texture rotation, default 0. A standalone load retains the view subject to zoom limits. For a fixed zoom limit, pass minFov in degrees (0.0055 to 130). Omit it for an automatic limit based on the image and canvas widths. A non-finite or out-of-range minFov throws before loading.','Sphere')
add('multires','Use 1–16 increasing square face sizes in pixels for cubes. With coverage, provide size (width), height and tileSize for a single rectangular grid on face f. Its first level is limited to 16 tiles, each later level to 4096. Sizes and tile sizes are positive safe integers. The first fallback (otherwise level 0) must fit 8×8 tiles per face. A string repeats one URL. A factory returns a URL resolver called with f, b, l, r, u or d and zero-based level, column and row. Pass minFov in degrees (0.0055 to 130) to set a fixed zoom limit. The automatic limit depends on canvas height and the largest face. Invalid levels or limits throw.','Tiles')
add('retry','Repeat the latest request, including its captured arrival, with a new request ID. Throws before a request exists. Test error intentionally supplies invalid image data. Use Reload tour to recover.','Test error → Retry')

section('camera','Camera and interaction')
add('getView','Fresh displayed position in degrees. Defaults to latitude 0°, longitude 90° and vertical field of view 70°. Increasing longitude turns right, increasing latitude looks up.','Inspect')
add('setView','Omitted fields retain their current values. Nonfinite values throw. Latitude clamps to ±90°, longitude wraps to [0,360) and FOV clamps to the active resolution limit through 130°. The initial minimum is 0.0055°. Smooth defaults to false. Interrupts inertia, camera tween and transition.','Reset')
add('screenToView','Pass viewport client coordinates in CSS pixels. Returns angles in degrees and a normalized world ray. Zero-sized views throw.','Project center')
add('viewToScreen','Project a direction in degrees into viewport CSS pixels. Check visible before placing a UI element.','Project center')
add('setMouseHover','Opt into a slight turn toward the mouse. Configure maxAngle in degrees and smoothing in seconds. The temporary offset respects reduced motion and does not change getView().','Move the mouse → adjust Angle',undefined,'mouse-hover')
add('setMouseMode','Inertia follows the grabbed point and coasts after release. Classic uses smoothed panning. Default inertia, speed decays to 10% in 360 ms. Unknown modes throw.','Classic → Inertia')
add('withTween','Enabled by default. False makes dragging, wheel and setView immediate and stops inertia. Explicit animations have separate timing.','Direct → Smooth')

section('scenes','Tours and annotations')
add('setScenes','Validate a nonempty list with unique IDs and known link targets. Start at the first scene, or pass a starting ID. Pass tour defaults second if omitting the ID. The catalog switches only after a successful load. Invalid references throw.','Reload tour')
add('goToScene','Use a registered ID. Pass navigation, arrival, reverseHotspotId or transition to override tour defaults. Unknown IDs and invalid options throw. A later request supersedes the pending one.','Walk → Keep heading')
add('getSceneId','Return the committed scene ID, or null before the first scene and after standalone loads.','Inspect')
add('mapHeading','Convert clockwise longitude between two calibrated frames in degrees. Inputs must be finite, output is in [0,360). Does not change textures or markers.','Predict')
add('resolveArrival','Calculate a view and resolved mode without loading. Use null for the first source. Missing information can produce a fallback reason. The viewer applies final FOV limits once the target loads.','Predict')
for (const [name,what] of [['Hotspot','a labeled button at a finite direction'],['Polygon','a labeled region with at least three ordered directions within a hemisphere']]) {
  add('add'+name,'Add '+what+' to the active scene. Latitude must be within ±90°. Missing labels, duplicate IDs of the same kind and unknown nonempty targets throw. Runtime edits last until replacement.','Add')
  add('update'+name,'Replace supplied fields of an existing '+name.toLowerCase()+'. ID stays fixed. Missing IDs and invalid changes throw.','Add → Edit')
  add('remove'+name,'Remove by ID and cancel animations attached to the element. Unknown IDs are ignored.','Add → Remove')
}

section('guided','Guided playback')
add('setRoute','Load an ordered plan with unique step IDs. Give every stop a scene with a timeline. The first stop opens paused. Default policy is manual. An individual step can override it.','Play → Next step',undefined,'guided-tour')
add('route','Current route controller or null. Read snapshot for available actions. Use play, pause, replay, next, previous or goTo. Seek within a scene or across the route. Replacing scenes removes the route.','Play → Next → Back',undefined,'custom-controls')
add('mountControls','Add a keyboard-accessible toolbar to an existing route. Auto-hide defaults to three seconds during playback. Set autoHide to zero to keep it visible. Call destroy to remove it.','Play → Chapters',undefined,'guided-tour')
add('timeline','Clock for the committed scene, or null. Read it again on sceneChanged. Control synchronized media through this clock. Times and duration are seconds.','Play → seek across the cut',undefined,'continuous')
add('captions','Subtitles start enabled. Set the preferred language or pass null for the scene default. Toggling subtitles keeps titles, labels and narration available.','Play → CC',undefined,'guided-tour')

section('multimedia','Photos, video and sound')
add('media','Playback for the current video, including a paused or finished clip. Null for a still. Read it again after sceneChanged. Handle rejected play and replay promises.','Play → drag the seek bar',undefined,'video')
add('insertMedia','Separate playback handle for the open video insert. Null when there is no inserted video. Closing the insert disposes the handle.','Place screen → Play',undefined,'media-inserts')
add('openMedia','Show one image or video after a scene loads. An overlay captures focus and pauses the scene video. A world screen stays at the chosen angles. Width and optional height are in degrees, greater than 0 and less than 180.','Open video or Place screen',undefined,'media-inserts')
add('closeMedia','Dismiss the insert. Closing an overlay restores focus and view and resumes a previously playing scene video.','Open video → Close',undefined,'media-inserts')
add('audio','One mixer per viewer. Unlock from a gesture, add tracks with unique IDs, then start playback. Master volume and mute also affect native video audio. Scene tracks end on successful navigation.','Play fountain → Play guide',undefined,'audio')
add('getFraming','Read the active flat fit, x and y alignment, zoom and maximum zoom. Returns null on a panorama.','Zoom in',undefined,'large-photo')
add('setFraming','Set fit, alignment from 0 to 1 or zoom from 1 up to the scene limit. Interrupts motion. Requires a flat image or video.','Zoom in or out',undefined,'photo')
add('resetFraming','Restore the initial fit and alignment at 1×. Requires a flat scene.','Zoom in → Reset',undefined,'large-photo')
add('animateFraming','Move and zoom a flat scene over time. Duration and delay are seconds. Defaults to easeInOutSine. Dragging or zooming interrupts the motion. The video clock is independent.','Play → Pan across',undefined,'video')

section('sensors','Device orientation')
add('getGyroscopeState','Inspect capability without prompting. Unsupported includes insecure contexts and detected policy restrictions. Only a valid reading makes a session active.','Gyro state')
add('enableGyroscope','Call from a user gesture. Returns a promise resolving to the session state after consent and a valid sample, refusal, suspension, cancellation or timeout. Direct tracking by default (smoothing 0). A positive smoothing time in seconds reduces jitter but adds lag. The previous filter used 0.085 s. Timeout defaults to 3 s. Invalid options throw synchronously.','Enable gyro')
add('recenterGyroscope','Keep the current view. The next valid reading becomes the new reference. No prompt.','Recenter')
add('disableGyroscope','Remove listeners, discard calibration and keep the visible view. Invalidates a pending request. Autoplay follows the interaction policy.','Disable gyro')

section('rotation','Auto-rotate')
add('setAutoRotate','Off by default. True enables, false brakes. An object patches only supplied options. Include enabled to start a disabled controller. Invalid names, ranges and curves throw. See the guide for defaults.','Rotate')
add('startAutoRotate','Enable rotation and skip the initial delay when ready. Still honors the motion preference.','Rotate')
add('pauseAutoRotate','Hold rotation, including a pending delay. This keeps the controller enabled.','Rotate → Pause')
add('resumeAutoRotate','Release a pause or an interaction hold. A disabled controller stays off.','Resume')
add('stopAutoRotate','Brake from the current velocity or stop immediately when paused. Remains disabled after scene changes.','Brake')
add('getAutoRotate','Read state, enabled and running flags, signed velocity in degrees per second, delay left in seconds and the reduced motion preference. Positive means right.','Status')

section('animation','Tweens')
add('animateView','Animate from the displayed view. Duration and delay are seconds. Shortest arc by default, direct allows turns beyond 360°. Gestures interrupt. Throws during a gesture, while the gyroscope is active, after destruction or for invalid options.','Pan')
add('animate','Run an independent numeric channel on a target object. Replaces the same target and channel. Values must be finite numbers or matching nonempty records. Stop, scene replacement or destroy cancels the job.','Counter → Hold → Continue')
add('cancelAnimations','Cancel every viewer tween attached to this object, keeping the latest values. A missing or nonobject target throws.','Counter → Cancel')
add('easings','Frozen registry of 13 curves over progress from 0 to 1. Linear or In, Out and InOut variants of Quad, Cubic, Sine and Expo. Pass a name or a function.','Counter')
add('Tweens','Construct a separate clock for animations that should run outside the viewer. The caller owns time and cleanup.','Step clock')
add('Tweens.start','Start or replace a nonblank channel. Duration must be finite and nonnegative, delay defaults to zero and easing to linear. A zero duration without delay completes immediately. Pause, resume or cancel through the returned handle. Bad inputs throw.','Step clock')
add('Tweens.tick','Advance a standalone clock by finite nonnegative seconds. Zero does nothing. The sample advances a 10 to 50 tween halfway to 30.','Step clock')
add('Tweens.cancel','Cancel matching target and channel, or omit both to cancel all. Fires each onCancel once without snapping to the destination.','Step clock')

section('events','Canvas events')
function event(name,payload,text,action) { add(name,text,action,payload) }
const request = 'requestId: number, sceneId: string | null'
event('panoLoad',request,'First usable image or complete fallback cube rendered. A visual transition can still be running.','Reload tour')
event('panoDetail',request,'Detail is ready. Can repeat when visible tiles change. A sphere normally fires once after load.','Tiles')
event('panoError',request+', url: string, fatal: boolean','A failed base load leaves the old scene in place. A detail failure keeps the fallback. Can fire per failed tile.','Test error')
event('sceneChanged','previous: string | null, id: string | null, requestId: number, mode?: Arrival["mode"], fallback?: Arrival["fallback"]','After the scene is committed and rendered, before panoLoad. Leaving a tour for a standalone image sets id to null.','Walk')
event('viewChanged','Event (no detail)','Camera, hover offset or viewport changed. Read getView for the base pose. Can fire many times per second.','Pan')
event('cameraMove','lat: number, lng: number','The displayed view changed direction, in degrees. Fires after viewChanged.','Pan')
event('fovChanged','fov: number','Vertical field of view changed, in degrees.','Zoom with wheel or pinch')
event('dragRelease','pointerType: string, pause: number, speed: number','Direct mouse drag released. Pause is measured in milliseconds and speed in degrees per second.','Inertia → drag and release')
event('panoClick','PointerEvent','A primary tap or click on the canvas without a drag. Use the original pointer event’s clientX and clientY.','Tap the panorama')
event('hotspotClick','id: string, target?: string, sceneId: string | null','Cancelable. Prevent default to intercept navigation. Fires on activation, including keyboard activation.','Add → Pin')
event('polygonClick','id: string, target?: string, sceneId: string | null','Cancelable. Prevent default to intercept navigation. A pointer hit can also produce panoClick.','Add → tap the region')
event('gyroscopeChange','state: GyroscopeState','A sensor session changed state. Read getGyroscopeState for initial capability. Raw device angles are never emitted by the viewer.','Enable gyro')
event('transitionStart','requestId: number, type: TransitionType','An effect actually started after rendering the destination. No transition events for instant changes.','Walk')
event('transitionEnd','requestId: number, type: TransitionType','Effect finished and overlays are actionable.','Walk')
event('transitionCancel','requestId: number, type: TransitionType','An effect was interrupted. The committed scene remains visible.','Walk → drag during the effect')

add('framingChanged','Read event.detail for the current flat crop, zoom and limits. Can fire each frame.','Pan across','FramingState','photo')
add('insertChanged','A media insert is opening, ready or closed. Includes placement, scene ID and source.','Photo → Close','InsertEventDetail','media-inserts')
add('mediaReady','An image, poster or decoded frame is ready. A single clip can report both poster and video readiness.','Play','MediaEventDetail','video360')
add('mediaChange','Read detail.event for playback, buffering, metadata, seeking, volume, loop and time changes. Use role to distinguish scene, insert and track.','Play → Pause','MediaEventDetail','video')
add('mediaEnded','A non-looping video or audio track reached its end. Navigation is up to the host.','Play to the end','MediaEventDetail','video')
add('mediaBlocked','A browser policy, locked mixer or inactive narration language blocked playback. Request a gesture or select the language.','Play guide','MediaEventDetail','audio')
add('mediaError','A committed source, insert or audio track failed. Initial scene failures use panoError. Inspect detail.error.','Open video','MediaEventDetail','media-inserts')

add('timelineChange','The scene clock entered a new state. Check for buffering, suspension and completion as well as pause and play.','Play → Pause','TimelineSnapshot','guided-tour')
add('timelineTime','The position changed during playback or a seek. Read currentTime in seconds.','Drag the seek bar','TimelineSnapshot','continuous')
add('timelineCues','The set of active cue IDs changed. Use the IDs to update host markers after a seek.','Seek into the title','TimelineSnapshot','continuous')
add('timelineEnded','The scene clock reached its duration. An automatic route manages the next stop itself.','Wait for the second scene','TimelineSnapshot','continuous')
add('timelineError','Inspect the scene, role, optional source ID and error when synchronized playback fails.','Play with media blocked','TimelineError','guided-tour')
add('guideChange','Camera mode or return state changed. Check reason, mode and returning.','Drag → Return to guide','GuideChange','guided-tour')
add('guideInterrupted','The guided camera yielded control. The clock and narration can keep running.','Play → drag','GuideChange','guided-tour')
add('captionChange','The active subtitle settings changed. Read enabled, language and the available languages.','Toggle CC','{ enabled: boolean, language: string | null, languages: readonly string[] }','guided-tour')
add('textChange','Visible cues changed with time, camera movement or subtitle preferences.','Play → turn away from the label','{ sceneId: string, cues: readonly TextCue[] }','guided-tour')
add('audioChange','Master mute or volume changed. Use this to update an external sound control.','Mute → change volume','{ muted: boolean, volume: number }','guided-tour')
add('routeChange','A route action, step or state changed. Read waiting, canNext and canPrevious to update navigation.','Next → Back','RouteSnapshot','custom-controls')
add('routeTime','The position in the current step or the full route changed. Use globalTime and globalDuration for overall progress.','Play → watch progress','RouteSnapshot','custom-controls')

section('types','TypeScript types')
for (const [name,signature] of types) {
  const demo = name==='Coverage'?'partial':name==='MouseHoverOptions'?'mouse-hover':name.startsWith('Gyro')?'gyroscope':name.startsWith('Auto')?'auto-rotate':
    /Route|Bookmark|AdvancePolicy/.test(name)?'custom-controls':/Timeline|CameraKeyframe|CameraTrack|CameraMode|Guide|TextCue|Caption|ControlsOptions|PlaybackControls/.test(name)?'guided-tour':name==='Crop'?'continuous':
    /Audio|TrackSpec/.test(name)?'audio':/Insert/.test(name)?'media-inserts':name==='VideoSphere'?'video360':
    /FlatLevel|TiledImage/.test(name)?'large-photo':/Flat|Framing/.test(name)?'photo':
    /Video|Playback|Media|ViewerCanvas/.test(name)?'video':
    /Tween|Easing|Animation/.test(name)?'tweens':/Link|Tour|Arrival|Navigation|Transition|Scene/.test(name)?'navigation':'api'
  add(name,'Import this type from avansel.', 'Open example',signature,demo)
}
assert.equal(signatures.size,0,'Missing API descriptions for '+[...signatures.keys()].join(', '))
module.exports = {version,groups}
