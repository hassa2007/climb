import {
  DEFAULT_VEHICLE_ID,
  INITIAL_NITRO_STOCK,
  MAX_NITRO_PER_GAME,
  NITRO_BOOST_COST,
  NITRO_DURATION_SEC,
  NITRO_RECHARGE_SEC,
  TRACK_ORDER,
  TRACKS,
  VEHICLE_ORDER,
  VEHICLES,
  getUpgradeCost,
} from '../src/game/data';
import {GameSimulation} from '../src/game/physics';
import {createDefaultSave, loadSaveData} from '../src/game/storage';
import {SpecialAbilityType, VehicleId} from '../src/game/types';
import {TerrainWorld, getDifficultyLevel, getDifficultyProgress, sampleTrackPreviewPoints} from '../src/game/terrain';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error(`TEST FAILED: ${msg}`);
  }
}

const save = createDefaultSave();
assert(
  save.unlockedTracks.includes('countryside') &&
    save.unlockedTracks.includes('desert') &&
    save.unlockedTracks.includes('extreme_hills'),
  'Countryside, Desert Dunes, and Extreme Hills must be unlocked by default'
);
assert(
  !('home' in TRACKS) && !TRACK_ORDER.includes('home' as never),
  'Home Panorama must be completely removed from tracks'
);
assert(!('botMode' in save), 'botMode property must be completely removed from SaveData');
assert(TRACK_ORDER.length === 11, `Expected 11 tracks total, got ${TRACK_ORDER.length}`);

// 0. Verify fleet of 24 vehicles (Summit King 6x6 added, redesigned Private Jet final at 1,000,000 coins)
assert(DEFAULT_VEHICLE_ID === 'ridge_hatch', 'Default vehicle must be ridge_hatch');
assert(
  save.selectedVehicle === 'ridge_hatch' &&
    save.unlockedVehicles.length === 1 &&
    save.unlockedVehicles[0] === 'ridge_hatch',
  'Default save must start exclusively with ridge_hatch unlocked'
);
assert(VEHICLE_ORDER.length === 24, `Expected 24 vehicles total, got ${VEHICLE_ORDER.length}`);

for (const removedId of ['jeep', 'gt_coupe', 'proto_lmp', 'tractor', 'tank'] as const) {
  assert(!(removedId in VEHICLES), `Removed vehicle ${removedId} must not remain in VEHICLES`);
}

const crawlerCfg = VEHICLES.summit_crawler;
assert(
  crawlerCfg && crawlerCfg.wheelCount === 3 && crawlerCfg.visualStyle === 'crawler',
  'Summit King 6x6 crawler must exist with 3 axles and crawler style'
);

const jetCfg = VEHICLES.private_jet;
assert(
  VEHICLE_ORDER[VEHICLE_ORDER.length - 1] === 'private_jet' &&
    jetCfg.unlockCost === 1_000_000 &&
    jetCfg.noNitro === true &&
    jetCfg.canFly === true &&
    !jetCfg.ability &&
    jetCfg.baseGrip < 1.65 &&
    jetCfg.baseGrip > VEHICLES[DEFAULT_VEHICLE_ID].baseGrip,
  'Private Jet must be final 1,000,000-coin aircraft with noNitro, canFly, zero special ability buttons, and balanced grip'
);

const loadedSave = loadSaveData();
assert(loadedSave.selectedVehicle === 'ridge_hatch', 'Fresh loadSaveData uses new default vehicle');

// 1. Test ALL 24 vehicles on Stage 1 (Countryside) and Stage 2 (Desert)
const stepPitchSafe = (sim: GameSimulation) => {
  const grounded = sim.v.rearGrounded || sim.v.frontGrounded;
  let wrapped = sim.v.theta % (Math.PI * 2);
  if (wrapped > Math.PI) wrapped -= Math.PI * 2;
  if (wrapped < -Math.PI) wrapped += Math.PI * 2;
  const gas = grounded ? wrapped < 0.45 : wrapped < -0.14;
  const brake = !grounded && wrapped > 0.14;
  sim.step(1 / 60, {gas, brake});
};

const stage1Distances: Record<string, number> = {};
for (const stageId of ['countryside', 'desert'] as const) {
  for (const vId of VEHICLE_ORDER) {
    const sim = new GameSimulation(VEHICLES[vId], TRACKS[stageId], save.upgrades[vId], 0);
    for (let i = 0; i < 60 * 10; i++) {
      stepPitchSafe(sim);
      assert(
        Number.isFinite(sim.v.x) && Number.isFinite(sim.v.y) && Number.isFinite(sim.v.vx),
        `NaN state on ${stageId}/${vId}`
      );
      if (sim.isGameOver) break;
    }
    if (stageId === 'countryside') {
      stage1Distances[vId] = sim.maxDistance;
    }
    assert(
      sim.maxDistance >= 30,
      `Vehicle ${vId} on ${stageId} failed to drive >= 30m (got ${sim.maxDistance}m)`
    );
  }
}
console.log(`All ${VEHICLE_ORDER.length} vehicles verified on Countryside & Desert (no NaNs, healthy drive distances).`);

// Verify top supercars outpace the default starter car
for (const fastId of ['hyper_wedge', 'hyper_sovereign'] as const) {
  assert(
    VEHICLES[fastId].baseTorque > VEHICLES[DEFAULT_VEHICLE_ID].baseTorque &&
      VEHICLES[fastId].maxWheelSpeed > VEHICLES[DEFAULT_VEHICLE_ID].maxWheelSpeed,
    `Fast vehicle ${fastId} must have higher torque & wheel speed than default starter`
  );
  assert(
    stage1Distances[fastId] > stage1Distances[DEFAULT_VEHICLE_ID],
    `Fast vehicle ${fastId} (${stage1Distances[fastId]}m) should outpace starter (${stage1Distances[DEFAULT_VEHICLE_ID]}m)`
  );
}

// 2. Test ALL 11 maps individually + Terrain Previews + Extreme Hills & Summit King 6x6
for (const tId of TRACK_ORDER) {
  const preview = sampleTrackPreviewPoints(TRACKS[tId], 44, 185);
  assert(
    preview.length === 44 && preview.every((pt) => Number.isFinite(pt)),
    `Track ${tId} preview curve generation failed`
  );

  const testVehicle = tId === 'extreme_hills' ? VEHICLES.summit_crawler : VEHICLES.hyper_wedge;
  const sim = new GameSimulation(
    testVehicle,
    TRACKS[tId],
    {engine: 3, suspension: 3, tires: 3, fuel: 3},
    0
  );
  for (let i = 0; i < 60 * 14; i++) {
    stepPitchSafe(sim);
    if (sim.isGameOver) break;
  }
  assert(sim.maxDistance >= 45, `Track ${tId} failed distance check (got ${sim.maxDistance}m)`);
}

{
  // Verify Extreme Hills has taller/longer peaks than Countryside, and Summit King 6x6 climbs further than starter
  const countryTerrain = new TerrainWorld(TRACKS.countryside);
  const extremeTerrain = new TerrainWorld(TRACKS.extreme_hills);
  const measureMaxRange = (t: TerrainWorld) => {
    let minH = Infinity;
    let maxH = -Infinity;
    for (let x = 30; x <= 600; x += 2) {
      const h = t.getHeight(x);
      minH = Math.min(minH, h);
      maxH = Math.max(maxH, h);
    }
    return maxH - minH;
  };
  const countrySpan = measureMaxRange(countryTerrain);
  const extremeSpan = measureMaxRange(extremeTerrain);
  assert(
    extremeSpan > countrySpan * 1.8,
    `Extreme Hills vertical span (${extremeSpan.toFixed(1)}m) must be dramatically taller than Countryside (${countrySpan.toFixed(1)}m)`
  );

  const starterHills = new GameSimulation(VEHICLES[DEFAULT_VEHICLE_ID], TRACKS.extreme_hills, {engine: 1, suspension: 1, tires: 1, fuel: 1}, 0);
  const crawlerHills = new GameSimulation(VEHICLES.summit_crawler, TRACKS.extreme_hills, {engine: 1, suspension: 1, tires: 1, fuel: 1}, 0);
  for (let i = 0; i < 60 * 16; i++) {
    stepPitchSafe(starterHills);
    stepPitchSafe(crawlerHills);
  }
  assert(
    crawlerHills.maxDistance > starterHills.maxDistance,
    `Summit King 6x6 (${crawlerHills.maxDistance}m) must climb Extreme Hills further than starter (${starterHills.maxDistance}m)`
  );
  console.log(`All ${TRACK_ORDER.length} maps + Extreme Hills (span=${extremeSpan.toFixed(1)}m) + Summit King 6x6 verified.`);
}

// 3. Test Nitro Boost: coin cost, boost speed/distance, conditional recharge, pickup, and 10-use limit
{
  const baseSim = new GameSimulation(
    VEHICLES[DEFAULT_VEHICLE_ID],
    TRACKS.countryside,
    save.upgrades[DEFAULT_VEHICLE_ID],
    0
  );
  const nitroSim = new GameSimulation(
    VEHICLES[DEFAULT_VEHICLE_ID],
    TRACKS.countryside,
    save.upgrades[DEFAULT_VEHICLE_ID],
    0
  );

  // Insufficient coins rejected
  const denied = nitroSim.triggerNitro(NITRO_BOOST_COST - 1);
  assert(!denied.activated && denied.reason === 'no_coins', 'Nitro must require $150 coins');

  // Activate #1 with bank coins
  const res1 = nitroSim.triggerNitro(1000);
  assert(res1.activated && res1.bankDeducted === NITRO_BOOST_COST, 'Nitro #1 should deduct $150');
  assert(nitroSim.nitroUsed === 1 && nitroSim.nitroStock === INITIAL_NITRO_STOCK - 1, 'Nitro #1 counters updated');

  // Double activation blocked while active
  const duringActive = nitroSim.triggerNitro(1000);
  assert(!duringActive.activated && duringActive.reason === 'active', 'Cannot stack Nitro while active');

  const driveSmart = (sim: GameSimulation) => {
    const grounded = sim.v.rearGrounded || sim.v.frontGrounded;
    let wrapped = sim.v.theta % (Math.PI * 2);
    if (wrapped > Math.PI) wrapped -= Math.PI * 2;
    if (wrapped < -Math.PI) wrapped += Math.PI * 2;
    const gas = grounded || wrapped < -0.15;
    const brake = !grounded && wrapped > 0.15;
    sim.step(1 / 60, {gas, brake});
  };

  // Step both sims across boost duration
  for (let i = 0; i < Math.ceil(NITRO_DURATION_SEC * 60) + 5; i++) {
    driveSmart(baseSim);
    driveSmart(nitroSim);
  }
  assert(!nitroSim.isGameOver, `nitroSim ended unexpectedly: ${nitroSim.gameOverSummary?.reason}`);
  assert(
    nitroSim.v.x > baseSim.v.x + 4,
    `Nitro must visibly boost speed & distance (nitro x=${nitroSim.v.x.toFixed(1)} vs base x=${baseSim.v.x.toFixed(1)})`
  );
  assert(nitroSim.nitroRechargeRemaining > 0, 'Nitro must enter recharge phase after active duration ends');

  // Verify blocked recharge when fuel === 0 (conditional recharge mechanic)
  const dryRecharge = nitroSim.nitroRechargeRemaining;
  nitroSim.v.fuel = 0;
  for (let i = 0; i < 45; i++) {
    nitroSim.step(1 / 60, {gas: false, brake: false});
  }
  assert(
    !nitroSim.canRechargeNitro() && Math.abs(nitroSim.nitroRechargeRemaining - dryRecharge) < 1e-6,
    'Nitro recharge must pause when game mechanics disallow it (fuel === 0)'
  );

  // Restore fuel and complete recharge
  nitroSim.v.fuel = 95;
  for (let i = 0; i < Math.ceil(NITRO_RECHARGE_SEC * 60) + 15; i++) {
    driveSmart(nitroSim);
  }
  assert(!nitroSim.isGameOver, `nitroSim crashed during recharge: ${nitroSim.gameOverSummary?.reason}`);
  assert(
    nitroSim.nitroRechargeRemaining === 0,
    `Nitro recharge must complete once fueled & in stock (remaining=${nitroSim.nitroRechargeRemaining})`
  );

  // Activate #2 -> verify nitroStock decrements
  const stockBefore2 = nitroSim.nitroStock;
  const res2 = nitroSim.triggerNitro(1000);
  assert(
    res2.activated && nitroSim.nitroStock === stockBefore2 - 1 && nitroSim.nitroUsed === 2,
    'Nitro #2 consumed 1 reserve canister'
  );
  nitroSim.nitroActiveTimer = 0;
  nitroSim.nitroRechargeRemaining = 0;
  nitroSim.nitroStock = 0;
  const noStockCheck = nitroSim.triggerNitro(1000);
  assert(!noStockCheck.activated && noStockCheck.reason === 'no_stock', 'Cannot fire Nitro with 0 stock');

  // Verify max 10 per run enforcement
  const capSim = new GameSimulation(VEHICLES.hyper_wedge, TRACKS.countryside, {engine: 3, suspension: 3, tires: 3, fuel: 3}, 0);
  let uses = 0;
  for (let cycle = 0; cycle < 12; cycle++) {
    if (capSim.nitroStock === 0 && capSim.nitroCollectedTotal < MAX_NITRO_PER_GAME) {
      capSim.nitroStock++;
      capSim.nitroCollectedTotal++;
    }
    capSim.v.fuel = 100;
    capSim.nitroActiveTimer = 0;
    capSim.nitroRechargeRemaining = 0;
    const r = capSim.triggerNitro(5000);
    if (r.activated) uses++;
  }
  assert(uses === MAX_NITRO_PER_GAME, `Expected exactly ${MAX_NITRO_PER_GAME} nitro uses max per run, got ${uses}`);
  assert(capSim.triggerNitro(5000).reason === 'max_used', '11th nitro trigger must be blocked with max_used');
  console.log('Nitro Boost (cost=$150, 10/game cap, speed boost, conditional recharge) tests passed.');
}

// 4. Test Redesigned Private Jet: NO Nitro, NO Legacy Abilities, Aircraft Cockpit Controls, & 1,000m in 3s
{
  const jetSim = new GameSimulation(jetCfg, TRACKS.countryside, {engine: 3, suspension: 3, tires: 3, fuel: 3}, 0);
  const hudStart = jetSim.getHudSnapshot(2000);
  assert(
    !hudStart.nitroEnabled && hudStart.canFly && !hudStart.hasAbility && hudStart.abilityType === null,
    'Redesigned Jet HUD must disable Nitro and special ability buttons'
  );

  const noNitro = jetSim.triggerNitro(999999);
  assert(!noNitro.activated && noNitro.reason === 'no_nitro', 'Private Jet must NOT have Nitro Boost');
  assert(!jetSim.triggerAbility(), 'Private Jet must NOT have special ability triggers');

  // Ground taxi stability check: wheels stay connected & level
  let groundedFrames = 0;
  for (let i = 0; i < 180; i++) {
    jetSim.step(1 / 60, {gas: true, brake: false});
    if (jetSim.v.rearGrounded && jetSim.v.frontGrounded) groundedFrames++;
    assert(!jetSim.isGameOver, 'Private Jet crashed while taxiing on flat/gentle hills');
  }
  assert(groundedFrames >= 120, `Private Jet ground wheel contact ratio too low (${groundedFrames}/180)`);

  // Takeoff via steering UP on the Flight Yoke (`pitchInput > 0.25`) OR toggleFlight()
  assert(jetSim.toggleFlight(), 'Private Jet takeoff must succeed');
  assert(jetSim.isFlying, 'Private Jet should be airborne after toggleFlight()');
  const yBeforeClimb = jetSim.v.y;
  for (let i = 0; i < 90; i++) {
    jetSim.step(1 / 60, {gas: true, brake: false, pitchInput: 0.9});
    assert(Number.isFinite(jetSim.v.x) && Number.isFinite(jetSim.v.y), 'NaN during jet climb');
  }
  assert(jetSim.v.y > yBeforeClimb + 5, `Private Jet must climb smoothly when steering UP (dy=${(jetSim.v.y - yBeforeClimb).toFixed(2)})`);
  assert(jetSim.jetPitch > 0.2, `Private Jet nose must pitch up smoothly when steering UP (pitch=${jetSim.jetPitch.toFixed(2)})`);
  assert(jetSim.gearDeploy < 0.2, 'Landing gear must retract smoothly in flight');

  // Speed benchmark: slightly reduced max speed (~360-445 m/s) yet still >= 1,000m in 3.0s
  const xStartSprint = jetSim.v.x;
  for (let i = 0; i < 240; i++) {
    jetSim.step(1 / 60, {gas: true, brake: false, pitchInput: 0});
  }
  const topSpeedMs = Math.hypot(jetSim.v.vx, jetSim.v.vy);
  assert(
    topSpeedMs >= 350 && topSpeedMs <= 450,
    `Private Jet max speed must be slightly reduced while staying supersonic (got ${topSpeedMs.toFixed(1)} m/s)`
  );

  // Measure 3-second cruising sprint distance at top speed
  const x3sStart = jetSim.v.x;
  for (let i = 0; i < 180; i++) {
    jetSim.step(1 / 60, {gas: true, brake: false, pitchInput: 0});
  }
  const distIn3Sec = jetSim.v.x - x3sStart;
  assert(
    distIn3Sec >= 1000,
    `Private Jet 3-second supersonic sprint must cover >= 1000m (covered ${distIn3Sec.toFixed(1)}m)`
  );

  // Turn heading smoothly via cockpit turn control (banking turn keeps momentum smooth)
  assert(jetSim.turnJet(), 'Cockpit turnJet() must switch heading');
  for (let i = 0; i < 75; i++) {
    jetSim.step(1 / 60, {gas: false, brake: false, pitchInput: 0, throttleTarget: 0.75});
  }
  assert(jetSim.jetFacing === -1 && jetSim.v.vx < 0, 'Private Jet must fly West after smooth Turn command');

  // Turn back East & Steer Down via Flight Yoke to dive smoothly
  assert(jetSim.turnJet(), 'Cockpit turnJet() must switch heading back East');
  const yBeforeDive = jetSim.v.y;
  for (let i = 0; i < 55; i++) {
    jetSim.step(1 / 60, {gas: true, brake: false, pitchInput: -0.9});
  }
  assert(jetSim.jetFacing === 1 && jetSim.v.y < yBeforeDive - 2, 'Private Jet must descend smoothly when steering DOWN & turn back East');

  // Land cleanly & verify gear extends
  assert(jetSim.toggleFlight(), 'Cockpit toggleFlight() must command landing descent');
  assert(!jetSim.isFlying && jetSim.gearDeploy > 0, 'Landing mode must begin extending landing gear');

  console.log(`Redesigned Private Jet (topSpeed=${topSpeedMs.toFixed(0)}m/s, 1000m/3s=${distIn3Sec.toFixed(0)}m, yoke/turn/gear) verified.`);
}

// 5. Test all Unique Special Abilities across the 23 ground vehicles
{
  const seenAbilities = new Set<SpecialAbilityType>();
  const sampleByAbility: Record<string, VehicleId> = {};
  for (const id of VEHICLE_ORDER) {
    const ab = VEHICLES[id].ability;
    if (!ab) continue;
    if (!sampleByAbility[ab.type]) sampleByAbility[ab.type] = id;
    seenAbilities.add(ab.type);
  }
  assert(seenAbilities.size === 10, `Expected 10 distinct car ability types across ground fleet, got ${seenAbilities.size}`);

  for (const [abilityType, vId] of Object.entries(sampleByAbility)) {
    const abSim = new GameSimulation(VEHICLES[vId], TRACKS.countryside, save.upgrades[vId], 0);
    const vyBefore = abSim.v.vy;
    const ok = abSim.triggerAbility();
    assert(ok, `Special ability ${abilityType} on ${vId} failed to trigger`);
    assert(!abSim.triggerAbility(), `Special ability ${abilityType} allowed double activation during active/cooldown`);
    if (abilityType === 'POWER_JUMP') {
      assert(abSim.v.vy > vyBefore + 3, `POWER_JUMP on ${vId} must impart strong upward velocity`);
    }
    for (let i = 0; i < 60 * 8; i++) {
      abSim.step(1 / 60, {gas: true, brake: false});
      assert(Number.isFinite(abSim.v.x) && Number.isFinite(abSim.v.y), `Ability ${abilityType} produced NaN`);
      if (abSim.isGameOver) break;
    }
  }
  console.log('All 10 unique Car Special Abilities verified cleanly.');
}

// 6. Test Secret Coin Location (Single-Player Stage 1 Only)
{
  // Multiplayer must NEVER allow Secret Vault
  const mpSim = new GameSimulation(VEHICLES[DEFAULT_VEHICLE_ID], TRACKS.countryside, save.upgrades[DEFAULT_VEHICLE_ID], 0);
  mpSim.setSinglePlayerMode(false);
  mpSim.v.x = -6.5;
  for (let i = 0; i < 60 * 3; i++) {
    mpSim.step(1 / 60, {gas: true, brake: true});
  }
  assert(!mpSim.terrain.secretVaultOpen && mpSim.secretVaultStage === 'locked', 'Secret Vault must remain locked in multiplayer');

  // Single-Player on Stage 1 opens Secret Vault when reversing to barrier (<= -6.2m) and holding Brake + Gas ~1.85s
  const spSim = new GameSimulation(VEHICLES[DEFAULT_VEHICLE_ID], TRACKS.countryside, save.upgrades[DEFAULT_VEHICLE_ID], 0);
  spSim.setSinglePlayerMode(true);
  spSim.v.x = -6.5;
  spSim.v.y = spSim.terrain.getHeight(-6.5) + VEHICLES[DEFAULT_VEHICLE_ID].wheelRestY + VEHICLES[DEFAULT_VEHICLE_ID].wheelRadius;
  for (let i = 0; i < 60 * 2.1; i++) {
    spSim.step(1 / 60, {gas: true, brake: true});
  }
  assert(
    spSim.terrain.secretVaultOpen && spSim.secretVaultStage === 'open',
    'Secret Vault must open in Single-Player Stage 1 after holding Gas+Brake at rear barrier'
  );

  // Drive into chamber altar around x = -22m
  for (let i = 0; i < 60 * 6; i++) {
    spSim.step(1 / 60, {gas: false, brake: true});
    if (spSim.secretVaultRequested) break;
  }
  assert(spSim.secretVaultRequested, 'Reversing onto the Golden Coin Altar at x=-22m must request the Secret Coin Vault prompt');
  console.log('Secret Coin Vault (Single-Player Stage 1 only, dual-pedal barrier unlock & altar trigger) verified.');
}

import {
  getDifficultyMilestone,
  getDifficultyScore,
} from '../src/game/terrain';

// 7. Progressive Difficulty Check across ALL 11 Maps (0 -> 1k -> 5k -> 10k -> 20k -> 50k -> 100k+)
{
  const checkPts = [0, 500, 1000, 3000, 5000, 7500, 10000, 15000, 20000, 35000, 50000, 75000, 100000, 125000];
  assert(getDifficultyScore(0) === 0, 'Difficulty score must start at 0');
  for (let i = 1; i < checkPts.length; i++) {
    const prev = checkPts[i - 1];
    const curr = checkPts[i];
    assert(
      getDifficultyScore(curr) > getDifficultyScore(prev) &&
        getDifficultyProgress(curr) > getDifficultyProgress(prev),
      `Difficulty must increase smoothly within and across milestones (${prev}m -> ${curr}m)`
    );
  }

  // Verify C1 continuity (no sudden jump at checkpoints)
  for (const cp of [1000, 5000, 10000, 20000, 50000, 100000]) {
    const before = getDifficultyScore(cp - 1);
    const at = getDifficultyScore(cp);
    const after = getDifficultyScore(cp + 1);
    assert(
      Math.abs(at - before) < 0.005 && Math.abs(after - at) < 0.005,
      `Checkpoint ${cp}m must transition smoothly without sudden jumps`
    );
  }

  assert(
    getDifficultyMilestone(500).tier === 1 &&
      getDifficultyMilestone(2500).tier === 2 &&
      getDifficultyMilestone(7500).tier === 3 &&
      getDifficultyMilestone(15000).tier === 4 &&
      getDifficultyMilestone(35000).tier === 5 &&
      getDifficultyMilestone(75000).tier === 6 &&
      getDifficultyMilestone(110000).tier === 7,
    'Difficulty milestones must map all 7 tiers accurately'
  );
  assert(
    getDifficultyLevel(0) === 1 &&
      getDifficultyLevel(1000) > getDifficultyLevel(0) &&
      getDifficultyLevel(10000) > getDifficultyLevel(5000) &&
      getDifficultyLevel(100000) > getDifficultyLevel(50000),
    'getDifficultyLevel must scale smoothly across 0..100,000m+'
  );

  const milestoneBands = [
    {label: '1k', minX: 100, maxX: 950},
    {label: '5k', minX: 4000, maxX: 5000},
    {label: '10k', minX: 9000, maxX: 10000},
    {label: '20k', minX: 19000, maxX: 20000},
    {label: '50k', minX: 49000, maxX: 50000},
    {label: '100k', minX: 99000, maxX: 100000},
  ];

  for (const tId of TRACK_ORDER) {
    const terrain = new TerrainWorld(TRACKS[tId]);
    terrain.ensureGeneratedUntil(100500);

    const bandMetrics = milestoneBands.map((b) => {
      let slopeSum = 0;
      let maxSlope = 0;
      let count = 0;
      let minH = Infinity;
      let maxH = -Infinity;
      let prevH = terrain.getHeight(b.minX - 1);

      for (let x = b.minX; x <= b.maxX; x += 1) {
        const h = terrain.getHeight(x);
        assert(Number.isFinite(h), `Map ${tId} height non-finite at x=${x}`);
        // Continuous unbroken ground: 1m step height delta must never jump sharply like a hole or pit
        assert(
          Math.abs(h - prevH) < 2.6,
          `Map ${tId} discontinuity/hole detected at x=${x} (dh=${Math.abs(h - prevH).toFixed(2)})`
        );
        prevH = h;
        minH = Math.min(minH, h);
        maxH = Math.max(maxH, h);
        const s = Math.abs(terrain.getSlope(x));
        slopeSum += s;
        if (s > maxSlope) maxSlope = s;
        count++;
      }

      const obstacles = terrain.getObstaclesInRange(b.minX, b.maxX);
      const zones = terrain.getSurfaceZonesInRange(b.minX, b.maxX);
      const avgObsR =
        obstacles.length > 0
          ? obstacles.reduce((acc, o) => acc + o.radius, 0) / obstacles.length
          : 0;
      const minZoneGrip =
        zones.length > 0 ? Math.min(...zones.map((z) => z.gripMult)) : 1.0;

      return {
        label: b.label,
        avgSlope: slopeSum / Math.max(1, count),
        maxSlope,
        range: maxH - minH,
        obsCount: obstacles.length,
        avgObsR,
        minZoneGrip,
      };
    });

    // Early game (0-1000m) must remain fair and smooth
    assert(
      bandMetrics[0].avgSlope < 0.35,
      `Map ${tId} 0-1,000m intro slopes should be approachable (got ${bandMetrics[0].avgSlope.toFixed(3)})`
    );

    // Verify progressive escalation across 1k -> 5k -> 10k -> 20k -> 50k -> 100k via steep/high/uneven terrain
    for (let i = 1; i < bandMetrics.length; i++) {
      const prev = bandMetrics[i - 1];
      const curr = bandMetrics[i];
      assert(
        curr.avgSlope > prev.avgSlope,
        `Map ${tId} avgSlope must escalate from ${prev.label} (${prev.avgSlope.toFixed(3)}) to ${curr.label} (${curr.avgSlope.toFixed(3)})`
      );
      assert(
        curr.range > prev.range,
        `Map ${tId} elevation range must escalate from ${prev.label} (${prev.range.toFixed(1)}m) to ${curr.label} (${curr.range.toFixed(1)}m)`
      );
      assert(
        curr.maxSlope <= 2.45,
        `Map ${tId} at ${curr.label} produced unfair cliff slope (${curr.maxSlope.toFixed(2)})`
      );
    }

    // Verify obstacles & surface grip hazards escalate substantially from 1k to 100k
    const m1k = bandMetrics[0];
    const m10k = bandMetrics[2];
    const m100k = bandMetrics[5];
    assert(
      m100k.obsCount > m1k.obsCount && m100k.avgObsR > m1k.avgObsR,
      `Map ${tId} obstacles must grow from 1k (n=${m1k.obsCount}, r=${m1k.avgObsR.toFixed(2)}) to 100k (n=${m100k.obsCount}, r=${m100k.avgObsR.toFixed(2)})`
    );
    assert(
      m100k.minZoneGrip <= m1k.minZoneGrip,
      `Map ${tId} surface grip hazard must intensify by 100k`
    );

    console.log(
      `  [${tId}] continuous: 1k(slope=${m1k.avgSlope.toFixed(2)}, span=${m1k.range.toFixed(1)}m) -> 10k(slope=${m10k.avgSlope.toFixed(2)}, span=${m10k.range.toFixed(1)}m) -> 100k(slope=${m100k.avgSlope.toFixed(2)}, span=${m100k.range.toFixed(1)}m, obs=${m100k.obsCount})`
    );
  }

  // Test driving & vehicle special abilities at high-distance terrain (e.g. 20,000m)
  for (const vId of ['ridge_hatch', 'summit_crawler', 'sky_glider', 'monster_dozer', 'ufo_saucer'] as const) {
    const hiSim = new GameSimulation(VEHICLES[vId], TRACKS.countryside, {engine: 5, suspension: 5, tires: 5, fuel: 5}, 0);
    hiSim.terrain.ensureGeneratedUntil(20500);
    hiSim.v.x = 20000;
    hiSim.v.y = hiSim.terrain.getHeight(20000) + VEHICLES[vId].wheelRestY + VEHICLES[vId].wheelRadius;
    hiSim.maxDistance = 20000;
    const ok = hiSim.triggerAbility();
    assert(ok, `Ability on ${vId} must trigger cleanly at 20,000m`);
    for (let i = 0; i < 60 * 5; i++) {
      stepPitchSafe(hiSim);
      assert(Number.isFinite(hiSim.v.x) && Number.isFinite(hiSim.v.y), `NaN at 20,000m on ${vId}`);
      if (hiSim.isGameOver) break;
    }
    assert(hiSim.v.x > 20010, `${vId} must make forward progress at 20,000m using its ability`);
  }
  console.log('Progressive difficulty verified across all 11 maps at 1k, 5k, 10k, 20k, 50k, and 100k meters.');
}

// 8. Upgrade curve + Crash + Out of fuel checks
const lvl1Cost = getUpgradeCost('engine', 1);
const lvl2Cost = getUpgradeCost('engine', 2);
const maxCost = getUpgradeCost('engine', 5);
assert(lvl1Cost > 0 && lvl2Cost > lvl1Cost && maxCost === 0, 'Upgrade cost curve invalid');

const crashSim = new GameSimulation(VEHICLES.hyper_wedge, TRACKS.countryside, save.upgrades.hyper_wedge, 0);
crashSim.v.theta = Math.PI;
crashSim.v.y = crashSim.terrain.getHeight(crashSim.v.x) + 0.3;
crashSim.v.vy = -5;
for (let i = 0; i < 60 * 2; i++) {
  crashSim.step(1 / 60, {gas: false, brake: false});
  if (crashSim.isGameOver) break;
}
assert(
  crashSim.isGameOver && crashSim.gameOverSummary?.reason === 'crash',
  'Expected crash game over when upside down hitting terrain'
);

const drySim = new GameSimulation(VEHICLES[DEFAULT_VEHICLE_ID], TRACKS.countryside, save.upgrades[DEFAULT_VEHICLE_ID], 0);
drySim.v.fuel = 0.05;
for (let i = 0; i < 60 * 5; i++) {
  drySim.step(1 / 60, {gas: false, brake: false});
  if (drySim.isGameOver) break;
}
assert(
  drySim.isGameOver && drySim.gameOverSummary?.reason === 'out_of_fuel',
  'Expected out_of_fuel game over when fuel hits 0 and vehicle stops'
);

console.log('ALL 24 VEHICLES, 11 MAPS, PRIVATE JET, SECRET COIN VAULT, SPECIAL ABILITIES, & NITRO TESTS PASSED!');

