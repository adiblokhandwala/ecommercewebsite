sh.addShard("shard1RS/shard1a:27018,shard1b:27018,shard1c:27018");
sh.addShard("shard2RS/shard2a:27018,shard2b:27018,shard2c:27018");

db = db.getSiblingDB("prod_test");

sh.enableSharding("prod_test");

sh.shardCollection("prod_test.carts",  { userid: "hashed" });
sh.shardCollection("prod_test.orders", { userid: "hashed" });

sh.status();