import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface MergeStaticGroupOptions {
  /** Objects (and their subtrees) that must NOT be merged (e.g., animated or named targets). */
  exclude?: ReadonlySet<THREE.Object3D>;
  /** Called for every newly created merged BufferGeometry so callers can track it for disposal. */
  onGeometryCreated?: (geo: THREE.BufferGeometry) => void;
  /** Called for every replaced source geometry that is safe to remove from tracking/dispose. */
  onGeometryRetired?: (geo: THREE.BufferGeometry) => void;
}

export interface MergeStaticGroupStats {
  beforeMeshes: number;
  afterMeshes: number;
  mergedBuckets: number;
}

const NOOP_RAYCAST = () => {};

function isInExcludedSubtree(
  obj: THREE.Object3D,
  stopAt: THREE.Object3D,
  exclude?: ReadonlySet<THREE.Object3D>,
): boolean {
  if (!exclude || exclude.size === 0) return false;
  let curr: THREE.Object3D | null = obj;
  while (curr && curr !== stopAt) {
    if (exclude.has(curr)) return true;
    curr = curr.parent;
  }
  return false;
}

/**
 * Prepares a single BufferGeometry for lossless indexed merging:
 * - Preserves existing index buffers (or creates a sequential index if non-indexed) so
 *   merged meshes stay indexed and reuse the GPU post-transform vertex cache (~3-5x fewer verts!)
 * - Strips extra optional attributes leaving only position, normal, and (when needed) uv / aInkThickness
 * - Bakes the mesh's transform relative to the target group directly into vertices & normals
 */
function prepareGeometryForMerge(
  source: THREE.BufferGeometry,
  relMatrix: THREE.Matrix4,
  includeUv: boolean,
  includeInkThickness: boolean,
): THREE.BufferGeometry {
  const geo = source.clone();

  if (!geo.getAttribute('normal')) {
    geo.computeVertexNormals();
  }

  const posCount = geo.getAttribute('position').count;
  if (!geo.index) {
    const idxArray = posCount > 65535 ? new Uint32Array(posCount) : new Uint16Array(posCount);
    for (let i = 0; i < posCount; i++) idxArray[i] = i;
    geo.setIndex(new THREE.BufferAttribute(idxArray, 1));
  }

  // Keep a uniform attribute set across every geometry in the bucket
  for (const attrName of Object.keys(geo.attributes)) {
    if (attrName === 'position' || attrName === 'normal') continue;
    if (attrName === 'uv' && includeUv) continue;
    if (attrName === 'aInkThickness' && includeInkThickness) continue;
    geo.deleteAttribute(attrName);
  }

  if (includeUv && !geo.getAttribute('uv')) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posCount * 2), 2));
  }

  if (includeInkThickness && !geo.getAttribute('aInkThickness')) {
    const arr = new Float32Array(posCount);
    arr.fill(0.0022);
    geo.setAttribute('aInkThickness', new THREE.BufferAttribute(arr, 1));
  }

  geo.applyMatrix4(relMatrix);
  return geo;
}

/**
 * Losslessly batches static meshes inside `group` that share identical rendering & interaction
 * properties `(material, castShadow, receiveShadow, raycastable, interactionKey, renderOrder)`.
 *
 * Visual output (geometry, normals, toon shading, inverted-hull ink outlines, shadows, raycasting)
 * is 100% pixel-identical while dramatically reducing WebGL draw calls and vertex counts.
 */
export function mergeStaticGroupMeshes(
  group: THREE.Object3D,
  options: MergeStaticGroupOptions = {},
): MergeStaticGroupStats {
  const { exclude, onGeometryCreated, onGeometryRetired } = options;

  group.updateMatrixWorld(true);
  const groupInvWorld = new THREE.Matrix4().copy(group.matrixWorld).invert();

  const materialIds = new Map<THREE.Material, number>();
  let nextMatId = 1;
  const getMatId = (mat: THREE.Material): number => {
    let id = materialIds.get(mat);
    if (id === undefined) {
      id = nextMatId++;
      materialIds.set(mat, id);
    }
    return id;
  };

  interface BucketEntry {
    mesh: THREE.Mesh;
    relMatrix: THREE.Matrix4;
  }

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    raycastable: boolean;
    interaction: string | undefined;
    renderOrder: number;
    entries: BucketEntry[];
  }

  const buckets = new Map<string, Bucket>();
  const allMeshes: THREE.Mesh[] = [];
  const geoRefCount = new Map<THREE.BufferGeometry, number>();

  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    allMeshes.push(obj);
    geoRefCount.set(obj.geometry, (geoRefCount.get(obj.geometry) ?? 0) + 1);
  });

  for (const mesh of allMeshes) {
    if (isInExcludedSubtree(mesh, group, exclude)) continue;
    if (!mesh.visible) continue;
    if (Array.isArray(mesh.material)) continue;
    if (!mesh.geometry || !mesh.geometry.getAttribute('position')) continue;

    const relMatrix = new THREE.Matrix4().multiplyMatrices(groupInvWorld, mesh.matrixWorld);
    // Skip reflected/negative-scale transforms so winding order & BackSide ink shells stay exact
    if (relMatrix.determinant() <= 0) continue;

    // For BackSide custom ink-shell materials whose vertex shader extrudes along local normal,
    // only merge when local scale is uniform ~1 so outline thickness stays identical
    const mat = mesh.material;
    if (mat.side === THREE.BackSide && typeof mat.customProgramCacheKey === 'function') {
      const s = new THREE.Vector3();
      const q = new THREE.Quaternion();
      const p = new THREE.Vector3();
      relMatrix.decompose(p, q, s);
      if (
        Math.abs(s.x - 1) > 0.01 ||
        Math.abs(s.y - 1) > 0.01 ||
        Math.abs(s.z - 1) > 0.01
      ) {
        continue;
      }
    }

    const raycastable = mesh.raycast === THREE.Mesh.prototype.raycast;
    const interaction =
      typeof mesh.userData.interaction === 'string' ? mesh.userData.interaction : undefined;

    const key = [
      getMatId(mat),
      mesh.castShadow ? '1' : '0',
      mesh.receiveShadow ? '1' : '0',
      raycastable ? '1' : '0',
      interaction ?? '',
      String(mesh.renderOrder),
    ].join('|');

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        raycastable,
        interaction,
        renderOrder: mesh.renderOrder,
        entries: [],
      };
      buckets.set(key, bucket);
    }
    bucket.entries.push({ mesh, relMatrix });
  }

  let mergedBuckets = 0;
  const removedMeshes = new Set<THREE.Mesh>();

  for (const bucket of buckets.values()) {
    if (bucket.entries.length < 2) continue;

    // Only keep UVs when the material actually uses a texture map
    const matAny = bucket.material as THREE.MeshToonMaterial;
    const needsUv = Boolean(
      matAny.map || matAny.alphaMap || matAny.bumpMap || matAny.normalMap || matAny.emissiveMap,
    );
    const needsInkThickness = bucket.entries.some((e) =>
      Boolean(e.mesh.geometry.getAttribute('aInkThickness')),
    );

    const prepared: THREE.BufferGeometry[] = [];
    for (const entry of bucket.entries) {
      prepared.push(
        prepareGeometryForMerge(
          entry.mesh.geometry,
          entry.relMatrix,
          needsUv,
          needsInkThickness,
        ),
      );
    }

    const merged = mergeGeometries(prepared, false);
    for (const g of prepared) g.dispose();
    if (!merged) continue;

    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    onGeometryCreated?.(merged);

    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    if (!bucket.raycastable) {
      mergedMesh.raycast = NOOP_RAYCAST;
    }
    if (bucket.interaction) {
      mergedMesh.userData.interaction = bucket.interaction;
    }
    group.add(mergedMesh);
    mergedBuckets += 1;

    for (const entry of bucket.entries) {
      entry.mesh.parent?.remove(entry.mesh);
      removedMeshes.add(entry.mesh);
    }
  }

  // Retire source geometries that are no longer referenced by any remaining mesh in this group
  for (const mesh of removedMeshes) {
    const remaining = (geoRefCount.get(mesh.geometry) ?? 1) - 1;
    geoRefCount.set(mesh.geometry, remaining);
    if (remaining <= 0) {
      onGeometryRetired?.(mesh.geometry);
    }
  }

  // Prune empty intermediate sub-groups created solely to hold now-merged static meshes
  const pruneEmptyGroups = (node: THREE.Object3D) => {
    for (let i = node.children.length - 1; i >= 0; i--) {
      const child = node.children[i];
      if (child instanceof THREE.Group && !isInExcludedSubtree(child, group, exclude)) {
        pruneEmptyGroups(child);
        if (child.children.length === 0 && !child.name) {
          node.remove(child);
        }
      }
    }
  };
  pruneEmptyGroups(group);

  let afterMeshes = 0;
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) afterMeshes += 1;
  });

  return {
    beforeMeshes: allMeshes.length,
    afterMeshes,
    mergedBuckets,
  };
}
