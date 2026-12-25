@extends('_layouts.base')
@section('content')
<div class="wrap py-12 md:py-[72px]">
  <header class="mb-10 max-w-3xl">
    <h1 class="page-title">{{ $page->heading ?? $page->title }}</h1>
    <p class="muted mt-4 text-lg leading-relaxed">{{ $page->description }}</p>
  </header>
  @if ($page->collectionPage === 'examples')
    @include('_partials.cards')
  @elseif ($page->collectionPage === 'partners')
    <div class="grid gap-5 md:grid-cols-2">
      @foreach ([['Avansel','https://www.avansel.com/','Virtual tours and 360° photography.'],['Grinev Studio','https://grinev.studio/','Web development and interactive experiences.']] as $partner)
        <a class="rounded-2xl border border-slate-200 p-7 transition hover:border-blue-500 dark:border-white/15 dark:hover:border-blue-400" href="{{ $partner[1] }}">
          <h2 class="flex items-center justify-between gap-3 text-2xl font-extrabold tracking-tight">{{ $partner[0] }}<svg class="icon"><use href="#diagonal"/></svg></h2>
          <p class="muted mt-3">{{ $partner[2] }}</p>
        </a>
      @endforeach
    </div>
  @else
    <a class="button primary" href="/">Return home <svg class="icon"><use href="#arrow"/></svg></a>
  @endif
</div>
@endsection
