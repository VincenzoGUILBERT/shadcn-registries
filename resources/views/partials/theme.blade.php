{{-- Restores mode and preset before first paint. Keys are shared with resources/js/lib/theme.ts. --}}
<script>
    (function () {
        try {
            var root = document.documentElement;
            var mode = localStorage.getItem('forge:mode');
            var preset = localStorage.getItem('forge:preset');
            var dark = mode ? mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
            root.classList.toggle('dark', dark);
            if (preset) root.dataset.preset = preset;
        } catch (error) {}
    })();
</script>
