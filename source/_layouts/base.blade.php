<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="google-site-verification" content="A9SrjzkuTmuef4L7wRSJJYaH2wiVlEsa4u3nYSGL1Dc">
    <title>{{ $page->title }}</title>
    @if (!$page->permalink)
    <link rel="canonical" href="{{ rtrim('https://avansel.github.io/' . ltrim($page->getPath(), '/'), '/') }}/">
    @endif
    <meta name="description" content="{{ $page->description }}">
    <link rel="icon" type="image/svg+xml" href="/assets/avansel.svg">
    <script>
    (() => {
      let theme
      try { theme = localStorage.getItem('avansel-theme') } catch {}
      document.documentElement.classList.toggle('dark', theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
    })()
    </script>
    <link rel="preload" href="/assets/build/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="{{ mix('css/main.css', 'assets/build') }}">
    <script defer src="{{ mix('js/main.js', 'assets/build') }}"></script>
</head>
<body class="flex min-h-screen flex-col bg-white font-sans text-ink antialiased dark:bg-night dark:text-slate-100">
    @include('_partials.symbols')
    @if (!$page->demo)
        <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4 focus:text-ink">Skip to content</a>
        @include('_partials.header-menu')
    @endif
    <main id="main" class="min-w-0 flex-1">@yield('content')</main>
    @if (!$page->demo)
        @include('_partials.footer')
    @endif
</body>
</html>
