(function() {
    'use strict';

    document.addEventListener('DOMContentLoaded', function() {
        var articles = document.querySelectorAll('.article-list .card');
        var searchInput = document.getElementById('search-input');
        var searchClear = document.getElementById('search-clear');
        var pagination = document.querySelector('.pagination');

        function applyFilters() {
            var keyword = (searchInput ? searchInput.value : '').toLowerCase().trim();
            var showAll = !keyword;
            var visible = 0;

            articles.forEach(function(article) {
                var match = showAll;

                if (!showAll) {
                    var titleEl = article.querySelector('.article-title a');
                    var title = titleEl ? titleEl.textContent.toLowerCase() : '';
                    var descEl = article.querySelector('.article-subtitle');
                    var desc = descEl ? descEl.textContent.toLowerCase() : '';
                    var tags = (article.getAttribute('data-tags') || '').toLowerCase();
                    match = title.indexOf(keyword) !== -1 || desc.indexOf(keyword) !== -1 || tags.indexOf(keyword) !== -1;
                }

                article.style.display = match ? '' : 'none';
                if (match) visible++;
            });

            if (pagination) {
                pagination.style.display = showAll ? '' : 'none';
            }
            if (searchClear) searchClear.style.display = keyword ? '' : 'none';
        }

        if (searchInput) {
            searchInput.addEventListener('input', applyFilters);

            searchInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' && this.value.trim()) {
                    var base = (typeof window.searchURL !== 'undefined') ? window.searchURL : './search/';
                    window.location.href = base + '?keyword=' + encodeURIComponent(this.value.trim());
                }
            });
        }

        if (searchClear) {
            searchClear.addEventListener('click', function() {
                searchInput.value = '';
                searchInput.focus();
                applyFilters();
            });
        }

        applyFilters();
    });
})();
