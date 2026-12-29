rs.initiate({
  _id: "shard1RS",
  members: [
    { _id: 0, host: "shard1a:27018", priority: 2 },
    { _id: 1, host: "shard1b:27018" },
    { _id: 2, host: "shard1c:27018" }
  ]
});
while (!rs.status().members.some(m => m.stateStr === "PRIMARY")) { sleep(1000); }
print("shard1RS ready");