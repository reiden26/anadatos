export interface ClusterResult {
    clusters: number[]; // Cluster ID per data point
    centroids: number[][]; // Centroids coordinates
    k: number;
}

// Simple K-Means implementation
// Features is array of arrays: [[x1, y1], [x2, y2], ...]
export const kMeans = (features: number[][], k: number, maxIterations: number = 50): ClusterResult => {
    if (features.length < k) {
        throw new Error("Insufficient data points for K clusters");
    }

    const dims = features[0].length;
    let centroids = initializeCentroids(features, k);
    let clusters = new Array(features.length).fill(-1);
    let iterations = 0;

    while (iterations < maxIterations) {
        let changed = false;

        // Assign points to nearest centroid
        for (let i = 0; i < features.length; i++) {
            const point = features[i];
            let minDist = Infinity;
            let clusterId = -1;

            for (let c = 0; c < k; c++) {
                const dist = euclideanDistance(point, centroids[c]);
                if (dist < minDist) {
                    minDist = dist;
                    clusterId = c;
                }
            }

            if (clusters[i] !== clusterId) {
                clusters[i] = clusterId;
                changed = true;
            }
        }

        if (!changed) break;

        // Update centroids
        const sums = Array(k).fill(0).map(() => Array(dims).fill(0));
        const counts = Array(k).fill(0);

        for (let i = 0; i < features.length; i++) {
            const clusterId = clusters[i];
            for (let d = 0; d < dims; d++) {
                sums[clusterId][d] += features[i][d];
            }
            counts[clusterId]++;
        }

        for (let c = 0; c < k; c++) {
            if (counts[c] === 0) {
                // Re-init empty centroid? Or leave it.
                // For simplicity, leave it (it might die out, standard k-means issue)
                continue;
            }
            for (let d = 0; d < dims; d++) {
                centroids[c][d] = sums[c][d] / counts[c];
            }
        }

        iterations++;
    }

    return {
        clusters,
        centroids,
        k
    };
};

const euclideanDistance = (a: number[], b: number[]): number => {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        sum += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(sum);
};

// K-Means++ initialization logic is overkill, using random for now
// Better: Random points from dataset
const initializeCentroids = (features: number[][], k: number): number[][] => {
    const centroids: number[][] = [];
    const usedIndices = new Set<number>();

    while (centroids.length < k) {
        const idx = Math.floor(Math.random() * features.length);
        if (!usedIndices.has(idx)) {
            usedIndices.add(idx);
            centroids.push([...features[idx]]);
        }
    }
    return centroids;
};
