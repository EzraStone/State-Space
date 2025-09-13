import * as THREE from 'three' 
import * as Vertex from './Vertex.js'

const Node = Vertex.Node

// Towers of Hanoi configuration
export const NUM_DISKS = 7; // 7 disks for a large but manageable state space
export const NUM_TOWERS = 3;

// State representation: array of 3 stacks, each stack is an array of disk sizes
// Example: [[3,2,1], [], []] represents all disks on tower 0
// Example: [[], [], [3,2,1]] represents all disks on tower 2

function getAvailableMoves(state) {
    const moves = [];
    
    for (let fromTower = 0; fromTower < NUM_TOWERS; fromTower++) {
        for (let toTower = 0; toTower < NUM_TOWERS; toTower++) {
            if (fromTower === toTower) continue;
            
            // Check if we can move from fromTower to toTower
            if (canMoveDisk(state, fromTower, toTower)) {
                moves.push({from: fromTower, to: toTower});
            }
        }
    }
    
    return moves;
}

function canMoveDisk(state, fromTower, toTower) {
    const fromStack = state[fromTower];
    const toStack = state[toTower];
    
    // Can't move from empty tower
    if (fromStack.length === 0) return false;
    
    // Can move to empty tower
    if (toStack.length === 0) return true;
    
    // Can only move smaller disk onto larger disk
    const topFromDisk = fromStack[fromStack.length - 1];
    const topToDisk = toStack[toStack.length - 1];
    
    return topFromDisk < topToDisk;
}

function makeMove(state, move) {
    const newState = state.map(stack => [...stack]); // Deep copy
    
    const disk = newState[move.from].pop();
    newState[move.to].push(disk);
    
    return newState;
}

export function isGoalState(state) {
    // Goal is all disks on the last tower (tower 2)
    return state[2].length === NUM_DISKS && 
           state[0].length === 0 && 
           state[1].length === 0;
}

export function getSymmetries(state) {
    // For Hanoi, we can rotate the towers (tower 0->1->2->0)
    const symmetries = [];
    
    // Original state
    symmetries.push(stateToString(state));
    
    // Rotate once: 0->1, 1->2, 2->0
    const rotated1 = [state[2], state[0], state[1]];
    symmetries.push(stateToString(rotated1));
    
    // Rotate twice: 0->2, 1->0, 2->1
    const rotated2 = [state[1], state[2], state[0]];
    symmetries.push(stateToString(rotated2));
    
    return symmetries;
}

function stateToString(state) {
    // Convert state to string representation for hashing
    // Format: "tower0|tower1|tower2" where each tower is comma-separated disk sizes
    return state.map(tower => tower.join(',')).join('|');
}

export function stringToState(str) {
    // Convert string back to state
    return str.split('|').map(towerStr => 
        towerStr === '' ? [] : towerStr.split(',').map(Number)
    );
}

function canonicalState(state) {
    // Get canonical representation (lexicographically smallest symmetry)
    const symmetries = getSymmetries(state);
    return symmetries.sort()[0];
}

function buildGraphHanoi(state = [[7,6,5,4,3,2,1], [], []], depth = 0, visited = new Map(), prevNodeCoords = null) {
    const canonState = canonicalState(state);
    
    if (visited.has(canonState)) return visited.get(canonState);
    
    if (prevNodeCoords == null) prevNodeCoords = new THREE.Vector3(0, 0, 0);
    
    const newCoords = prevNodeCoords.clone().add(new THREE.Vector3(
        Math.random() * 2,
        Math.random() * 2,
        Math.random() * 2
    ));
    
    const node = new Node(newCoords, canonState, depth);
    visited.set(canonState, node);
    
    // Stop only if we reach goal state (no depth limit for full exploration)
    if (isGoalState(stringToState(canonState))) return node;
    
    const moves = getAvailableMoves(stringToState(canonState));
    for (const move of moves) {
        const nextState = makeMove(stringToState(canonState), move);
        const neighborNode = buildGraphHanoi(nextState, depth + 1, visited, newCoords);
        node.neighbors.push(neighborNode);
        Vertex.setNeighbors(node, neighborNode);
    }
    
    return node;
}

function flattenGraph(root) {
    const visited = new Map();
    
    function dfs(node) {
        if (visited.has(node.id)) return;
        visited.set(node.id, node);
        for (const neighbor of node.neighbors) dfs(neighbor);
    }
    
    dfs(root);
    return Array.from(visited.values());
}

// Calculate optimal depth (minimum moves to goal) for each node
function calculateOptimalDepths(nodes) {
    // Find all goal states
    const goalStates = nodes.filter(node => isGoalState(stringToState(node.id)));
    
    if (goalStates.length === 0) {
        console.warn("No goal states found, using original depth calculation");
        return; // Keep original depths
    }
    
    // Initialize depths: goal states have depth 0, others have infinity
    const depths = new Map();
    nodes.forEach(node => {
        depths.set(node.id, isGoalState(stringToState(node.id)) ? 0 : Infinity);
    });
    
    // Use BFS to find shortest path to goal from each state
    const queue = [...goalStates];
    const visited = new Set();
    
    while (queue.length > 0) {
        const current = queue.shift();
        if (visited.has(current.id)) continue;
        visited.add(current.id);
        
        // Check all neighbors (both parents and children)
        current.neighbors.forEach(neighbor => {
            const newDepth = depths.get(current.id) + 1;
            if (newDepth < depths.get(neighbor.id)) {
                depths.set(neighbor.id, newDepth);
                queue.push(neighbor);
            }
        });
    }
    
    // Update node depths, but keep original depth if calculation failed
    nodes.forEach(node => {
        const calculatedDepth = depths.get(node.id);
        if (calculatedDepth !== Infinity) {
            node.depth = calculatedDepth;
        }
        // If depth is still Infinity, keep the original depth
    });
}

export function GetStates(depth = 0) {
    console.log("Generating Hanoi states...");
    console.log(`Starting with ${NUM_DISKS} disks`);
    try {
        const initialState = [[7,6,5,4,3,2,1], [], []]; // Start with all disks on tower 0
        console.log("Initial state:", initialState);
        const allStates = buildGraphHanoi(initialState, depth);
        const allNodes = flattenGraph(allStates);
        
        console.log("Skipping depth calculation for now...");
        // calculateOptimalDepths(allNodes);
        
        // Log depth statistics
        const depths = allNodes.map(n => n.depth).filter(d => d !== Infinity);
        const maxDepth = Math.max(...depths);
        const minDepth = Math.min(...depths);
        console.log(`Depth range: ${minDepth} to ${maxDepth}`);
        console.log(`Expected optimal depth: ${Math.pow(2, NUM_DISKS) - 1}`);
        
        // Find and log initial and goal states
        const initialNode = allNodes.find(n => n.id === "7,6,5,4,3,2,1||");
        const goalStates = allNodes.filter(n => isGoalState(stringToState(n.id)));
        if (initialNode) console.log(`Initial state depth: ${initialNode.depth}`);
        if (goalStates.length > 0) console.log(`Goal state depth: ${goalStates[0].depth}`);
        
        console.log(`Generated ${allNodes.length} Hanoi states`);
        console.log(`Expected maximum: ${Math.pow(3, NUM_DISKS)} states`);
        return allNodes;
    } catch (error) {
        console.error("Error generating Hanoi states:", error);
        // Return a simple fallback
        return [];
    }
}

// Helper functions for UI
export function formatStateForDisplay(stateStr) {
    const state = stringToState(stateStr);
    return state;
}

export function getStateDescription(stateStr) {
    const state = stringToState(stateStr);
    const descriptions = [];
    
    state.forEach((tower, index) => {
        if (tower.length > 0) {
            descriptions.push(`Tower ${index}: ${tower.join(', ')}`);
        } else {
            descriptions.push(`Tower ${index}: empty`);
        }
    });
    
    return descriptions.join(' | ');
}