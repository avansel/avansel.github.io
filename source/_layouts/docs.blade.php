@extends('_layouts.base')
@section('content')
<div class="wrap docs-grid py-8 lg:py-14">
    <aside class="self-start lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <button type="button" id="toc-toggle" aria-expanded="false" aria-controls="toc" class="mb-4 flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 font-bold dark:border-white/15 lg:hidden">On this page <svg class="icon rotate-90"><use href="#chevron"/></svg></button>
        <div id="toc" class="mb-6 hidden lg:block">@include('_partials.side-menu')</div>
    </aside>
    <article class="docs min-w-0">@yield('body')</article>
</div>
@endsection
