import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { mergeStaticGroupMeshes } from './mergeStaticMeshes';

function totalTriangles(root: THREE.Object3D): number {
  let tris = 0;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const geo = obj.geometry;
      if (geo.index) {
        tris += geo.index.count / 3;
      } else {
        tris += (geo.getAttribute('position')?.count ?? 0) / 3;
      }
    }
  });
  return tris;
}

function assertNoNaNGeometry(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const pos = obj.geometry.getAttribute('position');
      const norm = obj.geometry.getAttribute('normal');
      assert.ok(pos && pos.count > 0, 'merged mesh must have non-empty positions');
      assert.ok(norm && norm.count === pos.count, 'merged mesh must have matching normals');
      for (let i = 0; i < pos.array.length; i++) {
        assert.ok(Number.isFinite(pos.array[i]), 'vertex position must be finite');
      }
      for (let i = 0; i < norm.array.length; i++) {
        assert.ok(Number.isFinite(norm.array[i]), 'vertex normal must be finite');
      }
    }
  });
}

function exactVertexWorldBounds(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const pos = obj.geometry.getAttribute('position');
      if (!pos) return;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
        box.expandByPoint(v);
      }
    }
  });
  return box;
}

test('mergeStaticGroupMeshes collapses nested static meshes & ink shells with identical bounds and triangle count', () => {
  const group = new THREE.Group();
  group.position.set(0.5, 0.25, -0.3);
  group.rotation.y = 0.4;

  const matA = new THREE.MeshToonMaterial({ color: '#e7e0bd' });
  const matInk = new THREE.MeshBasicMaterial({ color: '#073a9f', side: THREE.BackSide });
  matInk.customProgramCacheKey = () => 'ink-shell-0.0020';
  const matSpecial = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const sub = new THREE.Group();
  sub.position.set(0.1, 0.2, 0.05);
  sub.rotation.z = 0.2;
  group.add(sub);

  for (let i = 0; i < 6; i++) {
    const geo =
      i % 2 === 0
        ? new THREE.BoxGeometry(0.1, 0.05, 0.08)
        : new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12);
    const m = new THREE.Mesh(geo, matA);
    m.position.set(i * 0.12, 0.04 * i, -0.03 * i);
    m.rotation.set(0.1 * i, 0.2 * i, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.interaction = 'lamp';
    sub.add(m);

    const ink = new THREE.Mesh(geo, matInk);
    ink.position.copy(m.position);
    ink.rotation.copy(m.rotation);
    ink.castShadow = false;
    ink.receiveShadow = false;
    ink.raycast = () => {};
    sub.add(ink);
  }

  // Excluded dynamic mesh (e.g. screen_glass)
  const excluded = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), matSpecial);
  excluded.name = 'screen_glass';
  excluded.position.set(0, 0.3, 0.1);
  excluded.userData.interaction = 'monitor';
  group.add(excluded);

  // Measure exact world-space vertex bounds & triangles before merge
  const boxBefore = exactVertexWorldBounds(group);
  const trisBefore = totalTriangles(group);

  let createdCount = 0;
  let retiredCount = 0;
  const stats = mergeStaticGroupMeshes(group, {
    exclude: new Set<THREE.Object3D>([excluded]),
    onGeometryCreated: () => {
      createdCount += 1;
    },
    onGeometryRetired: (g) => {
      retiredCount += 1;
      g.dispose();
    },
  });

  // 13 meshes (6 body + 6 ink + 1 excluded) -> 3 meshes (1 merged body + 1 merged ink + 1 excluded)
  assert.equal(stats.beforeMeshes, 13);
  assert.equal(stats.afterMeshes, 3);
  assert.equal(stats.mergedBuckets, 2);
  assert.equal(createdCount, 2);
  assert.equal(retiredCount, 6);

  // Verify exact world-space vertex bounding box and triangle count preservation
  const boxAfter = exactVertexWorldBounds(group);
  const trisAfter = totalTriangles(group);

  assert.equal(trisAfter, trisBefore);
  assert.ok(boxBefore.min.distanceTo(boxAfter.min) < 1e-5);
  assert.ok(boxBefore.max.distanceTo(boxAfter.max) < 1e-5);
  assertNoNaNGeometry(group);

  // Verify excluded object stayed untouched and interaction/raycast properties preserved
  assert.equal(group.getObjectByName('screen_glass'), excluded);

  let mergedBody: THREE.Mesh | null = null;
  let mergedInk: THREE.Mesh | null = null;
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj !== excluded) {
      if (obj.material === matA) mergedBody = obj;
      if (obj.material === matInk) mergedInk = obj;
    }
  });
  assert.ok(mergedBody, 'merged body mesh exists');
  assert.ok(mergedInk, 'merged ink shell exists');
  assert.equal((mergedBody as THREE.Mesh).castShadow, true);
  assert.equal((mergedBody as THREE.Mesh).receiveShadow, true);
  assert.equal((mergedBody as THREE.Mesh).userData.interaction, 'lamp');
  assert.equal((mergedBody as THREE.Mesh).raycast, THREE.Mesh.prototype.raycast);

  assert.equal((mergedInk as THREE.Mesh).castShadow, false);
  assert.equal((mergedInk as THREE.Mesh).receiveShadow, false);
  assert.notEqual((mergedInk as THREE.Mesh).raycast, THREE.Mesh.prototype.raycast);
});

test('mergeStaticGroupMeshes separates shadow-blocker cores from normal meshes', () => {
  const group = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({ color: '#000000' });

  for (let i = 0; i < 2; i++) {
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.5), coreMat);
    core.position.set(i === 0 ? -0.4 : 0.4, 0.3, 0);
    core.castShadow = true;
    core.receiveShadow = false;
    core.raycast = () => {};
    group.add(core);
  }

  const stats = mergeStaticGroupMeshes(group);
  assert.equal(stats.beforeMeshes, 2);
  assert.equal(stats.afterMeshes, 1);
  const merged = group.children[0] as THREE.Mesh;
  assert.equal(merged.castShadow, true);
  assert.equal(merged.receiveShadow, false);
  assert.notEqual(merged.raycast, THREE.Mesh.prototype.raycast);
  assert.ok(merged.geometry.index, 'merged geometry must stay indexed');
});

test('mergeStaticGroupMeshes preserves per-vertex aInkThickness when batching unified ink shells', () => {
  const group = new THREE.Group();
  const inkMat = new THREE.MeshBasicMaterial({ color: '#073a9f', side: THREE.BackSide });
  inkMat.customProgramCacheKey = () => 'ink-shell-unified';

  const makeShell = (thickness: number, x: number) => {
    const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const arr = new Float32Array(geo.getAttribute('position').count);
    arr.fill(thickness);
    geo.setAttribute('aInkThickness', new THREE.BufferAttribute(arr, 1));
    const m = new THREE.Mesh(geo, inkMat);
    m.position.set(x, 0, 0);
    m.castShadow = false;
    m.receiveShadow = false;
    m.raycast = () => {};
    group.add(m);
  };

  makeShell(0.001, -0.2);
  makeShell(0.0024, 0.2);

  const stats = mergeStaticGroupMeshes(group);
  assert.equal(stats.beforeMeshes, 2);
  assert.equal(stats.afterMeshes, 1);

  const merged = group.children[0] as THREE.Mesh;
  const attr = merged.geometry.getAttribute('aInkThickness');
  assert.ok(attr, 'aInkThickness attribute must be preserved');
  assert.ok(merged.geometry.index, 'merged ink shell must stay indexed');
  const values = new Set<number>();
  for (let i = 0; i < attr.count; i++) {
    values.add(Number(attr.getX(i).toFixed(4)));
  }
  assert.deepEqual([...values].sort(), [0.001, 0.0024]);
});
