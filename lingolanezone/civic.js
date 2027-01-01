/* Residential, Community, and Commercial SAMPLE engines.
   Human employee records and payroll are excluded from this model. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LingoLaneZoneCivic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FORBIDDEN = ["payroll", "salary", "wage", "ssn", "employeeRecord", "bankAccount", "homeAddress"];

  const RESIDENTIAL = Object.freeze({
    spaces: [
      { id: "space-sample-1", label: "SAMPLE personal space 1", owner: "sample-lingo-id-a", privateFolder: "SAMPLE folder", preferences: { motion: "system", sound: "off" }, schedule: ["SAMPLE quiet hours"], services: ["SAMPLE household notice"] },
      { id: "space-sample-2", label: "SAMPLE personal space 2", owner: "sample-lingo-id-b", privateFolder: "SAMPLE folder", preferences: { motion: "reduce", sound: "off" }, schedule: ["SAMPLE studio hour"], services: ["SAMPLE household notice"] }
    ]
  });

  const COMMUNITY = Object.freeze({
    profiles: [
      { id: "profile-sample-a", displayName: "SAMPLE Resident A", lingoId: "sample-lingo-id-a", talentProfile: null, optIn: true },
      { id: "profile-sample-b", displayName: "SAMPLE Resident B", lingoId: "sample-lingo-id-b", talentProfile: "sample-talent-b", optIn: true }
    ],
    groups: [{ id: "group-sample", name: "SAMPLE neighborhood circle", members: 2 }],
    events: [{ id: "event-sample", name: "SAMPLE courtyard hour", when: "preview" }],
    announcements: [{ id: "note-sample", text: "SAMPLE announcement. No personal contact details." }]
  });

  const COMMERCIAL = Object.freeze({
    headquarters: { id: "hq-sample", name: "SAMPLE LINGO City desk", payroll: false },
    departments: [
      { id: "dept-ops", name: "SAMPLE Operations" },
      { id: "dept-studio", name: "SAMPLE Studio" }
    ],
    projects: [
      { id: "proj-sample", name: "SAMPLE Mall lease board", department: "dept-ops", deadline: "preview", progress: 40, approval: "pending-owner" }
    ],
    workstations: [
      { id: "ws-sample-1", worker: "sample-worker-1", role: "worker", files: ["SAMPLE brief"], schedule: ["SAMPLE shift"], responsibilities: ["SAMPLE handoff prep"], handoffs: ["SAMPLE to manager"] },
      { id: "ws-sample-2", worker: "sample-manager-1", role: "manager", files: ["SAMPLE review"], schedule: ["SAMPLE review block"], responsibilities: ["SAMPLE approvals"], handoffs: ["SAMPLE to owner"] }
    ],
    assignments: [{ id: "asg-sample", workstation: "ws-sample-1", project: "proj-sample" }],
    sharedFolders: [{ id: "folder-sample", name: "SAMPLE shared folder", visibility: "department" }]
  });

  function containsForbidden(value) {
    const text = JSON.stringify(value).toLowerCase();
    return FORBIDDEN.some(function (key) { return text.indexOf(key.toLowerCase()) !== -1 && key !== "payroll"; }) ||
      /"payroll"\s*:\s*true/.test(text) ||
      /salary|ssn|employeeRecord|bankAccount|homeAddress/i.test(text);
  }

  function managerView(identity, commercial) {
    const data = commercial || COMMERCIAL;
    if (!identity || (identity.role !== "manager" && identity.role !== "admin")) {
      return { allow: false, reason: "manager-role-required", view: null };
    }
    if (identity.role === "admin" && identity.adminGate !== true) {
      return { allow: false, reason: "admin-gate-required", view: null };
    }
    if (!identity.lingoId) return { allow: false, reason: "lingo-id-required", view: null };
    return {
      allow: true,
      reason: "manager-view",
      view: {
        projects: data.projects,
        deadlines: data.projects.map(function (p) { return { id: p.id, deadline: p.deadline, progress: p.progress, approval: p.approval }; }),
        workstations: data.workstations.map(function (w) { return { id: w.id, role: w.role, responsibilities: w.responsibilities }; })
      }
    };
  }

  function workstationFor(identity) {
    if (!identity || !identity.lingoId) return { allow: false, reason: "lingo-id-required", workstation: null };
    if (identity.role !== "worker" && identity.role !== "manager" && identity.role !== "admin") {
      return { allow: false, reason: "workstation-role-required", workstation: null };
    }
    const match = COMMERCIAL.workstations.find(function (w) { return w.role === identity.role || (identity.role === "admin" && w.role === "manager"); });
    return { allow: true, workstation: match || COMMERCIAL.workstations[0] };
  }

  function publicResident(profile) {
    if (!profile || profile.optIn !== true) return null;
    return { id: profile.id, displayName: profile.displayName, talentLinked: !!profile.talentProfile, sample: true };
  }

  function health() {
    const blob = { RESIDENTIAL: RESIDENTIAL, COMMUNITY: COMMUNITY, COMMERCIAL: COMMERCIAL };
    return {
      residential: RESIDENTIAL.spaces.length > 0,
      community: COMMUNITY.profiles.length > 0,
      commercial: COMMERCIAL.workstations.length > 0,
      payrollExcluded: COMMERCIAL.headquarters.payroll === false,
      forbiddenPresent: containsForbidden(blob)
    };
  }

  return {
    FORBIDDEN: FORBIDDEN,
    RESIDENTIAL: RESIDENTIAL,
    COMMUNITY: COMMUNITY,
    COMMERCIAL: COMMERCIAL,
    containsForbidden: containsForbidden,
    managerView: managerView,
    workstationFor: workstationFor,
    publicResident: publicResident,
    health: health
  };
});
