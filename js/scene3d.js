import { HOUSES, REL_STYLES, GEN_Y, GEN_NAMES } from './data/palette.js';
import { CHARACTERS, charMap, SECRET_NODES, getCharacterLifeStatus } from './data/characters.js';
import { EDGES } from './data/edges.js';
import { state } from './state.js';

export function initScene3D({ container, labelsLayer, onSelectCharacter, onClearSelection }) {
  const THREE = window.THREE;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d1a);
  scene.fog = new THREE.FogExp2(0x090d1a, 0.0095);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 300);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // Lighting
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
  dirLight1.position.set(24, 38, 28);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x93c5fd, 0.4);
  dirLight2.position.set(-28, -15, -22);
  scene.add(dirLight2);

  // Subtle starfield / dust background
  const starGeo = new THREE.BufferGeometry();
  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 140;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x64748b, size: 0.25, transparent: true, opacity: 0.45 })));

  // Generation Guide Planes
  const planesGroup = new THREE.Group();
  scene.add(planesGroup);

  const genLabelElements = [];
  [1, 2, 3, 4].forEach(gen => {
    const y = GEN_Y[gen];
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(17.5, 17.7, 64),
      new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = y;
    planesGroup.add(ring);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(17.5, 64),
      new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide, transparent: true, opacity: 0.09, depthWrite: false })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = y;
    planesGroup.add(disc);

    const lineMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.22 });
    const g1 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-17.5, y, 0), new THREE.Vector3(17.5, y, 0)]);
    const g2 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, y, -17.5), new THREE.Vector3(0, y, 17.5)]);
    planesGroup.add(new THREE.Line(g1, lineMat));
    planesGroup.add(new THREE.Line(g2, lineMat));

    const el = document.createElement('div');
    el.className = 'gen-label';
    el.textContent = GEN_NAMES[gen];
    labelsLayer.appendChild(el);
    genLabelElements.push({ el, pos: new THREE.Vector3(18.6, y, 0) });
  });

  // Build 3D Nodes & Labels
  const nodesGroup = new THREE.Group();
  scene.add(nodesGroup);

  const nodeObjects = new Map();
  const clickableMeshes = [];

  CHARACTERS.forEach(c => {
    const house = HOUSES[c.house];
    const radius = c.major ? 0.92 : 0.66;

    const group = new THREE.Group();
    group.position.set(c.pos[0], c.pos[1], c.pos[2]);
    nodesGroup.add(group);

    const sphereMat = new THREE.MeshPhongMaterial({
      color: house.hex,
      emissive: house.hex,
      emissiveIntensity: c.major ? 0.32 : 0.2,
      shininess: 65,
      transparent: true,
      opacity: 1
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 28), sphereMat);
    sphere.userData = { charId: c.id };
    group.add(sphere);
    clickableMeshes.push(sphere);

    const ringMat = new THREE.MeshBasicMaterial({ color: house.hex, transparent: true, opacity: c.major ? 0.65 : 0.32 });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.38, 0.045, 12, 40), ringMat);
    halo.rotation.x = Math.PI / 2;
    group.add(halo);

    const selMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const selRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.75, 0.08, 12, 48), selMat);
    selRing.rotation.x = Math.PI / 2;
    group.add(selRing);

    const labelEl = document.createElement('button');
    labelEl.type = 'button';
    labelEl.className = 'node-label';
    labelEl.innerHTML = `
      <span style="width:7px;height:7px;border-radius:9999px;background:${house.color};display:inline-block;flex-shrink:0;"></span>
      <span>${c.name}</span>
      <span class="node-status-tag hidden text-[9.5px] px-1 rounded leading-tight"></span>
    `;
    const statusTagEl = labelEl.querySelector('.node-status-tag');
    labelEl.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectCharacter(c.id, true);
    });
    labelsLayer.appendChild(labelEl);

    nodeObjects.set(c.id, {
      data: c,
      group,
      sphere,
      sphereMat,
      halo,
      ringMat,
      selRing,
      selMat,
      radius,
      labelEl,
      statusTagEl,
      labelVisible: true
    });
  });

  // Build 3D Curved Edges + Secret Pulses
  const edgesGroup = new THREE.Group();
  scene.add(edgesGroup);

  const edgeObjects = [];
  const pulseParticles = [];

  EDGES.forEach((e, idx) => {
    const src = charMap.get(e.source);
    const tgt = charMap.get(e.target);
    if (!src || !tgt) return;

    const p0 = new THREE.Vector3(...src.pos);
    const p2 = new THREE.Vector3(...tgt.pos);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);

    const dir = p2.clone().sub(p0);
    const dist = dir.length();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x);
    if (perp.lengthSq() < 0.001) perp.set(1, 0, 0);
    perp.normalize();

    let curveOffset = 0;
    if (e.type === 'secret') {
      curveOffset = Math.min(3.2, dist * 0.22);
      mid.y += 1.4;
    } else if (e.type === 'adoptive') {
      curveOffset = -Math.min(2.8, dist * 0.2);
      mid.y -= 0.9;
    } else if (e.type === 'romance') {
      curveOffset = (idx % 2 === 0 ? 1 : -1) * Math.min(1.8, dist * 0.14);
      mid.y += 0.65;
    } else {
      curveOffset = (idx % 2 === 0 ? 1 : -1) * Math.min(1.1, dist * 0.08);
    }
    mid.addScaledVector(perp, curveOffset);

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));

    const style = REL_STYLES[e.type];
    const material = style.dashed
      ? new THREE.LineDashedMaterial({
          color: style.hex,
          dashSize: style.dashSize,
          gapSize: style.gapSize,
          transparent: true,
          opacity: e.type === 'secret' ? 0.92 : 0.65
        })
      : new THREE.LineBasicMaterial({
          color: style.hex,
          transparent: true,
          opacity: e.type === 'blood' ? 0.68 : 0.72
        });

    const line = new THREE.Line(geometry, material);
    if (style.dashed) line.computeLineDistances();
    edgesGroup.add(line);

    let arrow = null;
    if (e.directed) {
      const arrowMat = new THREE.MeshBasicMaterial({ color: style.hex, transparent: true, opacity: 0.85 });
      arrow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 8), arrowMat);
      const tPos = 0.72;
      arrow.position.copy(curve.getPoint(tPos));
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(tPos).normalize());
      edgesGroup.add(arrow);
    }

    let pulse = null;
    if (e.type === 'secret') {
      pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xf5d0fe, transparent: true, opacity: 0.95 })
      );
      edgesGroup.add(pulse);
      pulseParticles.push({ mesh: pulse, curve, speed: 0.22 + (idx % 3) * 0.04, offset: (idx * 0.27) % 1 });
    }

    const edgeLabelEl = document.createElement('div');
    edgeLabelEl.className = 'edge-label hidden';
    edgeLabelEl.textContent = e.label;
    edgeLabelEl.style.borderColor = style.color;
    labelsLayer.appendChild(edgeLabelEl);

    edgeObjects.push({
      data: e,
      line,
      material,
      arrow,
      pulse,
      curve,
      midPoint: curve.getPoint(0.5),
      edgeLabelEl
    });
  });

  // Smooth Damped Spherical Orbit Camera
  const camCtrl = {
    target: new THREE.Vector3(0, 0.5, 1.5),
    desiredTarget: new THREE.Vector3(0, 0.5, 1.5),
    radius: 44,
    desiredRadius: 44,
    theta: 0.52,
    desiredTheta: 0.52,
    phi: 1.12,
    desiredPhi: 1.12,
    minRadius: 12,
    maxRadius: 92,
    minPhi: 0.12,
    maxPhi: Math.PI - 0.12
  };

  function applyCameraImmediate() {
    const sinPhi = Math.sin(camCtrl.phi);
    camera.position.set(
      camCtrl.target.x + camCtrl.radius * sinPhi * Math.sin(camCtrl.theta),
      camCtrl.target.y + camCtrl.radius * Math.cos(camCtrl.phi),
      camCtrl.target.z + camCtrl.radius * sinPhi * Math.cos(camCtrl.theta)
    );
    camera.lookAt(camCtrl.target);
  }
  applyCameraImmediate();

  // Pointer & Touch controls
  let isDragging = false;
  let dragMode = 'orbit';
  let prevX = 0;
  let prevY = 0;
  let dragMoved = 0;
  const activePointers = new Map();
  let prevPinchDist = 0;

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  container.addEventListener('contextmenu', e => e.preventDefault());

  container.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      isDragging = true;
      dragMoved = 0;
      dragMode = (e.button === 2 || e.shiftKey) ? 'pan' : 'orbit';
      prevX = e.clientX;
      prevY = e.clientY;
      container.classList.add('dragging');
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (prevPinchDist > 0) {
        const scale = prevPinchDist / Math.max(dist, 1);
        camCtrl.desiredRadius = Math.max(camCtrl.minRadius, Math.min(camCtrl.maxRadius, camCtrl.desiredRadius * scale));
      }
      prevPinchDist = dist;
      dragMoved += 5;
      return;
    }

    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);

    if (dragMode === 'orbit') {
      camCtrl.desiredTheta -= dx * 0.0065;
      camCtrl.desiredPhi = Math.max(camCtrl.minPhi, Math.min(camCtrl.maxPhi, camCtrl.desiredPhi - dy * 0.0065));
    } else {
      const panSpeed = camCtrl.radius * 0.0014;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
      const up = new THREE.Vector3().crossVectors(right, forward).normalize();
      camCtrl.desiredTarget.addScaledVector(right, -dx * panSpeed);
      camCtrl.desiredTarget.addScaledVector(up, dy * panSpeed);
    }
  });

  window.addEventListener('pointerup', (e) => {
    const wasSingleClick = activePointers.size === 1 && dragMoved < 6;
    activePointers.delete(e.pointerId);
    if (activePointers.size === 0) {
      isDragging = false;
      container.classList.remove('dragging');
    }
    if (wasSingleClick && e.target === renderer.domElement) {
      handleCanvasClick(e.clientX, e.clientY);
    }
  });

  window.addEventListener('pointercancel', (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size === 0) {
      isDragging = false;
      container.classList.remove('dragging');
    }
  });

  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.09 : 0.92;
    camCtrl.desiredRadius = Math.max(camCtrl.minRadius, Math.min(camCtrl.maxRadius, camCtrl.desiredRadius * factor));
  }, { passive: false });

  function handleCanvasClick(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.charId;
      if (id) {
        onSelectCharacter(id, true);
        return;
      }
    }
    if (state.selectedId) {
      onClearSelection();
    }
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function setCameraGoal({ target, radius, theta, phi }) {
    if (target) camCtrl.desiredTarget.set(target[0], target[1], target[2]);
    if (typeof radius === 'number') camCtrl.desiredRadius = radius;
    if (typeof theta === 'number') camCtrl.desiredTheta = theta;
    if (typeof phi === 'number') camCtrl.desiredPhi = phi;
  }

  function frameCharacters(charIds, { minRadius = 22, maxRadius = 44, baseRadius = 20, perNode = 1.4 } = {}) {
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    charIds.forEach(cid => {
      const c = charMap.get(cid);
      if (c) {
        sx += c.pos[0];
        sy += c.pos[1];
        sz += c.pos[2];
        cnt++;
      }
    });
    if (cnt > 0) {
      camCtrl.desiredTarget.set(sx / cnt, sy / cnt, sz / cnt);
      camCtrl.desiredRadius = Math.max(minRadius, Math.min(maxRadius, baseRadius + cnt * perNode));
    }
  }

  function focusCharacterCamera(char) {
    camCtrl.desiredTarget.set(char.pos[0], char.pos[1], char.pos[2]);
    camCtrl.desiredRadius = Math.min(camCtrl.desiredRadius, 24);
  }

  function refreshOverlayLabels() {
    nodeObjects.forEach(obj => {
      if (!state.showLabels || !obj.labelVisible || !obj.group.visible) {
        obj.labelEl.style.display = 'none';
      }
    });
    edgeObjects.forEach(eo => {
      if (!eo.line.visible || eo.edgeLabelEl.classList.contains('hidden')) {
        eo.edgeLabelEl.style.display = 'none';
      }
    });
    if (!state.showPlanes) {
      genLabelElements.forEach(g => { g.el.style.display = 'none'; });
    }
  }

  function applySceneVisibility({ neighbors, activeChapterObj, tourSet, compareSet, isInChapter, isInCast }) {
    let visibleNodeCount = 0;
    let visibleEdgeCount = 0;
    const activeChars = [];

    nodeObjects.forEach((obj, id) => {
      const c = obj.data;
      const inArc = state.activeArc === 'all' || c.parts.includes(Number(state.activeArc));
      const inHouse = !state.activeHouse || c.house === state.activeHouse;
      const inChap = isInChapter(id);
      const inCast = isInCast(id);

      let baseVisible = inArc && inHouse && inChap && inCast;
      let highlighted = baseVisible;
      let isTwoHopOnly = false;

      if (compareSet) {
        highlighted = compareSet.has(id);
        baseVisible = highlighted;
      } else if (tourSet) {
        highlighted = tourSet.has(id);
        baseVisible = highlighted;
      } else if (state.focusSecretMode) {
        highlighted = SECRET_NODES.has(id);
        baseVisible = highlighted;
      } else if (neighbors) {
        const inDirect = neighbors.direct.has(id);
        const inTwoHop = state.neighborHops === 2 && neighbors.twoHop.has(id);
        highlighted = inDirect || inTwoHop;
        isTwoHopOnly = !inDirect && inTwoHop;
        baseVisible = true;
      }

      const lifeStatus = getCharacterLifeStatus(c, state.activeChapter);
      const lifeOpacityFactor = lifeStatus === 'deceased' ? 0.42 : (lifeStatus === 'renounced' ? 0.72 : 1.0);
      const hopOpacityFactor = isTwoHopOnly ? 0.58 : 1.0;

      const isSelected = state.selectedId === id;
      obj.group.visible = baseVisible;
      obj.labelVisible = highlighted;
      obj.sphereMat.opacity = highlighted ? (lifeOpacityFactor * hopOpacityFactor) : 0.10;
      obj.ringMat.opacity = highlighted ? ((c.major ? 0.65 : 0.35) * lifeOpacityFactor * hopOpacityFactor) : 0.03;
      obj.selMat.opacity = isSelected ? 0.95 : 0;

      obj.labelEl.classList.toggle('selected', isSelected);
      obj.labelEl.classList.remove('dimmed');
      obj.labelEl.style.opacity = isTwoHopOnly ? '0.78' : (lifeStatus === 'deceased' ? '0.72' : '1');
      obj.labelEl.style.borderStyle = lifeStatus === 'deceased' ? 'dashed' : (lifeStatus === 'renounced' ? 'dotted' : 'solid');

      if (lifeStatus === 'deceased') {
        obj.statusTagEl.classList.remove('hidden');
        obj.statusTagEl.textContent = '故';
        obj.statusTagEl.className = 'node-status-tag text-[9.5px] px-1 rounded bg-slate-700/85 text-slate-300 leading-tight';
      } else if (lifeStatus === 'renounced') {
        obj.statusTagEl.classList.remove('hidden');
        obj.statusTagEl.textContent = '出家';
        obj.statusTagEl.className = 'node-status-tag text-[9.5px] px-1 rounded bg-indigo-950/90 text-indigo-200 border border-indigo-400/50 leading-tight';
      } else {
        obj.statusTagEl.classList.add('hidden');
      }

      if (!highlighted || !state.showLabels) {
        obj.labelEl.style.display = 'none';
      }

      if (highlighted) {
        visibleNodeCount++;
        if (baseVisible) activeChars.push(c);
      }
    });

    edgeObjects.forEach(eo => {
      const e = eo.data;
      const relOn = state.visibleRels[e.type];
      const src = charMap.get(e.source);
      const tgt = charMap.get(e.target);
      const arcMatch = state.activeArc === 'all' ||
        (src.parts.includes(Number(state.activeArc)) && tgt.parts.includes(Number(state.activeArc)));
      const chapMatch = !activeChapterObj || (isInChapter(e.source) && isInChapter(e.target));
      const castMatch = !state.beginnerMode || (isInCast(e.source) && isInCast(e.target));

      let visible = relOn && arcMatch;
      let emphasized = false;
      let twoHopEmphasized = false;
      let showEdgeLabel = false;

      if (compareSet) {
        visible = relOn;
        emphasized = visible && compareSet.has(e.source) && compareSet.has(e.target);
        showEdgeLabel = emphasized;
      } else if (tourSet) {
        visible = relOn;
        emphasized = visible && tourSet.has(e.source) && tourSet.has(e.target);
        showEdgeLabel = emphasized;
      } else if (state.focusSecretMode) {
        visible = (e.type === 'secret' || (e.type === 'adoptive' && (e.target === 'reizei' || e.target === 'kaoru')));
        emphasized = visible;
        showEdgeLabel = visible;
      } else if (state.selectedId) {
        const touchesSelected = (e.source === state.selectedId || e.target === state.selectedId);
        const touchesTwoHop = state.neighborHops === 2 && neighbors && neighbors.all.has(e.source) && neighbors.all.has(e.target);
        emphasized = visible && touchesSelected;
        twoHopEmphasized = visible && !touchesSelected && touchesTwoHop;
        showEdgeLabel = emphasized;
      } else if (activeChapterObj) {
        const houseMatch = !state.activeHouse || (src.house === state.activeHouse || tgt.house === state.activeHouse);
        emphasized = visible && chapMatch && houseMatch;
      } else if (state.activeHouse) {
        const touchesHouse = (src.house === state.activeHouse || tgt.house === state.activeHouse);
        emphasized = visible && touchesHouse && castMatch;
      } else {
        emphasized = visible && castMatch;
      }

      eo.line.visible = visible;
      if (eo.arrow) eo.arrow.visible = visible;
      if (eo.pulse) eo.pulse.visible = visible && emphasized;

      const hardFilter = Boolean(compareSet || tourSet || state.focusSecretMode || activeChapterObj || state.beginnerMode || state.activeHouse);
      if (hardFilter && !emphasized && !twoHopEmphasized && !state.selectedId) {
        eo.line.visible = false;
        if (eo.arrow) eo.arrow.visible = false;
        if (eo.pulse) eo.pulse.visible = false;
      } else if (visible) {
        const dimFactor = state.selectedId
          ? (emphasized ? 1.0 : (twoHopEmphasized ? 0.46 : 0.06))
          : 1.0;
        const baseOpacity = e.type === 'secret' ? 0.95 : (e.type === 'adoptive' ? 0.68 : 0.72);
        eo.material.opacity = baseOpacity * dimFactor;
        if (eo.arrow) eo.arrow.material.opacity = 0.85 * dimFactor;
        if (emphasized || twoHopEmphasized) visibleEdgeCount++;
      }

      eo.edgeLabelEl.classList.toggle('hidden', !showEdgeLabel);
    });

    planesGroup.visible = state.showPlanes;
    genLabelElements.forEach(g => {
      g.el.style.display = state.showPlanes ? 'block' : 'none';
    });

    refreshOverlayLabels();
    return { visibleNodeCount, visibleEdgeCount, activeChars };
  }

  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (state.autoRotate && !isDragging) {
      camCtrl.desiredTheta += dt * 0.24;
    }

    const damp = 1 - Math.exp(-8 * dt);
    camCtrl.target.lerp(camCtrl.desiredTarget, damp);
    camCtrl.radius += (camCtrl.desiredRadius - camCtrl.radius) * damp;
    camCtrl.theta += (camCtrl.desiredTheta - camCtrl.theta) * damp;
    camCtrl.phi += (camCtrl.desiredPhi - camCtrl.phi) * damp;
    applyCameraImmediate();

    pulseParticles.forEach(p => {
      if (!p.mesh.visible) return;
      const t = (elapsed * p.speed + p.offset) % 1;
      p.curve.getPoint(t, p.mesh.position);
    });

    if (state.selectedId && nodeObjects.has(state.selectedId)) {
      nodeObjects.get(state.selectedId).selRing.rotation.z = elapsed * 1.4;
    }

    renderer.render(scene, camera);

    if (state.showLabels && state.viewMode !== '2d') {
      const w = window.innerWidth;
      const h = window.innerHeight;

      nodeObjects.forEach(obj => {
        if (!obj.labelVisible || !obj.group.visible) {
          if (obj.labelEl.style.display !== 'none') obj.labelEl.style.display = 'none';
          return;
        }
        projVec.copy(obj.group.position);
        projVec.y += obj.radius + 0.52;
        projVec.project(camera);

        if (projVec.z > 1) {
          obj.labelEl.style.display = 'none';
          return;
        }
        const x = (projVec.x * 0.5 + 0.5) * w;
        const y = (-projVec.y * 0.5 + 0.5) * h;

        if (x < -80 || x > w + 80 || y < -40 || y > h + 40) {
          obj.labelEl.style.display = 'none';
          return;
        }

        obj.labelEl.style.display = 'flex';
        const dist = camera.position.distanceTo(obj.group.position);
        const scale = Math.max(0.76, Math.min(1.06, 36 / Math.max(dist, 16)));
        obj.labelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
        obj.labelEl.style.zIndex = String(Math.max(1, Math.round(400 - dist * 3)));
      });

      edgeObjects.forEach(eo => {
        if (eo.edgeLabelEl.classList.contains('hidden')) return;
        projVec.copy(eo.midPoint);
        projVec.project(camera);
        if (projVec.z > 1) {
          eo.edgeLabelEl.style.display = 'none';
          return;
        }
        const x = (projVec.x * 0.5 + 0.5) * w;
        const y = (-projVec.y * 0.5 + 0.5) * h;
        eo.edgeLabelEl.style.display = 'block';
        eo.edgeLabelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });

      if (state.showPlanes) {
        genLabelElements.forEach(g => {
          projVec.copy(g.pos);
          projVec.project(camera);
          if (projVec.z > 1) {
            g.el.style.display = 'none';
            return;
          }
          const x = (projVec.x * 0.5 + 0.5) * w;
          const y = (-projVec.y * 0.5 + 0.5) * h;
          g.el.style.display = 'block';
          g.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        });
      }
    }
  }

  return {
    setCameraGoal,
    frameCharacters,
    focusCharacterCamera,
    applySceneVisibility,
    refreshOverlayLabels,
    startAnimation: animate
  };
}
