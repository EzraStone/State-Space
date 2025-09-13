export const filterSettings = {
    useState: false,
    usePopularStates: false,
    showStartingState: false,
    showEndingState: false,
    showMiddleStates: false,

    tower0: '', tower1: '', tower2: '', // Empty string means any disks allowed

    applyFilter: () => {} 
};

export var mouseOverUI = false;

document.querySelectorAll('#hud, .hud-panel, #helpPanel').forEach(el => {
    el.addEventListener('mouseenter', () => mouseOverUI = true);
    el.addEventListener('mouseleave', () => mouseOverUI = false);
});

export function initFilterGUI(applyCallback) {

    document.querySelectorAll(".folder-header").forEach(header => {
        header.addEventListener("click", () => {
            header.parentElement.classList.toggle("open");
        });
    });

    const stateFilterToggle = document.getElementById("stateFilterToggle");
    const popularStatesToggle = document.getElementById("popularStatesToggle");

    const stateFilterFolder = document.getElementById("stateFilterFolder");
    const popularStatesFolder = document.getElementById("popularStatesFolder");

    stateFilterToggle.addEventListener("change", () => {
        filterSettings.useState = stateFilterToggle.checked;
        if (filterSettings.useState) {
            stateFilterFolder.classList.add("open");
        } else {
            stateFilterFolder.classList.remove("open");
        }
    });

    popularStatesToggle.addEventListener("change", () => {
        filterSettings.usePopularStates = popularStatesToggle.checked;
        if (filterSettings.usePopularStates) {
            popularStatesFolder.classList.add("open");
        } else {
            popularStatesFolder.classList.remove("open");
        }
    });

    // Popular states checkboxes
    const showStartingState = document.getElementById("showStartingState");
    const showEndingState = document.getElementById("showEndingState");
    const showMiddleStates = document.getElementById("showMiddleStates");

    showStartingState.addEventListener("change", () => {
        filterSettings.showStartingState = showStartingState.checked;
    });

    showEndingState.addEventListener("change", () => {
        filterSettings.showEndingState = showEndingState.checked;
    });

    showMiddleStates.addEventListener("change", () => {
        filterSettings.showMiddleStates = showMiddleStates.checked;
    });



    function getFilterHanoiString() {
        const towers = document.querySelectorAll('#filter-hanoi-board .tower');
        let result = '';
        towers.forEach(tower => {
            const towerIndex = parseInt(tower.dataset.towerIndex) || 0;
            result += towerStates[towerIndex];
        });
        return result;
    }

    function formatFilterHanoi() {
        const towers = document.querySelectorAll('#filter-hanoi-board .tower');
        towers.forEach((tower, index) => {
            const towerIndex = parseInt(tower.dataset.towerIndex) || 0;
            const disksContainer = tower.querySelector('.disks-container');
            disksContainer.innerHTML = '';
            
            if (towerStates[towerIndex] !== '') {
                const disks = towerStates[towerIndex].split(',');
                disks.forEach(diskSize => {
                    const disk = document.createElement('div');
                    disk.className = `disk disk-${diskSize}`;
                    disk.textContent = diskSize;
                    disksContainer.appendChild(disk);
                });
            }
        });
    }

    function updateFilterSettingsFromHanoi() {
        const towers = document.querySelectorAll('#filter-hanoi-board .tower');
        towers.forEach((tower, index) => {
            const towerIndex = parseInt(tower.dataset.towerIndex) || 0;
            filterSettings[`tower${index}`] = towerStates[towerIndex];
        });
    }

    const towerStates = [
        '',        // empty tower (any disks allowed)
        '1', '2', '3', '4', '5', '6', '7', // single disks
        '1,2', '1,3', '1,4', '1,5', '1,6', '1,7', // pairs starting with 1
        '2,3', '2,4', '2,5', '2,6', '2,7', // pairs starting with 2
        '3,4', '3,5', '3,6', '3,7', // pairs starting with 3
        '4,5', '4,6', '4,7', // pairs starting with 4
        '5,6', '5,7', // pairs starting with 5
        '6,7', // pair starting with 6
        '1,2,3', '1,2,4', '1,2,5', '1,2,6', '1,2,7', // triples starting with 1,2
        '1,3,4', '1,3,5', '1,3,6', '1,3,7', // triples starting with 1,3
        '1,4,5', '1,4,6', '1,4,7', // triples starting with 1,4
        '1,5,6', '1,5,7', // triples starting with 1,5
        '1,6,7', // triple starting with 1,6
        '2,3,4', '2,3,5', '2,3,6', '2,3,7', // triples starting with 2,3
        '2,4,5', '2,4,6', '2,4,7', // triples starting with 2,4
        '2,5,6', '2,5,7', // triples starting with 2,5
        '2,6,7', // triple starting with 2,6
        '3,4,5', '3,4,6', '3,4,7', // triples starting with 3,4
        '3,5,6', '3,5,7', // triples starting with 3,5
        '3,6,7', // triple starting with 3,6
        '4,5,6', '4,5,7', // triples starting with 4,5
        '4,6,7', // triple starting with 4,6
        '5,6,7', // triple starting with 5,6
        '1,2,3,4', '1,2,3,5', '1,2,3,6', '1,2,3,7', // quads starting with 1,2,3
        '1,2,4,5', '1,2,4,6', '1,2,4,7', // quads starting with 1,2,4
        '1,2,5,6', '1,2,5,7', // quads starting with 1,2,5
        '1,2,6,7', // quad starting with 1,2,6
        '1,3,4,5', '1,3,4,6', '1,3,4,7', // quads starting with 1,3,4
        '1,3,5,6', '1,3,5,7', // quads starting with 1,3,5
        '1,3,6,7', // quad starting with 1,3,6
        '1,4,5,6', '1,4,5,7', // quads starting with 1,4,5
        '1,4,6,7', // quad starting with 1,4,6
        '1,5,6,7', // quad starting with 1,5,6
        '2,3,4,5', '2,3,4,6', '2,3,4,7', // quads starting with 2,3,4
        '2,3,5,6', '2,3,5,7', // quads starting with 2,3,5
        '2,3,6,7', // quad starting with 2,3,6
        '2,4,5,6', '2,4,5,7', // quads starting with 2,4,5
        '2,4,6,7', // quad starting with 2,4,6
        '2,5,6,7', // quad starting with 2,5,6
        '3,4,5,6', '3,4,5,7', // quads starting with 3,4,5
        '3,4,6,7', // quad starting with 3,4,6
        '3,5,6,7', // quad starting with 3,5,6
        '4,5,6,7', // quad starting with 4,5,6
        '1,2,3,4,5', '1,2,3,4,6', '1,2,3,4,7', // 5-disk combinations
        '1,2,3,5,6', '1,2,3,5,7', // more 5-disk combinations
        '1,2,3,6,7', // 5-disk combination
        '1,2,4,5,6', '1,2,4,5,7', // more 5-disk combinations
        '1,2,4,6,7', // 5-disk combination
        '1,2,5,6,7', // 5-disk combination
        '1,3,4,5,6', '1,3,4,5,7', // more 5-disk combinations
        '1,3,4,6,7', // 5-disk combination
        '1,3,5,6,7', // 5-disk combination
        '1,4,5,6,7', // 5-disk combination
        '2,3,4,5,6', '2,3,4,5,7', // more 5-disk combinations
        '2,3,4,6,7', // 5-disk combination
        '2,3,5,6,7', // 5-disk combination
        '2,4,5,6,7', // 5-disk combination
        '3,4,5,6,7', // 5-disk combination
        '1,2,3,4,5,6', '1,2,3,4,5,7', // 6-disk combinations
        '1,2,3,4,6,7', // 6-disk combination
        '1,2,3,5,6,7', // 6-disk combination
        '1,2,4,5,6,7', // 6-disk combination
        '1,3,4,5,6,7', // 6-disk combination
        '2,3,4,5,6,7', // 6-disk combination
        '1,2,3,4,5,6,7', // all disks
    ];

    const filterTowers = document.querySelectorAll('#filter-hanoi-board .tower');
    filterTowers.forEach((tower, index) => {
        tower.dataset.towerIndex = 0;
        tower.addEventListener('click', () => {
            let currentIndex = parseInt(tower.dataset.towerIndex);
            let nextIndex = (currentIndex + 1) % towerStates.length;
            tower.dataset.towerIndex = nextIndex;

            formatFilterHanoi();
            updateFilterSettingsFromHanoi();
        });
    });

    formatFilterHanoi();

    function updateTileFontSizes() {
        document.querySelectorAll('#board .tile').forEach(tile => {
            const height = tile.getBoundingClientRect().height;
            tile.style.fontSize = `${height * 0.8}px`;
        });

        document.querySelectorAll('#filter-board .tile').forEach(tile => {
            const div = tile.querySelector('div');
            const ro = new ResizeObserver(entries => {
                const height = tile.getBoundingClientRect().height;
                div.style.fontSize = `${height * 0.8}px`;
            });
            ro.observe(tile);
        });
    }

    window.addEventListener('resize', updateTileFontSizes);
    
    updateTileFontSizes();

    const helpPanel = document.getElementById('helpPanel');
    const helpToggle = document.getElementById('helpToggle');

    helpToggle.addEventListener('click', () => {
        helpPanel.classList.toggle('expanded');
        helpToggle.textContent = helpPanel.classList.contains('expanded') ? 'x' : '?';
    });


    const ApplyFiltersButton = document.getElementById("applyFiltersButton");
    ApplyFiltersButton.addEventListener('click', () => applyCallback(filterSettings));

    // Reset functionality (keyboard only)

    // Keyboard shortcut for reset (Ctrl+R or Shift+R)
    document.addEventListener('keydown', (event) => {
        if ((event.key.toLowerCase() === 'r' && event.ctrlKey) || 
            (event.key.toLowerCase() === 'r' && event.shiftKey)) {
            // Only reset if not typing in an input field
            if (!['INPUT', 'TEXTAREA'].includes(event.target.tagName)) {
                resetFilters();
                event.preventDefault();
                event.stopPropagation();
            }
        }
    });

    function resetFilters() {
        // Reset filter settings to defaults
        filterSettings.useState = false;
        filterSettings.usePopularStates = false;
        filterSettings.showStartingState = false;
        filterSettings.showEndingState = false;
        filterSettings.showMiddleStates = false;
        filterSettings.tower0 = '';
        filterSettings.tower1 = '';
        filterSettings.tower2 = '';

        // Reset UI elements
        stateFilterToggle.checked = false;
        popularStatesToggle.checked = false;
        stateFilterFolder.classList.remove("open");
        popularStatesFolder.classList.remove("open");
        showStartingState.checked = false;
        showEndingState.checked = false;
        showMiddleStates.checked = false;

        // Reset filter towers to show all disks on tower 0
        const filterTowers = document.querySelectorAll('#filter-hanoi-board .tower');
        filterTowers.forEach((tower, index) => {
            tower.dataset.towerIndex = 0;
            updateFilterTowerDisplay(tower, index);
        });

        // Apply the reset filters immediately
        applyCallback(filterSettings);
    }

    function updateFilterTowerDisplay(tower, index) {
        const disksContainer = tower.querySelector('.disks-container');
        disksContainer.innerHTML = '';
        
        if (index === 0) {
            // Show all 7 disks on tower 0
            for (let i = 7; i >= 1; i--) {
                const disk = document.createElement('div');
                disk.className = `disk disk-${i}`;
                disk.textContent = i;
                disksContainer.appendChild(disk);
            }
        }
        // Other towers remain empty
    }

}