"use strict";
/* Synthetic demo data only — fictional zones, cameras and incidents. */
window.AEGIS_DATA = {
  cameras: [
    { id: "CAM-01", name: "North Gate", zone: "North Gate", scene: 0, people: 18, capacity: 60, uptime: 99.6 },
    { id: "CAM-02", name: "East Concourse", zone: "East Concourse", scene: 1, people: 42, capacity: 80, uptime: 99.1 },
    { id: "CAM-03", name: "Parking Deck B2", zone: "Parking Deck", scene: 2, people: 7, capacity: 50, uptime: 98.4 },
    { id: "CAM-04", name: "South Platform", zone: "South Platform", scene: 3, people: 31, capacity: 70, uptime: 99.9 }
  ],
  seedZones: [
    { id: "ZN-01", name: "Server Room Corridor", type: "Restricted zone", camera: "CAM-01", threshold: "Any entry 22:00–06:00", severity: "Critical", enabled: true, updated: "2026-12-15T09:30:00" },
    { id: "ZN-02", name: "East Concourse Flow", type: "Crowd density", camera: "CAM-02", threshold: "> 65 people", severity: "High", enabled: true, updated: "2026-12-16T14:05:00" },
    { id: "ZN-03", name: "Parking Deck B2 Bays", type: "Unattended object", camera: "CAM-03", threshold: "Object dwell > 120s", severity: "Medium", enabled: true, updated: "2026-12-16T08:20:00" },
    { id: "ZN-04", name: "South Platform Edge", type: "Restricted zone", camera: "CAM-04", threshold: "Crossing safety line", severity: "High", enabled: true, updated: "2026-12-17T17:45:00" },
    { id: "ZN-05", name: "North Gate Queue", type: "Crowd density", camera: "CAM-01", threshold: "> 45 people", severity: "Medium", enabled: true, updated: "2026-12-17T11:10:00" },
    { id: "ZN-06", name: "All Cameras Heartbeat", type: "Camera health", camera: "CAM-02", threshold: "No frames > 30s", severity: "Low", enabled: true, updated: "2026-12-17T10:00:00" }
  ],
  seedIncidents: [
    { id: "INC-7001", type: "Crowd surge", zone: "East Concourse", camera: "CAM-02", severity: "High", detail: "Density crossed 65-person threshold (simulated)", status: "Acknowledged", simulated: true, created: "2026-12-17T18:42:00", resolvedAt: null },
    { id: "INC-7002", type: "Unattended object", zone: "Parking Deck", camera: "CAM-03", severity: "Medium", detail: "Object dwell exceeded 120s (simulated)", status: "Resolved", simulated: true, created: "2026-12-17T15:08:00", resolvedAt: "2026-12-17T15:21:00" },
    { id: "INC-7003", type: "Restricted-zone intrusion", zone: "South Platform", camera: "CAM-04", severity: "Critical", detail: "Safety line crossed in restricted zone (simulated)", status: "New", simulated: true, created: "2026-12-18T02:15:00", resolvedAt: null }
  ],
  crowdByHour: [4,3,2,2,3,6,14,28,46,58,64,71,68,62,66,74,82,88,76,58,41,27,16,8]
};
