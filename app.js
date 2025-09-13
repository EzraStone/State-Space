import * as THREE from 'three';
import * as States from './States.js';
import { Graph } from './Graph.js';
import { PhysicsEngine } from './Physics.js';
import { Renderer } from './Renderer.js';
import * as Analysis from './Analysis.js';
import * as GUI from './GUI.js';

const state = {
    renderedCount: 6000,
    isolateSelected: false,
    inspectMode: false,
    paused: false,
    selectedPointIndex: -1,
    selectedPoints: [],
    coloringMode: 0, // 0 - color by depth, 1 - color by probabilistic outcome, 2 - color by perfect-play outcome (minimax)
    mouse: new THREE.Vector2(),
};

// These will be initialized in the try block below
let vertices, graph, physics, renderer;

// Welcome modal functionality
function showWelcomeModal() {
    const modal = document.getElementById('welcomeModal');
    const closeBtn = document.getElementById('closeWelcome');
    const startBtn = document.getElementById('startExploring');
    
    // Show modal and prevent body scrolling
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    
    // Close modal handlers
    closeBtn.addEventListener('click', hideWelcomeModal);
    startBtn.addEventListener('click', hideWelcomeModal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideWelcomeModal();
        }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            hideWelcomeModal();
        }
    });
}

function hideWelcomeModal() {
    const modal = document.getElementById('welcomeModal');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
}

// Space bar suggestion functionality
let hasClickedNode = false;

function showSpaceBarSuggestion() {
    if (hasClickedNode) return; // Only show once
    
    const suggestion = document.getElementById('spaceBarSuggestion');
    const dismissBtn = document.getElementById('dismissSuggestion');
    
    // Show suggestion
    suggestion.style.display = 'block';
    hasClickedNode = true;
    
    // Dismiss button handler
    dismissBtn.addEventListener('click', () => {
        suggestion.style.display = 'none';
    });
    
    // Auto-dismiss after 8 seconds
    setTimeout(() => {
        if (suggestion.style.display === 'block') {
            suggestion.style.display = 'none';
        }
    }, 8000);
}

// Initialize GUI after graph is ready
function initializeGUI() {
    if (graph) {
        GUI.initFilterGUI((filters) => {
            let filteredPoints = graph.vertices;

            if (filters.useState) {
                const pattern = `${filters.tower0}|${filters.tower1}|${filters.tower2}`;
                
                filteredPoints = filteredPoints.filter(n =>
                    graph.matchHanoiState(pattern, n.id)
                );
            }

            if (filters.usePopularStates) {
                const popularStates = [];
                
                if (filters.showStartingState) {
                    // Starting state: all disks on tower 0
                    const startingState = graph.vertices.find(n => n.id === "7,6,5,4,3,2,1||");
                    if (startingState) popularStates.push(startingState);
                }
                
                if (filters.showEndingState) {
                    // Ending state: all disks on tower 2
                    const endingStates = graph.vertices.filter(n => States.isGoalState(States.stringToState(n.id)));
                    popularStates.push(...endingStates);
                }
                
                if (filters.showMiddleStates) {
                    // Middle states: states with roughly half the disks moved
                    const middleStates = graph.vertices.filter(n => {
                        const state = States.stringToState(n.id);
                        const totalDisks = state[0].length + state[1].length + state[2].length;
                        const disksOnRight = state[2].length;
                        // Consider states where 3-4 disks are on the right tower (out of 7)
                        return totalDisks === 7 && disksOnRight >= 3 && disksOnRight <= 4;
                    });
                    popularStates.push(...middleStates);
                }
                
                if (popularStates.length > 0) {
                    filteredPoints = popularStates;
                }
            }

            state.selectedPoints = filteredPoints;
            state.selectedPointIndex = -1;
        });
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') state.isolateSelected = !state.isolateSelected;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
        state.selectedPointIndex = -1;
        state.selectedPoints = [];
    }
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyI') state.inspectMode = !state.inspectMode;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP') state.paused = !state.paused;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit1') state.coloringMode = 0;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit2') state.coloringMode = 1;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit3') state.coloringMode = 2;
});

window.addEventListener('click', onClick);

function onClick(event) {
    if (GUI.mouseOverUI) return;

    const rect = renderer.renderer.domElement.getBoundingClientRect();

    state.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    state.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    renderer.raycaster.setFromCamera(state.mouse, renderer.camera);
    const intersects = renderer.points ? renderer.raycaster.intersectObject(renderer.points) : [];

    if (intersects.length > 0) {
        const vertexIndex = intersects[0].index;
        state.selectedPointIndex = vertexIndex;

        if (!state.inspectMode) {
            state.selectedPoints = graph.getAncestors(graph.vertices[vertexIndex]);
        }

        formatHanoiBoard(graph.getVisibleVertices(state)[vertexIndex].id);
        
        // Show space bar suggestion after first node click
        showSpaceBarSuggestion();
    }
}

function formatHanoiBoard(stateStr) {
    console.log("Formatting Hanoi board with state:", stateStr);
    const towers = document.querySelectorAll('#hanoi-board .tower');
    console.log("Found towers:", towers.length);
    const state = stateStr.split('|');
    console.log("State array:", state);
    
    towers.forEach((tower, index) => {
        const disksContainer = tower.querySelector('.disks-container');
        console.log(`Tower ${index} disks container:`, disksContainer);
        disksContainer.innerHTML = '';
        
        if (state[index] && state[index] !== '') {
            const disks = state[index].split(',');
            console.log(`Tower ${index} disks:`, disks);
            disks.forEach(diskSize => {
                const disk = document.createElement('div');
                disk.className = `disk disk-${diskSize}`;
                disk.textContent = diskSize;
                disksContainer.appendChild(disk);
                console.log(`Added disk ${diskSize} to tower ${index}`);
            });
        }
    });
    console.log("Hanoi board formatting complete");
}

function animate() {
    if (!state.paused) {
        physics.step(state);
    }
    const visibleVertices = graph.getVisibleVertices(state);
    const neighborPairs = graph.getNeighborPairs(visibleVertices);

    const nodeCounter = document.getElementById('nodeCounter');
    const edgeCounter = document.getElementById('edgeCounter');
    const inspectModeFlag = document.getElementById('inspectModeFlag');
    const isolateModeFlag = document.getElementById('isolateModeFlag');
    const colorModeLabel = document.getElementById('colorModeLabel');
    nodeCounter.textContent = `States (Nodes) selected: ${state.selectedPoints.length}`;
    edgeCounter.textContent = `Moves (Edges) selected: ${graph.getNeighborPairs(state.selectedPoints).length}`;
    inspectModeFlag.textContent = `Inspect mode: ${state.inspectMode ? 'on' : 'off'}`;
    isolateModeFlag.textContent = `Isolate mode: ${state.isolateSelected ? 'on' : 'off'}`;
    colorModeLabel.textContent = `Color mode: ${state.coloringMode === 0 ? 'depth' : state.coloringMode === 1 ? 'probabilistic outcome' : 'perfect-play outcome (minimax)'}`;

    renderer.update(visibleVertices, neighborPairs);
    renderer.render();
}

// Initialize Hanoi towers display
function initializeHanoiDisplay() {
    console.log("Initializing Hanoi display...");
    // Set initial state: all disks on tower 0
    const initialState = "7,6,5,4,3,2,1||";
    formatHanoiBoard(initialState);
    console.log("Hanoi display initialized");
}

// Start animation loop immediately
console.log("Starting Hanoi application...");
try {
    initializeHanoiDisplay();
    console.log("Hanoi display initialized successfully");
    
    console.log("Initializing graph...");
    vertices = States.GetStates();
    console.log(`Graph initialized with ${vertices.length} vertices`);
    
    graph = new Graph(vertices);
    physics = new PhysicsEngine(graph, { damping: 0.9 });
    renderer = new Renderer(graph, state);
    
    console.log("Initializing GUI...");
    initializeGUI();
    
    console.log("Starting animation loop...");
    renderer.renderer.setAnimationLoop(animate);
    
    // Show welcome modal on first load
    showWelcomeModal();
    
    console.log("Application started successfully!");
} catch (error) {
    console.error("Error starting application:", error);
}