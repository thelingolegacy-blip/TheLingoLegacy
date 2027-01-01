/* Deterministic LingoLaneZone logistics mathematics. */
(function (root, factory) {
  const api = factory(root.LingoLaneZoneRegistry);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LingoLaneZoneLogistics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (registry) {
  "use strict";

  function graphFrom(reg) {
    const nodes = {};
    (reg.DISTRICTS || reg.districts || []).forEach(function (d) { nodes[d.id] = []; });
    (reg.EDGES || reg.edges || []).forEach(function (edge) {
      const a = edge[0], b = edge[1], w = edge[2];
      if (!nodes[a]) nodes[a] = [];
      if (!nodes[b]) nodes[b] = [];
      nodes[a].push({ to: b, weight: w });
      nodes[b].push({ to: a, weight: w });
    });
    Object.keys(nodes).forEach(function (id) {
      nodes[id].sort(function (x, y) { return x.to < y.to ? -1 : x.to > y.to ? 1 : 0; });
    });
    return nodes;
  }

  function shortestPath(reg, from, to) {
    const graph = graphFrom(reg || registry);
    if (!graph[from] || !graph[to]) return { ok: false, reason: "unknown-district", path: [], distance: null };
    const dist = {};
    const prev = {};
    const seen = {};
    Object.keys(graph).forEach(function (id) { dist[id] = Infinity; });
    dist[from] = 0;
    while (true) {
      let current = null;
      let best = Infinity;
      Object.keys(dist).sort().forEach(function (id) {
        if (!seen[id] && dist[id] < best) { best = dist[id]; current = id; }
      });
      if (current === null) break;
      if (current === to) break;
      seen[current] = true;
      graph[current].forEach(function (edge) {
        const next = dist[current] + edge.weight;
        if (next < dist[edge.to] || (next === dist[edge.to] && current < (prev[edge.to] || "~"))) {
          dist[edge.to] = next;
          prev[edge.to] = current;
        }
      });
    }
    if (!Number.isFinite(dist[to])) return { ok: false, reason: "unreachable", path: [], distance: null };
    const path = [];
    let cursor = to;
    while (cursor) {
      path.unshift(cursor);
      if (cursor === from) break;
      cursor = prev[cursor];
    }
    return { ok: true, path: path, distance: dist[to], from: from, to: to };
  }

  function schedule(line, tick) {
    const t = Math.abs(Math.floor(tick || 0));
    const headway = line.headwayTicks;
    const due = t % headway === 0;
    const nextDeparture = due ? t : t + (headway - (t % headway));
    const stopIndex = t % line.stops.length;
    return {
      line: line.id,
      tick: t,
      headwayTicks: headway,
      departureDue: due,
      nextDepartureTick: nextDeparture,
      stop: line.stops[stopIndex],
      stopIndex: stopIndex
    };
  }

  function allSchedules(reg, tick) {
    return (reg.LINES || reg.lines || []).map(function (line) { return schedule(line, tick); });
  }

  function loadFactor(passengers, capacity) {
    if (!capacity || capacity <= 0) return { ok: false, reason: "invalid-capacity", load: null };
    const load = passengers / capacity;
    return { ok: true, passengers: passengers, capacity: capacity, load: load, overloaded: load > 1 };
  }

  function fleetLoad(reg, tick) {
    return (reg.FLEET || reg.fleet || []).map(function (vehicle, index) {
      const passengers = (tick + index * 3) % (vehicle.capacity + 1);
      return Object.assign({ vehicle: vehicle.id, kind: vehicle.kind }, loadFactor(passengers, vehicle.capacity));
    });
  }

  function dispatch(reg, job) {
    const kind = job && job.kind;
    const fleet = reg.FLEET || reg.fleet || [];
    let vehicle = null;
    if (kind === "failed" || kind === "stuck") vehicle = fleet.find(function (v) { return v.kind === "tow"; });
    else if (kind === "cleanup") vehicle = fleet.find(function (v) { return v.kind === "cleanup"; });
    else if (kind === "maintenance") vehicle = fleet.find(function (v) { return v.kind === "utility"; });
    else if (kind === "delivery") vehicle = fleet.find(function (v) { return v.kind === "delivery"; });
    else if (kind === "patrol") vehicle = fleet.find(function (v) { return v.kind === "patrol"; });
    else vehicle = fleet.find(function (v) { return v.kind === "bus"; });
    if (!vehicle) return { ok: false, reason: "no-vehicle" };
    const origin = vehicle.home || "transit";
    const dest = (job && job.district) || "welcome";
    const path = shortestPath(reg, origin, dest);
    return {
      ok: path.ok,
      job: job && job.id,
      vehicle: vehicle.id,
      kind: vehicle.kind,
      path: path.path,
      distance: path.distance,
      roadside: vehicle.kind === "tow"
    };
  }

  function checkpointStats(entries) {
    const passes = (entries || []).filter(function (e) { return e.kind === "checkpoint-pass"; });
    if (!passes.length) return { count: 0, minMs: null, maxMs: null, meanMs: null, p95Ms: null };
    const durations = passes.map(function (e) { return e.durationMs; }).sort(function (a, b) { return a - b; });
    const sum = durations.reduce(function (a, b) { return a + b; }, 0);
    const p95Index = Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1);
    return {
      count: durations.length,
      minMs: durations[0],
      maxMs: durations[durations.length - 1],
      meanMs: Math.round(sum / durations.length),
      p95Ms: durations[p95Index]
    };
  }

  function sla(entries, limitMs) {
    const passes = (entries || []).filter(function (e) { return e.kind === "checkpoint-pass" || e.kind === "dispatch"; });
    const limit = limitMs || 500;
    const met = passes.filter(function (e) { return e.durationMs <= limit && e.result !== "DENY" && e.result !== "FAIL"; }).length;
    return {
      samples: passes.length,
      met: met,
      missed: passes.length - met,
      ratio: passes.length ? met / passes.length : 1,
      limitMs: limit
    };
  }

  function lighthouseFeed(reg, ledgerEntries, tick) {
    const loads = fleetLoad(reg, tick || 0);
    const overloaded = loads.filter(function (row) { return row.overloaded; }).length;
    return {
      schedules: allSchedules(reg, tick || 0),
      loads: loads,
      overloaded: overloaded,
      checkpointStats: checkpointStats(ledgerEntries),
      sla: sla(ledgerEntries, 500),
      samplePath: shortestPath(reg, "welcome", "storage")
    };
  }

  return {
    graphFrom: graphFrom,
    shortestPath: shortestPath,
    schedule: schedule,
    allSchedules: allSchedules,
    loadFactor: loadFactor,
    fleetLoad: fleetLoad,
    dispatch: dispatch,
    checkpointStats: checkpointStats,
    sla: sla,
    lighthouseFeed: lighthouseFeed
  };
});
