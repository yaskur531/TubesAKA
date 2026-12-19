def iterative(text, pattern):
    n, m = len(text), len(pattern)
    positions = []
    comparisons = 0
    if not m or m > n:
        return 0, [], 0
    for i in range(n - m + 1):
        j = 0
        while j < m:
            comparisons += 1
            if text[i + j] != pattern[j]:
                break
            j += 1
        if j == m:
            positions.append(i)
    return len(positions), positions, comparisons


def recursive(text, pattern):
    n, m = len(text), len(pattern)
    if not m or m > n:
        return 0, [], 0
    positions = []
    comparisons = 0

    def search(left, right):
        nonlocal comparisons
        if left == right:
            j = 0
            while j < m:
                comparisons += 1
                if text[left + j] != pattern[j]:
                    return 0
                j += 1
            positions.append(left)
            return 1
        mid = (left + right) // 2
        return search(left, mid) + search(mid + 1, right)

    count = search(0, n - m)
    return count, positions, comparisons

