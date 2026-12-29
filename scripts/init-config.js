rs.initiate({
  _id: "cfgRS",
  configsvr: true,
  members: [
    { _id: 0, host: "cfg1:27019", priority: 2 },
    { _id: 1, host: "cfg2:27019" },
    { _id: 2, host: "cfg3:27019" }
  ]
});

while (!rs.status().members.some(m => m.stateStr === "PRIMARY")) {
  print("waiting for primary...");
  sleep(1000);
}
print("cfgRS ready");