<header class="relative z-30 border-b border-slate-200/80 bg-white dark:border-white/10 dark:bg-night">
  <div class="wrap flex h-[68px] items-center justify-between md:h-[76px]">
    <a class="brand" href="/"><img src="/assets/avansel.svg" alt="" width="38" height="38">Avansel</a>
    <nav aria-label="Main" id="navigation" class="site-nav" data-open="false">
      @foreach (['documentation'=>'Documentation', 'api'=>'API', 'examples'=>'Examples', 'partners'=>'Partners'] as $slug=>$name)
        <a href="/{{ $slug }}/" @if ($page->selected($slug)) aria-current="page" @endif>{{ $name }}</a>
      @endforeach
    </nav>
    <div class="flex items-center gap-2 md:gap-4">
      <a class="flex h-11 items-center gap-2 px-1.5 text-sm font-bold hover:text-accent dark:hover:text-blue-400" href="https://github.com/avansel/viewer" aria-label="Avansel on GitHub">
        <svg class="icon size-[21px]"><use href="#github"/></svg><span class="hidden sm:inline">GitHub</span><svg class="icon hidden size-3.5 sm:block"><use href="#diagonal"/></svg>
      </a>
      <span class="mx-0.5 h-5 w-px bg-slate-200 dark:bg-white/15"></span>
      <button type="button" data-theme class="icon-button" aria-label="Toggle color theme">
        <svg class="icon dark:hidden"><use href="#moon"/></svg>
        <svg class="icon hidden dark:block"><use href="#sun"/></svg>
      </button>
      <button type="button" class="icon-button md:hidden" id="menu-button" aria-expanded="false" aria-controls="navigation" aria-label="Menu"><svg class="icon"><use href="#menu"/></svg></button>
    </div>
  </div>
</header>
