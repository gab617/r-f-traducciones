
import * as THREE from "three";

export function createLadybug3D(trackGeometry, trackMaterial) {
  const group = new THREE.Group();
  const insect = new THREE.Group();
  group.add(insect);

  // --------------------------------------------------
  // MATERIALES
  // --------------------------------------------------

  const shellMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0xe52e3c,
      side: THREE.DoubleSide,
    })
  );

  const shellSideMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0xc91e30,
      side: THREE.DoubleSide,
    })
  );

  const darkMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0x10141b,
    })
  );

  const spotMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0x17191e,
      side: THREE.DoubleSide,
    })
  );

  const paleMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0xf6e9d7,
    })
  );

  const eyeMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({
      color: 0x080b10,
    })
  );

  // --------------------------------------------------
  // GEOMETRÍAS REUTILIZABLES
  // --------------------------------------------------

  const sphereGeometry = trackGeometry(
    new THREE.SphereGeometry(1, 24, 16)
  );

  const legGeometry = trackGeometry(
    new THREE.CylinderGeometry(0.006, 0.009, 1, 8)
  );

  const jointGeometry = trackGeometry(
    new THREE.SphereGeometry(1, 10, 8)
  );

  const spotGeometry = trackGeometry(
    new THREE.CircleGeometry(1, 24)
  );

  // --------------------------------------------------
  // FUNCIONES AUXILIARES
  // --------------------------------------------------

  const addSphere = (parent, material, position, scale) => {
    const mesh = new THREE.Mesh(sphereGeometry, material);

    mesh.position.set(...position);
    mesh.scale.set(...scale);

    parent.add(mesh);

    return mesh;
  };

  const addTube = (
    parent,
    points,
    radius,
    material,
    segments = 16
  ) => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(
        ([x, y, z]) => new THREE.Vector3(x, y, z)
      )
    );

    const geometry = trackGeometry(
      new THREE.TubeGeometry(
        curve,
        segments,
        radius,
        6,
        false
      )
    );

    const mesh = new THREE.Mesh(geometry, material);

    parent.add(mesh);

    return mesh;
  };

  const addSegment = (parent, start, end, material) => {
    const startPoint = new THREE.Vector3(...start);
    const endPoint = new THREE.Vector3(...end);

    const direction = endPoint.clone().sub(startPoint);

    const mesh = new THREE.Mesh(legGeometry, material);

    mesh.position.copy(startPoint).add(endPoint).multiplyScalar(0.5);

    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );

    mesh.scale.y = direction.length();

    parent.add(mesh);

    return mesh;
  };

  // --------------------------------------------------
  // CUERPO PRINCIPAL
  // --------------------------------------------------

  addSphere(
    insect,
    darkMaterial,
    [-0.005, 0, 0.025],
    [0.225, 0.128, 0.065]
  );

  // --------------------------------------------------
  // CAPARAZÓN ROJO
  // --------------------------------------------------

  const shellGeometry = trackGeometry(
    new THREE.SphereGeometry(
      1,
      40,
      24,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    )
  );

  shellGeometry.rotateX(Math.PI / 2);

  const shell = new THREE.Mesh(
    shellGeometry,
    shellMaterial
  );

  const shellCenter = -0.015;
  const shellWidth = 0.215;
  const shellDepth = 0.153;
  const shellHeight = 0.115;
  const shellBase = 0.045;

  shell.position.set(shellCenter, 0, shellBase);
  shell.scale.set(shellWidth, shellDepth, shellHeight);

  insect.add(shell);

  // Superficie matemática del caparazón.

  const shellSurface = (x, y) => {
    const nx = (x - shellCenter) / shellWidth;
    const ny = y / shellDepth;

    const depth = Math.sqrt(
      Math.max(0, 1 - nx * nx - ny * ny)
    );

    return shellBase + shellHeight * depth;
  };

  const shellNormal = (x, y) => {
    const z = shellSurface(x, y);

    return new THREE.Vector3(
      (x - shellCenter) / (shellWidth * shellWidth),
      y / (shellDepth * shellDepth),
      (z - shellBase) / (shellHeight * shellHeight)
    ).normalize();
  };

  // --------------------------------------------------
  // DIVISIÓN CENTRAL DE LOS ÉLITROS
  // --------------------------------------------------

  const seamPoints = [];

  for (let i = 0; i <= 24; i++) {
    const x = -0.205 + (i / 24) * 0.37;

    seamPoints.push([
      x,
      0,
      shellSurface(x, 0) + 0.002,
    ]);
  }

  addTube(
    insect,
    seamPoints,
    0.003,
    darkMaterial,
    32
  );

  // --------------------------------------------------
  // SIETE MANCHAS NEGRAS
  // --------------------------------------------------

  const spots = [
    [-0.115, -0.075],
    [-0.015, -0.092],
    [0.085, -0.068],

    [-0.115, 0.075],
    [-0.015, 0.092],
    [0.085, 0.068],

    [-0.177, 0],
  ];

  spots.forEach(([x, y]) => {
    const position = new THREE.Vector3(
      x,
      y,
      shellSurface(x, y)
    );

    const normal = shellNormal(x, y);

    position.addScaledVector(normal, 0.002);

    const spot = new THREE.Mesh(
      spotGeometry,
      spotMaterial
    );

    spot.position.copy(position);

    spot.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal
    );

    spot.scale.set(0.023, 0.023, 1);

    insect.add(spot);
  });

  // --------------------------------------------------
  // BRILLO DEL CAPARAZÓN
  // --------------------------------------------------

  addTube(
    insect,
    [
      [-0.13, 0.085],
      [-0.09, 0.115],
      [-0.025, 0.125],
      [0.045, 0.11],
    ].map(([x, y]) => [
      x,
      y,
      shellSurface(x, y) + 0.002,
    ]),
    0.0028,
    trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xff9b9e,
      })
    ),
    18
  );

  // --------------------------------------------------
  // PRONOTO
  // --------------------------------------------------

  addSphere(
    insect,
    darkMaterial,
    [0.166, 0, 0.083],
    [0.066, 0.092, 0.028]
  );

  // Marcas claras del pronoto.

  addSphere(
    insect,
    paleMaterial,
    [0.165, -0.038, 0.107],
    [0.012, 0.021, 0.004]
  );

  addSphere(
    insect,
    paleMaterial,
    [0.165, 0.038, 0.107],
    [0.012, 0.021, 0.004]
  );

  // --------------------------------------------------
  // CABEZA
  // --------------------------------------------------

  addSphere(
    insect,
    darkMaterial,
    [0.218, 0, 0.065],
    [0.047, 0.052, 0.039]
  );

  // Ojos.

  addSphere(
    insect,
    eyeMaterial,
    [0.235, -0.037, 0.083],
    [0.009, 0.009, 0.009]
  );

  addSphere(
    insect,
    eyeMaterial,
    [0.235, 0.037, 0.083],
    [0.009, 0.009, 0.009]
  );

  // --------------------------------------------------
  // SEIS PATAS ARTICULADAS
  // --------------------------------------------------

  const legGroups = [];

  [-1, 1].forEach((side) => {
    [-0.135, 0, 0.125].forEach((x, index) => {
      const legGroup = new THREE.Group();

      const attachment = [x, side * 0.09, 0.035];

      legGroup.position.set(...attachment);

      const kneeX =
        index === 0 ? 0.025 :
        index === 2 ? -0.025 : 0.005;

      const knee = [
        kneeX,
        side * 0.055,
        -0.015,
      ];

      const foot = [
        kneeX + (index === 1 ? 0.035 : 0.025),
        side * 0.115,
        -0.025,
      ];

      addSegment(
        legGroup,
        [0, 0, 0],
        knee,
        darkMaterial
      );

      addSegment(
        legGroup,
        knee,
        foot,
        darkMaterial
      );

      const joint = new THREE.Mesh(
        jointGeometry,
        darkMaterial
      );

      joint.position.set(...knee);
      joint.scale.set(0.009, 0.009, 0.009);

      legGroup.add(joint);

      insect.add(legGroup);

      legGroups.push({
        group: legGroup,
        side,
        index,
      });
    });
  });

  // --------------------------------------------------
  // ANTENAS
  // --------------------------------------------------

  const antennaGroups = [];

  [-1, 1].forEach((side) => {
    const antennaGroup = new THREE.Group();

    antennaGroup.position.set(
      0.235,
      side * 0.025,
      0.087
    );

    const antennaPoints = [
      [0, 0, 0],
      [0.025, side * 0.012, 0.035],
      [0.045, side * 0.02, 0.047],
    ];

    addTube(
      antennaGroup,
      antennaPoints,
      0.003,
      darkMaterial,
      12
    );

    const tip = new THREE.Mesh(
      jointGeometry,
      darkMaterial
    );

    tip.position.set(0.045, side * 0.02, 0.047);
    tip.scale.set(0.006, 0.006, 0.006);

    antennaGroup.add(tip);

    insect.add(antennaGroup);

    antennaGroups.push({
      group: antennaGroup,
      side,
    });
  });

  // --------------------------------------------------
  // ANIMACIÓN
  // --------------------------------------------------

  group.userData.animateFlight = (seconds) => {
    const time = seconds;

    // Flotación vertical.

    insect.position.y = Math.sin(time * 3.2) * 0.009;

    // Balanceo suave.

    insect.rotation.z = Math.sin(time * 1.7) * 0.025;
    insect.rotation.x = Math.sin(time * 2.1) * 0.012;

    // Movimiento de patas.

    legGroups.forEach(({ group, side, index }) => {
      const phase = time * 8 + index * 1.2;

      group.rotation.x =
        Math.sin(phase) * 0.09 * side;

      group.rotation.z =
        Math.cos(phase) * 0.045;
    });

    // Movimiento de antenas.

    antennaGroups.forEach(({ group, side }) => {
      group.rotation.y =
        Math.sin(time * 4 + side) * 0.08;

      group.rotation.x =
        Math.cos(time * 3.5 + side) * 0.05;
    });
  };

  // Evita problemas de descarte por frustum.

  group.traverse((object) => {
    object.frustumCulled = false;
  });

  return group;
}
