from collections import deque

# ==========================================
# Search and Rescue Graph
# ==========================================

graph = {
    'A': ['B', 'C', 'D'],
    'B': ['A', 'E', 'F'],
    'C': ['A', 'F', 'G'],
    'D': ['A', 'G', 'H'],
    'E': ['B', 'I'],
    'F': ['B', 'C', 'I'],
    'G': ['C', 'D', 'J'],
    'H': ['D', 'J'],
    'I': ['E', 'F', 'J'],
    'J': ['G', 'H', 'I']
}


# ==========================================
# BFS Algorithm
# ==========================================

def bfs(graph, start, goal):

    queue = deque([start])

    visited = {start}

    parent = {
        start: None
    }

    visit_order = []

    while queue:

        current = queue.popleft()

        visit_order.append(current)

        # Check whether goal is found
        if current == goal:
            break

        # Visit neighbours in alphabetical order
        for neighbour in sorted(graph[current]):

            if neighbour not in visited:

                visited.add(neighbour)

                parent[neighbour] = current

                queue.append(neighbour)

    # Create final path
    path = []

    current = goal

    while current is not None:

        path.append(current)

        current = parent[current]

    path.reverse()

    return visit_order, path


# ==========================================
# DFS Algorithm
# ==========================================

def dfs(graph, start, goal):

    stack = [start]

    visited = {start}

    parent = {
        start: None
    }

    visit_order = []

    while stack:

        current = stack.pop()

        visit_order.append(current)

        # Check whether goal is found
        if current == goal:
            break

        # Reverse alphabetical order
        # so the alphabetically first node
        # is processed first.
        for neighbour in sorted(
            graph[current],
            reverse=True
        ):

            if neighbour not in visited:

                visited.add(neighbour)

                parent[neighbour] = current

                stack.append(neighbour)

    # Create final path
    path = []

    current = goal

    while current is not None:

        path.append(current)

        current = parent[current]

    path.reverse()

    return visit_order, path


# ==========================================
# Main Program
# ==========================================

start = 'A'
goal = 'J'


# Run BFS
bfs_order, bfs_path = bfs(
    graph,
    start,
    goal
)


# Run DFS
dfs_order, dfs_path = dfs(
    graph,
    start,
    goal
)


# ==========================================
# Display BFS Results
# ==========================================

print("================================")
print("        BREADTH-FIRST SEARCH")
print("================================")

print(
    "Visited Order:",
    " -> ".join(bfs_order)
)

print(
    "Final Path:",
    " -> ".join(bfs_path)
)

print(
    "Number of Road Connections:",
    len(bfs_path) - 1
)


# ==========================================
# Display DFS Results
# ==========================================

print()
print("================================")
print("         DEPTH-FIRST SEARCH")
print("================================")

print(
    "Visited Order:",
    " -> ".join(dfs_order)
)

print(
    "Final Path:",
    " -> ".join(dfs_path)
)

print(
    "Number of Road Connections:",
    len(dfs_path) - 1
)