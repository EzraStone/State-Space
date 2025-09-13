import * as Vertex from './Vertex.js';
import * as States from './States.js';

export function getProbabilisticEvaluation(graph, node) {
    // For Hanoi, evaluate based on progress toward goal
    if (States.isGoalState(States.stringToState(node.id))) {
        return 1; // Goal state is best
    }

    let outcomes = graph.getLeafDescendants(node);
    
    if (outcomes.length === 0) {
        // If no descendants, check if this is a goal state
        return States.isGoalState(States.stringToState(node.id)) ? 1 : -1;
    }

    let goalStates = 0;
    let totalOutcomes = outcomes.length;

    outcomes.forEach(outcomeNode => {
        if (States.isGoalState(States.stringToState(outcomeNode.id))) {
            goalStates++;
        }
    });

    // Return probability of reaching goal state
    return goalStates / totalOutcomes;
}   

export function getMinimaxEvaluation(node) {
    // For Hanoi, minimax evaluates optimal path to goal
    if (States.isGoalState(States.stringToState(node.id))) {
        return 1; // Goal state
    }

    const children = Vertex.getChildren(node);
    
    if (children.length === 0) {
        // Leaf node that's not goal state
        return -1;
    }

    // For Hanoi, we want to maximize progress toward goal
    // This is a single-player game, so we always maximize
    return Math.max(...children.map(c => 
        c.evaluation[1] == null ? getMinimaxEvaluation(c) : c.evaluation[1]
    ));
}

// Helper function to calculate distance to goal
export function getDistanceToGoal(stateStr) {
    const state = States.stringToState(stateStr);
    
    // Count disks that are already on the goal tower (tower 2)
    const goalTowerDisks = state[2].length;
    
    // Return normalized progress (0 to 1)
    return goalTowerDisks / States.NUM_DISKS;
}